/**
 * Trip Editor — /trips/[tripId]
 *
 * Phase 9: Budget nav tab added. Server Component fetches trip + days + activities,
 * then delegates to TripEditorLayout (Phases 6–8) and exposes Budget/Settings tabs.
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

        {/* Trip action links */}
        <div className="flex items-center gap-2 flex-shrink-0">
          <Link
            href={`/trips/${tripId}/settings`}
            className="text-sm text-muted hover:text-foreground transition-colors"
          >
            Settings
          </Link>
        </div>
      </div>

      {/* ── Navigation tabs ── */}
      <nav aria-label="Trip sections" className="flex gap-1 border-b border-border mb-6">
        <Link
          href={`/trips/${tripId}`}
          className="px-4 py-2 text-sm font-medium text-foreground border-b-2 border-primary -mb-px"
          aria-current="page"
        >
          Itinerary
        </Link>
        <Link
          href={`/trips/${tripId}/budget`}
          className="px-4 py-2 text-sm font-medium text-muted hover:text-foreground transition-colors border-b-2 border-transparent -mb-px"
        >
          Budget
        </Link>
      </nav>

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
