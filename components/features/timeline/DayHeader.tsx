"use client";

/**
 * DayHeader — the column header for a single day.
 *
 * Shows:
 *   - "Day N · Mon Apr 1" label
 *   - Optional day notes (truncated)
 *   - "Add activity" button
 */
import { CalendarDays, Plus, StickyNote } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";
import type { Day } from "./types";

interface DayHeaderProps {
  day: Day;
  activityCount: number;
  onAddActivity: () => void;
}

/** Format a YYYY-MM-DD date into a human-friendly label like "Mon, Apr 1". */
function formatDayLabel(dateStr: string | null): string {
  if (!dateStr) return "";
  const d = new Date(dateStr + "T00:00:00");
  return d.toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
  });
}

export function DayHeader({ day, activityCount, onAddActivity }: DayHeaderProps) {
  const dateLabel = formatDayLabel(day.date);

  return (
    <div className="mb-3">
      {/* Title row */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <CalendarDays
            size={15}
            strokeWidth={2}
            aria-hidden="true"
            className="text-primary shrink-0"
          />
          <h2
            className={cn(
              "font-heading text-sm font-semibold text-foreground leading-tight",
              "truncate"
            )}
          >
            <span>Day {day.day_index + 1}</span>
            {dateLabel && (
              <span className="font-normal text-muted ml-1.5">· {dateLabel}</span>
            )}
          </h2>
        </div>

        {/* Activity count badge (subtle) */}
        <span
          className="shrink-0 text-xs text-muted tabular-nums"
          aria-label={`${activityCount} ${activityCount === 1 ? "activity" : "activities"}`}
        >
          {activityCount}
        </span>
      </div>

      {/* Day notes (if present) */}
      {day.notes && (
        <div className="flex items-start gap-1.5 mt-1.5 ml-5">
          <StickyNote
            size={12}
            strokeWidth={2}
            aria-hidden="true"
            className="text-muted shrink-0 mt-0.5"
          />
          <p className="text-xs text-muted leading-snug line-clamp-2">{day.notes}</p>
        </div>
      )}

      {/* Divider + Add button */}
      <div className="flex items-center gap-2 mt-3">
        <div className="h-px flex-1 bg-border" aria-hidden="true" />
        <Button
          variant="ghost"
          size="sm"
          onClick={onAddActivity}
          aria-label={`Add activity to Day ${day.day_index + 1}`}
          className="h-7 px-2 text-xs gap-1 text-muted hover:text-primary hover:bg-primary/10 shrink-0"
          leftIcon={<Plus size={12} strokeWidth={2.5} aria-hidden="true" />}
        >
          Add
        </Button>
      </div>
    </div>
  );
}
