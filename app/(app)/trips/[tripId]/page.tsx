/**
 * Trip Editor — /trips/[tripId]
 *
 * Phase 7: Server Component that fetches trip, days, and activities,
 * then delegates rendering to TripEditorLayout which bridges the
 * drag-and-drop timeline (Phase 6) and the MapLibre route map (Phase 7).
 */
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { Badge } from "@/components/ui/Badge";
import { TripEditorLayout } from "@/components/features/map/TripEditorLayout";
import type { DayWithActivities } from "@/components/features/timeline/types";
import type { Database } from "@/lib/supabase/types";

type TripRow = Database["public"]["Tables"]["trips"]["Row"];
type DayRow = Database["public"]["Tables"]["days"]["Row"];
type ActivityRow = Database["public"]["Tables"]["activities"]["Row"];

interface Props {
  params: Promise<{ tripId: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { tripId } = await params;
  try {
    const supabase = await createClient();
    const { data } = await supabase
      .from("trips")
      .select("title")
      .eq("id", tripId)
      .single<{ title: string }>();
    if (data) return { title: `${data.title} — Waypoint` };
  } catch {
    // env vars not set
  }
  return { title: "Trip — Waypoint" };
}

export default async function TripEditorPage({ params }: Props) {
  const { tripId } = await params;

  let trip: TripRow | null = null;
  let initialDays: DayWithActivities[] = [];

  try {
    const supabase = await createClient();

    // Fetch trip metadata
    const { data: tripData } = await supabase
      .from("trips")
      .select("*")
      .eq("id", tripId)
      .single<TripRow>();

    trip = tripData;

    if (trip) {
      // Fetch days ordered by day_index
      const { data: daysData } = await supabase
        .from("days")
        .select("*")
        .eq("trip_id", tripId)
        .order("day_index", { ascending: true })
        .returns<DayRow[]>();

      const days: DayRow[] = daysData ?? [];

      // Fetch all activities for this trip, ordered by order_index
      const { data: activitiesData } = await supabase
        .from("activities")
        .select("*")
        .eq("trip_id", tripId)
        .order("order_index", { ascending: true })
        .returns<ActivityRow[]>();

      const activities: ActivityRow[] = activitiesData ?? [];

      // Group activities by day_id
      initialDays = days.map((day) => ({
        ...day,
        activities: activities.filter((a) => a.day_id === day.id),
      }));
    }
  } catch {
    // env vars not set — render with empty state
  }

  if (trip === null && process.env.NEXT_PUBLIC_SUPABASE_URL) {
    notFound();
  }

  return (
    <div>
      {/* ── Back + title row ── */}
      <div className="flex items-start gap-4 mb-8">
        <Link
          href="/trips"
          className="mt-1 inline-flex items-center gap-1.5 text-sm text-muted hover:text-foreground transition-colors duration-micro shrink-0"
        >
          <ArrowLeft size={14} strokeWidth={2} aria-hidden="true" />
          All trips
        </Link>

        <div className="flex-1 min-w-0">
          <h1 className="font-heading text-3xl font-bold text-foreground truncate">
            {trip?.title ?? "Loading…"}
          </h1>
          {trip?.description && (
            <p className="text-muted mt-1 line-clamp-2">{trip.description}</p>
          )}
          <div className="flex items-center gap-2 mt-2">
            {trip?.is_public && <Badge variant="success">Public</Badge>}
            <Badge variant="default">{trip?.budget_currency ?? "USD"}</Badge>
          </div>
        </div>
      </div>

      {/* ── Main editor + map layout ── */}
      <TripEditorLayout
        tripId={tripId}
        tripTitle={trip?.title ?? ""}
        tripCurrency={trip?.budget_currency ?? "USD"}
        initialDays={initialDays}
      />
    </div>
  );
}
