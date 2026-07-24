/**
 * Timeline Feature — Local Types
 *
 * These types are derived from the generated Supabase DB types.
 * Using aliased Row types keeps the feature layer in sync with the schema
 * without duplicating field definitions.
 */
import type { Database } from "@/lib/supabase/types";

export type Activity = Database["public"]["Tables"]["activities"]["Row"];
export type Day = Database["public"]["Tables"]["days"]["Row"];

/** A day with its activities pre-grouped for the editor state. */
export interface DayWithActivities extends Day {
  activities: Activity[];
}

/** Payload for an optimistic reorder operation. */
export interface ReorderPayload {
  activityId: string;
  newDayId: string;
  newOrderIndex: number;
}

/** Props passed from the Server Component to the root Client Component. */
export interface TripEditorProps {
  tripId: string;
  tripTitle: string;
  tripCurrency: string;
  initialDays: DayWithActivities[];
  /** Called with the latest days state after every mutation. */
  onDaysChange?: (days: DayWithActivities[]) => void;
}
