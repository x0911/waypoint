/**
 * Trip Dashboard — /trips
 *
 * Server Component: fetches the user's trips from Supabase and renders
 * TripCard grid + empty state + "New Trip" CTA.
 */
import { Plus } from "lucide-react";
import Link from "next/link";
import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { TripGrid } from "@/components/features/trips/TripGrid";
import { Button } from "@/components/ui/Button";

export const metadata: Metadata = {
  title: "My Trips — Waypoint",
  description: "View and manage all your trip itineraries.",
};

export default async function TripsPage() {
  let trips: TripRow[] = [];

  try {
    trips = await fetchTrips();
  } catch {
    // Supabase env vars not set locally — render empty state
  }

  return (
    <div>
      {/* Page header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="font-heading text-3xl font-bold text-foreground">
            My Trips
          </h1>
          <p className="text-muted mt-1">
            {trips.length > 0
              ? `${trips.length} trip${trips.length !== 1 ? "s" : ""}`
              : "No trips yet"}
          </p>
        </div>
        <Link href="/trips/new" tabIndex={-1}>
          <Button
            variant="primary"
            size="md"
            leftIcon={<Plus size={16} strokeWidth={2} />}
            id="new-trip-btn"
          >
            New Trip
          </Button>
        </Link>
      </div>

      <TripGrid trips={trips} />
    </div>
  );
}

// ─── Types ────────────────────────────────────────────────────────
export type TripRow = {
  id: string;
  title: string;
  description: string | null;
  cover_image_url: string | null;
  start_date: string | null;
  end_date: string | null;
  budget_currency: string;
  is_public: boolean;
  share_slug: string | null;
  created_at: string;
  updated_at: string;
  owner_id: string;
};

// ─── Data fetching ────────────────────────────────────────────────
async function fetchTrips(): Promise<TripRow[]> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return [];

  const { data, error } = await supabase
    .from("trips")
    .select("*")
    .order("updated_at", { ascending: false });

  if (error) throw error;
  return (data ?? []) as TripRow[];
}
