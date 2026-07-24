"use client";

/**
 * TripEditorLayout — Phase 7 + Phase 8
 *
 * Client wrapper that connects:
 * - TripEditor (timeline, Phase 6)
 * - TripMapPanel (MapLibre route, Phase 7)
 * - useRealtimeTrip (Postgres Changes subscription, Phase 8)
 * - useTripPresence (Presence channel, Phase 8)
 * - PresenceAvatarStack + LiveIndicator (Phase 8)
 *
 * Realtime strategy — Last-Write-Wins:
 *   INSERT  → add activity/day to local state if id not already present
 *   UPDATE  → replace local row only if remote updated_at >= local updated_at
 *             (prevents a stale broadcast from overwriting a local in-flight save)
 *   DELETE  → remove the row from local state immediately
 *
 * When an UPDATE overwrites a visible row, a toast "Updated by X" is shown.
 * Profile lookups for the toast are cached to avoid redundant Supabase calls.
 */
import { useCallback, useRef, useState } from "react";
import { TripEditor } from "@/components/features/timeline/TripEditor";
import { TripMapPanel } from "@/components/features/map/TripMapPanel";
import { PresenceAvatarStack } from "@/components/features/collaboration/PresenceAvatarStack";
import { LiveIndicator } from "@/components/features/collaboration/LiveIndicator";
import { useRealtimeTrip } from "@/hooks/useRealtimeTrip";
import { useTripPresence } from "@/hooks/useTripPresence";
import { useToast } from "@/components/ui/Toast";
import { createClient } from "@/lib/supabase/client";
import type { DayWithActivities, TripEditorProps } from "@/components/features/timeline/types";
import type { Activity, Day } from "@/components/features/timeline/types";

type Props = TripEditorProps;

type ChangeEvent<T> =
  | { eventType: "INSERT"; new: T; old: Partial<T> }
  | { eventType: "UPDATE"; new: T; old: Partial<T> }
  | { eventType: "DELETE"; new: Partial<T>; old: Partial<T> };

export function TripEditorLayout({ initialDays, ...editorProps }: Props) {
  const [liveDays, setLiveDays] = useState<DayWithActivities[]>(initialDays);
  const { toast } = useToast();

  // Cache of userId → displayName for "updated by X" toasts
  const profileCacheRef = useRef<Map<string, string>>(new Map());

  // ── Fetch a display name (cached) ──────────────────────────────
  const getDisplayName = useCallback(async (userId: string): Promise<string> => {
    if (profileCacheRef.current.has(userId)) {
      return profileCacheRef.current.get(userId)!;
    }
    try {
      const supabase = createClient();
      const { data } = await supabase
        .from("profiles")
        .select("display_name")
        .eq("id", userId)
        .single<{ display_name: string }>();
      const name = data?.display_name ?? "A collaborator";
      profileCacheRef.current.set(userId, name);
      return name;
    } catch {
      return "A collaborator";
    }
  }, []);

  // ── Realtime: activity changes ─────────────────────────────────
  const handleActivityChange = useCallback(
    async (event: ChangeEvent<Activity>) => {
      if (event.eventType === "INSERT") {
        const incoming = event.new;
        setLiveDays((prev) =>
          prev.map((day) => {
            if (day.id !== incoming.day_id) return day;
            // Avoid duplicates (optimistic update may have already added it)
            if (day.activities.some((a) => a.id === incoming.id)) return day;
            return {
              ...day,
              activities: [...day.activities, incoming].sort(
                (a, b) => a.order_index - b.order_index
              ),
            };
          })
        );
      } else if (event.eventType === "UPDATE") {
        const incoming = event.new;
        setLiveDays((prev) =>
          prev.map((day) => {
            if (!day.activities.some((a) => a.id === incoming.id)) return day;
            return {
              ...day,
              activities: day.activities.map((a) => {
                if (a.id !== incoming.id) return a;
                // Last-write-wins: skip if local is newer
                const localTs = new Date(a.updated_at).getTime();
                const remoteTs = new Date(incoming.updated_at).getTime();
                if (localTs > remoteTs) return a;
                return incoming;
              }),
            };
          })
        );
        // Toast "Updated by X"
        if (incoming.updated_by) {
          getDisplayName(incoming.updated_by).then((name) => {
            toast({
              title: `Updated by ${name}`,
              description: incoming.title,
              variant: "default",
            });
          });
        }
      } else if (event.eventType === "DELETE") {
        const deletedId = event.old.id;
        if (!deletedId) return;
        setLiveDays((prev) =>
          prev.map((day) => ({
            ...day,
            activities: day.activities.filter((a) => a.id !== deletedId),
          }))
        );
      }
    },
    [toast, getDisplayName]
  );

  // ── Realtime: day changes ──────────────────────────────────────
  const handleDayChange = useCallback((event: ChangeEvent<Day>) => {
    if (event.eventType === "INSERT") {
      const incoming = event.new;
      setLiveDays((prev) => {
        if (prev.some((d) => d.id === incoming.id)) return prev;
        return [...prev, { ...incoming, activities: [] }].sort(
          (a, b) => a.day_index - b.day_index
        );
      });
    } else if (event.eventType === "UPDATE") {
      const incoming = event.new;
      setLiveDays((prev) =>
        prev.map((day) =>
          day.id === incoming.id ? { ...day, ...incoming } : day
        )
      );
    } else if (event.eventType === "DELETE") {
      const deletedId = event.old.id;
      if (!deletedId) return;
      setLiveDays((prev) => prev.filter((d) => d.id !== deletedId));
    }
  }, []);

  // ── Hooks ──────────────────────────────────────────────────────
  const { isConnected } = useRealtimeTrip(editorProps.tripId, {
    onActivityChange: handleActivityChange,
    onDayChange: handleDayChange,
  });

  const { presentUsers } = useTripPresence(editorProps.tripId);

  return (
    <div>
      {/* Collaboration bar */}
      <div className="flex items-center gap-3 mb-4">
        <PresenceAvatarStack users={presentUsers} />
        <LiveIndicator isConnected={isConnected} />
      </div>

      {/* Editor + Map grid */}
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
    </div>
  );
}
