"use client";

/**
 * TripEditorLayout — Phase 7
 *
 * Client wrapper that connects TripEditor (timeline) and TripMapPanel (map)
 * via shared state. TripEditor calls onDaysChange whenever activities mutate;
 * TripEditorLayout propagates those updates to TripMapPanel so the route
 * re-renders live without a page reload.
 */
import { useState } from "react";
import { TripEditor } from "@/components/features/timeline/TripEditor";
import { TripMapPanel } from "@/components/features/map/TripMapPanel";
import type { DayWithActivities, TripEditorProps } from "@/components/features/timeline/types";

type Props = TripEditorProps;

export function TripEditorLayout({ initialDays, ...editorProps }: Props) {
  const [liveDays, setLiveDays] = useState<DayWithActivities[]>(initialDays);

  return (
    <div className="grid lg:grid-cols-[1fr_360px] gap-6 items-start">
      {/* Timeline panel */}
      <div className="min-w-0">
        <TripEditor
          {...editorProps}
          initialDays={initialDays}
          onDaysChange={setLiveDays}
        />
      </div>

      {/* Map panel — sticky on desktop */}
      <div className="lg:sticky lg:top-[72px]">
        <TripMapPanel days={liveDays} />
      </div>
    </div>
  );
}
