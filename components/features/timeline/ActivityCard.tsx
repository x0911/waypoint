"use client";

/**
 * ActivityCard — a single draggable activity in the timeline.
 *
 * - Drag handle (GripVertical) on the left initiates drag via useSortable
 * - Card body click opens the edit form
 * - Trash button shows inline confirmation before deleting
 * - Shows: category icon, title, time range, cost, location
 * - Keyboard accessible: useSortable provides space/arrow/enter/escape drag keys
 * - aria-roledescription="sortable item" + meaningful aria-label
 */
import React, { useRef, useState } from "react";
import {
  GripVertical,
  MapPin,
  Clock,
  DollarSign,
  Trash2,
  Check,
  X,
} from "lucide-react";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { cn } from "@/lib/utils";
import { formatCurrency } from "@/lib/utils";
import { Button } from "@/components/ui/Button";
import { getCategoryConfig } from "./categoryConfig";
import type { Activity } from "./types";

interface ActivityCardProps {
  activity: Activity;
  tripCurrency: string;
  /** Called when the user clicks the card body to edit */
  onEdit: (activity: Activity) => void;
  /** Called after the user confirms deletion */
  onDelete: (activityId: string) => Promise<void>;
  /** When true, card is rendered as a drag overlay ghost */
  isDragOverlay?: boolean;
}

export function ActivityCard({
  activity,
  tripCurrency,
  onEdit,
  onDelete,
  isDragOverlay = false,
}: ActivityCardProps) {
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const deleteButtonRef = useRef<HTMLButtonElement>(null);

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: activity.id,
    data: { type: "activity", activity },
  });

  const style: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const { Icon, bgClass, textClass } = getCategoryConfig(activity.category);

  /** Format "HH:MM" to "H:MM AM/PM" for display */
  function formatTime(time: string | null): string {
    if (!time) return "";
    const [hourStr, minStr] = time.split(":");
    const h = parseInt(hourStr, 10);
    const m = minStr;
    const ampm = h >= 12 ? "PM" : "AM";
    const hour12 = h % 12 || 12;
    return `${hour12}:${m} ${ampm}`;
  }

  const timeLabel =
    activity.start_time
      ? activity.end_time
        ? `${formatTime(activity.start_time)} – ${formatTime(activity.end_time)}`
        : formatTime(activity.start_time)
      : null;

  async function handleDeleteConfirm() {
    setDeleting(true);
    try {
      await onDelete(activity.id);
    } finally {
      setDeleting(false);
      setConfirmDelete(false);
    }
  }

  // When the user initiates delete confirmation, cancel if they
  // press Escape anywhere in the card.
  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === "Escape" && confirmDelete) {
      setConfirmDelete(false);
    }
  }

  return (
    <div
      ref={setNodeRef}
      style={isDragOverlay ? {} : style}
      data-activity-id={activity.id}
      role="listitem"
      aria-roledescription="sortable item"
      aria-label={`Activity: ${activity.title}${timeLabel ? `, ${timeLabel}` : ""}`}
      onKeyDown={handleKeyDown}
      className={cn(
        "group relative flex items-stretch gap-0 rounded-xl border bg-card",
        "transition-all duration-standard",
        isDragging && !isDragOverlay
          ? "opacity-40 border-border shadow-none"
          : "border-border shadow-sm hover:border-primary/40 hover:shadow-md",
        isDragOverlay && "shadow-xl rotate-1 cursor-grabbing"
      )}
    >
      {/* ── Drag handle ── */}
      <button
        {...attributes}
        {...listeners}
        aria-label={`Drag to reorder: ${activity.title}`}
        className={cn(
          "flex items-center px-2 rounded-l-xl cursor-grab active:cursor-grabbing",
          "text-muted/50 hover:text-muted hover:bg-secondary/60",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset",
          "transition-colors duration-micro shrink-0"
        )}
      >
        <GripVertical size={16} strokeWidth={2} aria-hidden="true" />
      </button>

      {/* ── Category icon ── */}
      <div
        className={cn(
          "flex items-center justify-center w-9 shrink-0 my-3 rounded-lg mx-1",
          bgClass
        )}
      >
        <Icon size={16} strokeWidth={2} aria-hidden="true" className={textClass} />
      </div>

      {/* ── Main content — clicking opens the edit form ── */}
      <button
        type="button"
        onClick={() => onEdit(activity)}
        className={cn(
          "flex-1 text-left py-3 pr-2 min-w-0",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset rounded-r-xl"
        )}
        aria-label={`Edit activity: ${activity.title}`}
      >
        {/* Title */}
        <p className="text-sm font-medium text-foreground leading-snug truncate pr-6">
          {activity.title}
        </p>

        {/* Meta row */}
        <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 mt-1">
          {timeLabel && (
            <span className="inline-flex items-center gap-1 text-xs text-muted">
              <Clock size={11} strokeWidth={2} aria-hidden="true" />
              {timeLabel}
            </span>
          )}
          {activity.cost_amount !== null && activity.cost_amount !== undefined && (
            <span className="inline-flex items-center gap-1 text-xs text-muted">
              <DollarSign size={11} strokeWidth={2} aria-hidden="true" />
              {formatCurrency(
                activity.cost_amount,
                activity.cost_currency ?? tripCurrency
              )}
            </span>
          )}
          {activity.location_name && (
            <span className="inline-flex items-center gap-1 text-xs text-muted truncate max-w-[120px]">
              <MapPin size={11} strokeWidth={2} aria-hidden="true" />
              {activity.location_name}
            </span>
          )}
        </div>
      </button>

      {/* ── Delete / confirm ── */}
      <div className="flex items-center pr-2 shrink-0">
        {confirmDelete ? (
          <div
            role="group"
            aria-label="Confirm delete"
            className="flex items-center gap-1 animate-fade-in"
          >
            <Button
              variant="destructive"
              size="icon"
              loading={deleting}
              onClick={handleDeleteConfirm}
              aria-label="Confirm delete activity"
              className="h-7 w-7"
            >
              <Check size={13} strokeWidth={2.5} aria-hidden="true" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setConfirmDelete(false)}
              aria-label="Cancel delete"
              className="h-7 w-7 text-muted"
            >
              <X size={13} strokeWidth={2.5} aria-hidden="true" />
            </Button>
          </div>
        ) : (
          <Button
            ref={deleteButtonRef}
            variant="ghost"
            size="icon"
            onClick={(e) => {
              e.stopPropagation();
              setConfirmDelete(true);
            }}
            aria-label={`Delete activity: ${activity.title}`}
            className={cn(
              "h-7 w-7 text-muted/40 hover:text-error hover:bg-error/10",
              "opacity-0 group-hover:opacity-100 focus-visible:opacity-100",
              "transition-opacity duration-micro"
            )}
          >
            <Trash2 size={13} strokeWidth={2} aria-hidden="true" />
          </Button>
        )}
      </div>
    </div>
  );
}

/**
 * ActivityCardSkeleton — placeholder shown while activities load.
 */
export function ActivityCardSkeleton() {
  return (
    <div className="flex items-center gap-2 rounded-xl border border-border bg-card p-3 shadow-sm animate-pulse">
      <div className="w-4 h-4 rounded bg-secondary shrink-0" />
      <div className="w-8 h-8 rounded-lg bg-secondary shrink-0" />
      <div className="flex-1 space-y-1.5">
        <div className="h-3 w-3/4 rounded bg-secondary" />
        <div className="h-2.5 w-1/2 rounded bg-secondary" />
      </div>
    </div>
  );
}
