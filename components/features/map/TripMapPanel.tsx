"use client";

/**
 * TripMapPanel — Phase 7
 *
 * Client component that receives the DayWithActivities[] from TripEditor
 * and renders the RouteMapWrapper with the filterable coordinates.
 *
 * This is a separate component (not inlined in TripEditor) so that the
 * heavy MapLibre chunk is only loaded for this panel, not the whole editor.
 */
import { RouteMapWrapper } from "@/components/features/map/RouteMapWrapper";
import type { DayWithActivities } from "@/components/features/timeline/types";

interface TripMapPanelProps {
  days: DayWithActivities[];
}

export function TripMapPanel({ days }: TripMapPanelProps) {
  // Flatten activities that have coordinates, attaching day_index for sort order
  const mappable = days.flatMap((day) =>
    day.activities
      .filter((a) => a.lat != null && a.lng != null)
      .map((a) => ({
        id: a.id,
        title: a.title,
        lat: a.lat as number,
        lng: a.lng as number,
        order_index: a.order_index,
        day_index: day.day_index,
      }))
  );

  if (mappable.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-border bg-surface flex flex-col items-center justify-center min-h-[480px] gap-3 text-muted text-sm p-8 text-center">
        <p className="font-medium">No pins yet</p>
        <p className="text-xs max-w-[200px]">
          Add location coordinates to activities to see them plotted here.
        </p>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-border overflow-hidden" style={{ minHeight: 480 }}>
      <RouteMapWrapper activities={mappable} height="480px" />
    </div>
  );
}
