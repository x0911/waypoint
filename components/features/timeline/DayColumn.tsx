"use client";

/**
 * DayColumn — a single day's column in the timeline editor.
 *
 * Uses SortableContext so activities within the day are sortable.
 * The column itself is a droppable target so activities can be
 * moved from other days into this one.
 *
 * Accessibility:
 * - role="list" on the activities container, matching role="listitem" on ActivityCard
 * - aria-label describes the column purpose
 */
import { useDroppable } from "@dnd-kit/core";
import { SortableContext, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { cn } from "@/lib/utils";
import { DayHeader } from "./DayHeader";
import { ActivityCard } from "./ActivityCard";
import type { Activity, DayWithActivities } from "./types";

interface DayColumnProps {
  dayData: DayWithActivities;
  tripCurrency: string;
  isDragOver: boolean;
  onAddActivity: (dayId: string) => void;
  onEditActivity: (activity: Activity) => void;
  onDeleteActivity: (activityId: string) => Promise<void>;
}

export function DayColumn({
  dayData,
  tripCurrency,
  isDragOver,
  onAddActivity,
  onEditActivity,
  onDeleteActivity,
}: DayColumnProps) {
  const { setNodeRef } = useDroppable({ id: dayData.id, data: { type: "day" } });

  const activityIds = dayData.activities.map((a) => a.id);

  return (
    <article
      aria-label={`Day ${dayData.day_index + 1} column`}
      className={cn(
        "flex flex-col rounded-2xl border bg-surface p-4",
        "transition-colors duration-standard",
        isDragOver ? "border-primary/60 bg-primary/5" : "border-border"
      )}
    >
      <DayHeader
        day={dayData}
        activityCount={dayData.activities.length}
        onAddActivity={() => onAddActivity(dayData.id)}
      />

      {/* Activities list */}
      <div
        ref={setNodeRef}
        role="list"
        aria-label={`Activities for Day ${dayData.day_index + 1}`}
        className={cn(
          "flex flex-col gap-2 flex-1 min-h-[80px] rounded-xl",
          "transition-colors duration-standard",
          isDragOver && dayData.activities.length === 0
            ? "border-2 border-dashed border-primary/40 bg-primary/5"
            : ""
        )}
      >
        <SortableContext items={activityIds} strategy={verticalListSortingStrategy}>
          {dayData.activities.map((activity) => (
            <ActivityCard
              key={activity.id}
              activity={activity}
              tripCurrency={tripCurrency}
              onEdit={onEditActivity}
              onDelete={onDeleteActivity}
            />
          ))}
        </SortableContext>

        {dayData.activities.length === 0 && !isDragOver && (
          <div
            className={cn(
              "flex-1 flex items-center justify-center",
              "rounded-xl border-2 border-dashed border-border",
              "min-h-[80px] text-xs text-muted text-center px-4",
              "transition-colors duration-standard"
            )}
          >
            Drop activities here or click Add
          </div>
        )}
      </div>
    </article>
  );
}
