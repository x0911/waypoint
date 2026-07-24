"use client";

/**
 * useRealtimeTrip — Phase 8
 *
 * Subscribes to Supabase Realtime Postgres Changes for `activities` and `days`
 * tables scoped to a specific trip_id. When a remote change arrives:
 *
 * 1. Calls the appropriate `onActivityChange` / `onDayChange` callback so the
 *    caller can apply last-write-wins state updates.
 * 2. Returns `isConnected` so the UI can show a "live" indicator.
 *
 * Last-write-wins strategy:
 *   - INSERT  → add to local state if not already present
 *   - UPDATE  → replace local row; if the incoming updated_at is older than
 *               the local row (local edit in-flight), skip the remote update
 *   - DELETE  → remove from local state
 *
 * The caller is responsible for showing an "updated by X" toast when an incoming
 * UPDATE changes a row that the local user is looking at.
 */
import { useEffect, useRef, useState } from "react";
import type { RealtimeChannel } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/client";
import type { Activity, Day } from "@/components/features/timeline/types";

// ─── Event payload shapes ────────────────────────────────────────
type ChangeEvent<T> =
  | { eventType: "INSERT"; new: T; old: Partial<T> }
  | { eventType: "UPDATE"; new: T; old: Partial<T> }
  | { eventType: "DELETE"; new: Partial<T>; old: Partial<T> };

export interface RealtimeTripCallbacks {
  onActivityChange: (event: ChangeEvent<Activity>) => void;
  onDayChange: (event: ChangeEvent<Day>) => void;
}

export function useRealtimeTrip(
  tripId: string,
  callbacks: RealtimeTripCallbacks
) {
  const [isConnected, setIsConnected] = useState(false);
  const channelRef = useRef<RealtimeChannel | null>(null);
  // Keep callbacks in a ref so the subscription closure always has the latest.
  // Update the ref inside an effect (not during render) to satisfy lint rules.
  const callbacksRef = useRef(callbacks);
  useEffect(() => {
    callbacksRef.current = callbacks;
  });

  useEffect(() => {
    if (!tripId) return;

    let supabase: ReturnType<typeof createClient>;
    try {
      supabase = createClient();
    } catch {
      // Supabase not configured (no env vars) — skip subscription
      return;
    }

    const channel = supabase
      .channel(`trip:${tripId}`)
      // Activities changes
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "activities",
          filter: `trip_id=eq.${tripId}`,
        },
        (payload) => {
          callbacksRef.current.onActivityChange(
            payload as ChangeEvent<Activity>
          );
        }
      )
      // Days changes
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "days",
          filter: `trip_id=eq.${tripId}`,
        },
        (payload) => {
          callbacksRef.current.onDayChange(payload as ChangeEvent<Day>);
        }
      )
      .subscribe((status) => {
        setIsConnected(status === "SUBSCRIBED");
      });

    channelRef.current = channel;

    return () => {
      supabase.removeChannel(channel);
      channelRef.current = null;
      setIsConnected(false);
    };
  }, [tripId]);

  return { isConnected };
}
