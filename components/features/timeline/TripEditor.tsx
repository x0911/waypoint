"use client";

/**
 * TripEditor — root client component for the drag-and-drop itinerary editor.
 *
 * Architecture:
 * - Owns all local state (days + activities)
 * - Handles DnD via @dnd-kit/core (DndContext) + @dnd-kit/sortable (SortableContext)
 * - Performs GSAP Flip-style animation on reorder (gated on useReducedMotion)
 * - All Supabase mutations happen through the browser client from lib/supabase/client.ts
 *
 * Drag behaviours:
 *   - WITHIN a day: reorders activities by order_index
 *   - ACROSS days: moves an activity to a different day_id
 *
 * Optimistic updates:
 *   - State updated immediately; Supabase write happens in the background
 *   - On Supabase error: toast shown, state rolled back
 *
 * GSAP animation strategy (no Flip plugin needed):
 *   1. Before state update → capture getBoundingClientRect() for all activity cards
 *   2. Update React state
 *   3. In useLayoutEffect → compute delta from old→new rect, animate fromTo using
 *      GSAP with power2.out easing over 0.3s
 *
 * Reduced motion: all GSAP calls are gated — if reducedMotion is true, snap without animation.
 */
import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import {
  DndContext,
  DragOverlay,
  closestCorners,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragOverEvent,
  type DragStartEvent,
} from "@dnd-kit/core";
import { sortableKeyboardCoordinates, arrayMove } from "@dnd-kit/sortable";
import gsap from "gsap";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { useToast } from "@/components/ui/Toast";
import { createClient } from "@/lib/supabase/client";
import { DayColumn } from "./DayColumn";
import { ActivityCard } from "./ActivityCard";
import { ActivityForm } from "./ActivityForm";
import type { Database } from "@/lib/supabase/types";
import type { Activity, DayWithActivities, TripEditorProps } from "./types";
import type { ActivityFormValues } from "./ActivityForm";

type ActivityUpdate = Database["public"]["Tables"]["activities"]["Update"];
type ActivityInsert = Database["public"]["Tables"]["activities"]["Insert"];

// ─── Snapshot type for GSAP animation ──────────────────────────
interface RectSnapshot {
  [activityId: string]: DOMRect;
}

