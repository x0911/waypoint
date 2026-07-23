"use client";

/**
 * useTripPresence — Phase 8
 * Placeholder hook for Supabase Realtime Presence channel.
 * Tracks who is currently viewing/editing the trip.
 */

export interface PresenceUser {
  userId: string;
  displayName: string;
  avatarUrl?: string;
  cursor?: { x: number; y: number };
}

export function useTripPresence(_tripId: string) {
  // Full implementation in Phase 8
  return {
    presentUsers: [] as PresenceUser[],
    isConnected: false,
  };
}
