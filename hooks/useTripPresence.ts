"use client";

/**
 * useTripPresence — Phase 8
 *
 * Tracks who is currently viewing/editing a trip via Supabase Realtime Presence.
 * - Joins a presence channel keyed by `trip:<tripId>`
 * - Broadcasts the current user's profile (displayName, avatarUrl) on join
 * - Returns `presentUsers` — everyone currently on the page, excluding self
 * - Returns `isConnected` for the live indicator
 *
 * Each presence payload shape: { userId, displayName, avatarUrl }
 */
import { useEffect, useRef, useState } from "react";
import type { RealtimeChannel } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/client";

export interface PresenceUser {
  userId: string;
  displayName: string;
  avatarUrl: string | null;
}

export function useTripPresence(tripId: string) {
  const [presentUsers, setPresentUsers] = useState<PresenceUser[]>([]);
  const [isConnected, setIsConnected] = useState(false);
  const channelRef = useRef<RealtimeChannel | null>(null);
  const myUserIdRef = useRef<string | null>(null);

  useEffect(() => {
    if (!tripId) return;

    let supabase: ReturnType<typeof createClient>;
    try {
      supabase = createClient();
    } catch {
      return; // no env vars
    }

    async function setup() {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) return;
      myUserIdRef.current = user.id;

      // Fetch profile for display name / avatar
      const { data: profile } = await supabase
        .from("profiles")
        .select("display_name, avatar_url")
        .eq("id", user.id)
        .single<{ display_name: string; avatar_url: string | null }>();

      const myPresence: PresenceUser = {
        userId: user.id,
        displayName: profile?.display_name ?? user.email ?? "Someone",
        avatarUrl: profile?.avatar_url ?? null,
      };

      const channel = supabase.channel(`presence:trip:${tripId}`, {
        config: { presence: { key: user.id } },
      });

      channel
        .on("presence", { event: "sync" }, () => {
          const state = channel.presenceState<PresenceUser>();
          const others: PresenceUser[] = [];
          for (const [key, presences] of Object.entries(state)) {
            if (key === myUserIdRef.current) continue;
            const p = presences[0];
            if (p) others.push(p as unknown as PresenceUser);
          }
          setPresentUsers(others);
        })
        .subscribe(async (status) => {
          if (status === "SUBSCRIBED") {
            await channel.track(myPresence);
            setIsConnected(true);
          }
        });

      channelRef.current = channel;
    }

    setup();

    return () => {
      if (channelRef.current) {
        channelRef.current.untrack();
        supabase.removeChannel(channelRef.current);
        channelRef.current = null;
      }
      setIsConnected(false);
      setPresentUsers([]);
    };
  }, [tripId]);

  return { presentUsers, isConnected };
}