export function TripEditor({
  tripId,
  tripCurrency,
  initialDays,
  onDaysChange,
}: TripEditorProps) {
  // ── State ─────────────────────────────────────────────────────
  const [days, setDays] = useState<DayWithActivities[]>(initialDays);
  const [activeActivity, setActiveActivity] = useState<Activity | null>(null);
  const [overId, setOverId] = useState<string | null>(null);

  // Notify parent of live state changes (used by TripMapPanel)
  useEffect(() => {
    onDaysChange?.(days);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [days]);

  // Modal state
  const [formOpen, setFormOpen] = useState(false);
  const [formDayId, setFormDayId] = useState<string>("");
  const [editingActivity, setEditingActivity] = useState<Activity | null>(null);

  // ── Refs ──────────────────────────────────────────────────────
  /** Stores rect snapshots before a reorder so GSAP can animate from old positions */
  const preReorderSnapshotRef = useRef<RectSnapshot | null>(null);
  /** Set to true after a drag-end so the layout effect knows to run GSAP */
  const pendingAnimationRef = useRef(false);

  // ── Hooks ─────────────────────────────────────────────────────
  const reducedMotion = useReducedMotion();
  const { toast } = useToast();

  // ── DnD sensors ───────────────────────────────────────────────
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 5 },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  // ── GSAP Flip-style animation ─────────────────────────────────
  /**
   * Capture the current bounding rects of all ActivityCard DOM nodes.
   * We query by the data-activity-id attribute set on each card.
   */
  function captureRects(): RectSnapshot {
    const snapshot: RectSnapshot = {};
    const cards = document.querySelectorAll<HTMLElement>("[data-activity-id]");
    cards.forEach((el) => {
      const id = el.dataset.activityId;
      if (id) snapshot[id] = el.getBoundingClientRect();
    });
    return snapshot;
  }

  /**
   * After React re-renders, animate cards from their pre-render positions
   * to their post-render positions using GSAP fromTo.
   */
  useLayoutEffect(() => {
    if (!pendingAnimationRef.current) return;
    if (reducedMotion) {
      pendingAnimationRef.current = false;
      preReorderSnapshotRef.current = null;
      return;
    }

    const oldRects = preReorderSnapshotRef.current;
    if (!oldRects) {
      pendingAnimationRef.current = false;
      return;
    }

    const cards = document.querySelectorAll<HTMLElement>("[data-activity-id]");
    cards.forEach((el) => {
      const id = el.dataset.activityId;
      if (!id) return;

      const oldRect = oldRects[id];
      if (!oldRect) return;

      const newRect = el.getBoundingClientRect();
      const dx = oldRect.left - newRect.left;
      const dy = oldRect.top - newRect.top;

      if (Math.abs(dx) < 1 && Math.abs(dy) < 1) return; // no movement

      gsap.fromTo(
        el,
        { x: dx, y: dy },
        { x: 0, y: 0, duration: 0.3, ease: "power2.out", overwrite: true }
      );
    });

    pendingAnimationRef.current = false;
    preReorderSnapshotRef.current = null;
  });

  // ── Helper: find which day owns an activity ────────────────────
  const findDayOfActivity = useCallback(
    (activityId: string): DayWithActivities | undefined => {
      return days.find((d) => d.activities.some((a) => a.id === activityId));
    },
    [days]
  );

  const findActivity = useCallback(
    (activityId: string): Activity | undefined => {
      for (const d of days) {
        const a = d.activities.find((a) => a.id === activityId);
        if (a) return a;
      }
      return undefined;
    },
    [days]
  );

  // ── DnD event handlers ────────────────────────────────────────
  function handleDragStart(event: DragStartEvent) {
    const { active } = event;
    const activity = findActivity(active.id as string);
    setActiveActivity(activity ?? null);
    setOverId(null);
  }

  function handleDragOver(event: DragOverEvent) {
    const { over } = event;
    setOverId(over ? (over.id as string) : null);
  }

  async function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    setActiveActivity(null);
    setOverId(null);

    if (!over) return;

    const activeId = active.id as string;
    const overId = over.id as string;
    if (activeId === overId) return;

    const activeDay = findDayOfActivity(activeId);
    if (!activeDay) return;

    // Determine the target day: either the column (day id) or the day owning the activity we dropped on
    let targetDay: DayWithActivities | undefined;

    // Is "over" a day column?
    const overDayMatch = days.find((d) => d.id === overId);
    if (overDayMatch) {
      targetDay = overDayMatch;
    } else {
      // "over" is an activity id — find its parent day
      targetDay = findDayOfActivity(overId);
    }

    if (!targetDay) return;

    const isSameDay = activeDay.id === targetDay.id;

    // ── Capture rects before state update ──
    if (!reducedMotion) {
      preReorderSnapshotRef.current = captureRects();
      pendingAnimationRef.current = true;
    }

    if (isSameDay) {
      // Reorder within the same day
      const activities = activeDay.activities;
      const oldIndex = activities.findIndex((a) => a.id === activeId);
      const newIndex = activities.findIndex((a) => a.id === overId);

      if (oldIndex === -1 || newIndex === -1 || oldIndex === newIndex) {
        pendingAnimationRef.current = false;
        preReorderSnapshotRef.current = null;
        return;
      }

      const reordered = arrayMove(activities, oldIndex, newIndex).map(
        (a, i) => ({ ...a, order_index: i })
      );

      // Optimistic update
      setDays((prev) =>
        prev.map((d) =>
          d.id === activeDay.id ? { ...d, activities: reordered } : d
        )
      );

      // Supabase write (batch)
      const supabase = createClient();
      const updates = reordered.map((a) =>
        supabase
          .from("activities")
          .update({ order_index: a.order_index, updated_at: new Date().toISOString() } as ActivityUpdate)
          .eq("id", a.id)
      );
      const results = await Promise.all(updates);
      const failed = results.find((r) => r.error);
      if (failed?.error) {
        toast({
          title: "Reorder failed",
          description: failed.error.message,
          variant: "error",
        });
        // Roll back
        setDays((prev) =>
          prev.map((d) =>
            d.id === activeDay.id ? { ...d, activities } : d
          )
        );
      }
    } else {
      // Move to a different day
      const movedActivity = findActivity(activeId);
      if (!movedActivity) {
        pendingAnimationRef.current = false;
        preReorderSnapshotRef.current = null;
        return;
      }

      const sourceActivities = activeDay.activities.filter((a) => a.id !== activeId);

      // Compute insertion position in target day
      const overInTarget = targetDay.activities.findIndex((a) => a.id === overId);
      const insertAt = overInTarget === -1 ? targetDay.activities.length : overInTarget;

      const newTargetActivities = [
        ...targetDay.activities.slice(0, insertAt),
        { ...movedActivity, day_id: targetDay.id },
        ...targetDay.activities.slice(insertAt),
      ].map((a, i) => ({ ...a, order_index: i }));

      const newSourceActivities = sourceActivities.map((a, i) => ({
        ...a,
        order_index: i,
      }));

      // Optimistic update
      setDays((prev) =>
        prev.map((d) => {
          if (d.id === activeDay.id) return { ...d, activities: newSourceActivities };
          if (d.id === targetDay!.id) return { ...d, activities: newTargetActivities };
          return d;
        })
      );

      // Supabase write
      const supabase = createClient();
      // Update the moved activity's day_id and order_index
      const { error: moveError } = await supabase
        .from("activities")
        .update({
          day_id: targetDay.id,
          order_index: insertAt,
          updated_at: new Date().toISOString(),
        } as ActivityUpdate)
        .eq("id", activeId);

      if (moveError) {
        toast({ title: "Move failed", description: moveError.message, variant: "error" });
        setDays(initialDays); // simple full rollback
        return;
      }

      // Update order_indexes in both days
      const batchUpdates = [
        ...newSourceActivities.map((a) =>
          supabase
            .from("activities")
            .update({ order_index: a.order_index } as ActivityUpdate)
            .eq("id", a.id)
        ),
        ...newTargetActivities
          .filter((a) => a.id !== activeId) // already updated
          .map((a) =>
            supabase
              .from("activities")
              .update({ order_index: a.order_index } as ActivityUpdate)
              .eq("id", a.id)
          ),
      ];
      await Promise.all(batchUpdates);
    }
  }

  // ── CRUD: Add activity ─────────────────────────────────────────
  function openAddForm(dayId: string) {
    setFormDayId(dayId);
    setEditingActivity(null);
    setFormOpen(true);
  }

  // ── CRUD: Edit activity ────────────────────────────────────────
  function openEditForm(activity: Activity) {
    setFormDayId(activity.day_id);
    setEditingActivity(activity);
    setFormOpen(true);
  }

  // ── CRUD: Submit (add or edit) ────────────────────────────────
  async function handleFormSubmit(values: ActivityFormValues) {
    const supabase = createClient();

    const costAmount =
      values.cost_amount !== "" ? parseFloat(values.cost_amount) : null;
    const startTime = values.start_time || null;
    const endTime = values.end_time || null;

    if (editingActivity) {
      // Edit mode
      const payload = {
        title: values.title.trim(),
        category: values.category || null,
        location_name: values.location_name.trim() || null,
        start_time: startTime,
        end_time: endTime,
        cost_amount: costAmount,
        cost_currency: costAmount !== null ? tripCurrency : null,
        description: values.description.trim() || null,
        updated_at: new Date().toISOString(),
      };

      // Optimistic
      setDays((prev) =>
        prev.map((d) => ({
          ...d,
          activities: d.activities.map((a) =>
            a.id === editingActivity.id ? { ...a, ...payload } : a
          ),
        }))
      );

      const { error } = await supabase
        .from("activities")
        .update(payload as ActivityUpdate)
        .eq("id", editingActivity.id);

      if (error) {
        toast({ title: "Save failed", description: error.message, variant: "error" });
        // Roll back by re-inserting original
        setDays((prev) =>
          prev.map((d) => ({
            ...d,
            activities: d.activities.map((a) =>
              a.id === editingActivity.id ? editingActivity : a
            ),
          }))
        );
        throw error;
      }

      toast({ title: "Activity updated", variant: "success" });
    } else {
      // Add mode
      const day = days.find((d) => d.id === formDayId);
      const order_index = day ? day.activities.length : 0;

      const payload = {
        title: values.title.trim(),
        category: values.category || null,
        location_name: values.location_name.trim() || null,
        start_time: startTime,
        end_time: endTime,
        cost_amount: costAmount,
        cost_currency: costAmount !== null ? tripCurrency : null,
        description: values.description.trim() || null,
        day_id: formDayId,
        trip_id: tripId,
        order_index,
      };

      const { data, error } = await supabase
        .from("activities")
        .insert(payload as ActivityInsert)
        .select()
        .single<Activity>();

      if (error || !data) {
        toast({
          title: "Failed to add activity",
          description: error?.message,
          variant: "error",
        });
        throw error;
      }

      // Optimistic: add to local state
      setDays((prev) =>
        prev.map((d) =>
          d.id === formDayId
            ? { ...d, activities: [...d.activities, data] }
            : d
        )
      );

      toast({ title: "Activity added", variant: "success" });
    }
  }

  // ── CRUD: Delete activity ──────────────────────────────────────
  async function handleDeleteActivity(activityId: string) {
    const ownerDay = findDayOfActivity(activityId);
    if (!ownerDay) return;
    const removedActivity = findActivity(activityId);

    // Optimistic remove
    setDays((prev) =>
      prev.map((d) =>
        d.id === ownerDay.id
          ? {
              ...d,
              activities: d.activities
                .filter((a) => a.id !== activityId)
                .map((a, i) => ({ ...a, order_index: i })),
            }
          : d
      )
    );

    const supabase = createClient();
    const { error } = await supabase.from("activities").delete().eq("id", activityId);

    if (error) {
      toast({ title: "Delete failed", description: error.message, variant: "error" });
      // Roll back
      if (removedActivity) {
        setDays((prev) =>
          prev.map((d) =>
            d.id === ownerDay.id
              ? {
                  ...d,
                  activities: [...d.activities, removedActivity].sort(
                    (a, b) => a.order_index - b.order_index
                  ),
                }
              : d
          )
        );
      }
    } else {
      toast({ title: "Activity deleted", variant: "default" });
    }
  }

  // ── Determine which day the cursor is over (for highlight) ─────
  function getOverDayId(): string | null {
    if (!overId) return null;
    // Is it a day id directly?
    if (days.some((d) => d.id === overId)) return overId;
    // Is it an activity id? Find its day
    const ownerDay = findDayOfActivity(overId);
    return ownerDay?.id ?? null;
  }

  const overDayId = getOverDayId();

  // ── Day label helper for the form ──────────────────────────────
  function getDayLabel(dayId: string): string {
    const day = days.find((d) => d.id === dayId);
    if (!day) return "";
    const dateLabel = day.date
      ? new Date(day.date + "T00:00:00").toLocaleDateString("en-US", {
          weekday: "short",
          month: "short",
          day: "numeric",
        })
      : "";
    return `Day ${day.day_index + 1}${dateLabel ? ` · ${dateLabel}` : ""}`;
  }

  // ── Render ────────────────────────────────────────────────────
  return (
    <>
      <DndContext
        sensors={sensors}
        collisionDetection={closestCorners}
        onDragStart={handleDragStart}
        onDragOver={handleDragOver}
        onDragEnd={handleDragEnd}
      >
        {/* Horizontal scrollable column grid */}
        <div
          className="flex gap-4 overflow-x-auto pb-4"
          style={{ scrollSnapType: "x mandatory" }}
        >
          {days.map((day) => (
            <div
              key={day.id}
              className="flex-none w-[280px] sm:w-[300px]"
              style={{ scrollSnapAlign: "start" }}
            >
              <DayColumn
                dayData={day}
                tripCurrency={tripCurrency}
                isDragOver={overDayId === day.id}
                onAddActivity={openAddForm}
                onEditActivity={openEditForm}
                onDeleteActivity={handleDeleteActivity}
              />
            </div>
          ))}

          {/* Empty state when no days exist */}
          {days.length === 0 && (
            <div className="flex-1 flex items-center justify-center rounded-2xl border-2 border-dashed border-border min-h-[320px] text-muted text-sm">
              No days yet — add days to your trip to start planning.
            </div>
          )}
        </div>

        {/* Drag overlay — floating ghost card while dragging */}
        <DragOverlay>
          {activeActivity && (
            <ActivityCard
              activity={activeActivity}
              tripCurrency={tripCurrency}
              onEdit={() => {}}
              onDelete={async () => {}}
              isDragOverlay
            />
          )}
        </DragOverlay>
      </DndContext>

      {/* Activity add/edit form modal */}
      <ActivityForm
        key={editingActivity?.id ?? "new"}
        open={formOpen}
        onClose={() => setFormOpen(false)}
        activity={editingActivity}
        dayLabel={getDayLabel(formDayId)}
        tripCurrency={tripCurrency}
        onSubmit={handleFormSubmit}
      />
    </>
  );
}
