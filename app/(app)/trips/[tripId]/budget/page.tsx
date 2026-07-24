/**
 * Trip Budget Page — /trips/[tripId]/budget
 *
 * Phase 9: Server Component that fetches the trip + all days + activities,
 * then renders the BudgetRollupPanel client component.
 */
import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { BudgetRollupPanel } from "@/components/features/budget/BudgetRollupPanel";
import type { DayWithActivities } from "@/components/features/timeline/types";
import type { Database } from "@/lib/supabase/types";

export const dynamic = "force-dynamic";

type TripRow = Database["public"]["Tables"]["trips"]["Row"];
type DayRow = Database["public"]["Tables"]["days"]["Row"];
type ActivityRow = Database["public"]["Tables"]["activities"]["Row"];

interface Props {
  params: Promise<{ tripId: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { tripId } = await params;
  const supabase = await createClient();
  const { data: trip } = await supabase
    .from("trips")
    .select("title")
    .eq("id", tripId)
    .single<Pick<TripRow, "title">>();
  return {
    title: trip ? `Budget — ${trip.title} | Waypoint` : "Budget | Waypoint",
  };
}

export default async function TripBudgetPage({ params }: Props) {
  const { tripId } = await params;
  const supabase = await createClient();

  // Fetch trip
  const { data: trip, error: tripError } = await supabase
    .from("trips")
    .select("id, title, budget_currency")
    .eq("id", tripId)
    .single<Pick<TripRow, "id" | "title" | "budget_currency">>();

  if (tripError || !trip) notFound();

  // Fetch days
  const { data: rawDays } = await supabase
    .from("days")
    .select("*")
    .eq("trip_id", tripId)
    .order("day_index")
    .returns<DayRow[]>();
  const days: DayRow[] = rawDays ?? [];

  // Fetch activities
  const { data: rawActivities } = await supabase
    .from("activities")
    .select("*")
    .eq("trip_id", tripId)
    .order("order_index")
    .returns<ActivityRow[]>();
  const activities: ActivityRow[] = rawActivities ?? [];

  // Group activities by day
  const activitiesByDay = new Map<string, ActivityRow[]>();
  for (const a of activities) {
    const arr = activitiesByDay.get(a.day_id) ?? [];
    arr.push(a);
    activitiesByDay.set(a.day_id, arr);
  }

  const initialDays: DayWithActivities[] = days.map((day) => ({
    ...day,
    activities: activitiesByDay.get(day.id) ?? [],
  }));

  return (
    <div className="max-w-2xl mx-auto px-4 py-8 space-y-6">
      {/* Back nav */}
      <Link
        href={`/trips/${tripId}`}
        className="inline-flex items-center gap-2 text-sm text-muted hover:text-foreground transition-colors"
      >
        <ArrowLeft size={16} strokeWidth={2} aria-hidden="true" />
        Back to trip
      </Link>

      <header>
        <h1 className="text-2xl font-heading font-bold text-foreground">
          Budget — {trip.title}
        </h1>
        <p className="text-muted text-sm mt-1">
          Estimated costs across all activities, in {trip.budget_currency}.
        </p>
      </header>

      <BudgetRollupPanel
        days={initialDays}
        currency={trip.budget_currency}
      />
    </div>
  );
}
