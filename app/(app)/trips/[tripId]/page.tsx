/**
 * Trip Editor — /trips/[tripId]
 *
 * Phase 5: basic shell — loads the trip and shows a placeholder.
 * Phase 6 replaces this with the full drag-and-drop timeline + map.
 */
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { Badge } from "@/components/ui/Badge";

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

type TripDetail = {
  id: string;
  title: string;
  description: string | null;
  start_date: string | null;
  end_date: string | null;
  budget_currency: string;
  is_public: boolean;
};

export default async function TripEditorPage({ params }: Props) {
  const { tripId } = await params;

  let trip: TripDetail | null = null;

  try {
    const supabase = await createClient();
    const { data } = await supabase
      .from("trips")
      .select("id, title, description, start_date, end_date, budget_currency, is_public")
      .eq("id", tripId)
      .single<TripDetail>();
    trip = data;
  } catch {
    // env vars not set — render placeholder
  }

  if (trip === null && process.env.NEXT_PUBLIC_SUPABASE_URL) {
    notFound();
  }

  return (
    <div>
      {/* Back + title row */}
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

      {/* Phase 6 placeholder */}
      <div className="grid lg:grid-cols-[1fr_360px] gap-6">
        <div className="rounded-2xl border border-dashed border-border bg-surface flex items-center justify-center min-h-[480px] text-muted text-sm">
          Timeline — drag-and-drop itinerary editor (Phase 6)
        </div>
        <div className="rounded-2xl border border-dashed border-border bg-surface flex items-center justify-center min-h-[480px] text-muted text-sm">
          Animated map route (Phase 7)
        </div>
      </div>
    </div>
  );
}
