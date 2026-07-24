/**
 * Trip Settings Page — /trips/[tripId]/settings
 *
 * Phase 10: Publish/unpublish toggle and shareable link.
 */
import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { PublishToggle } from "@/components/features/sharing/PublishToggle";
import type { Database } from "@/lib/supabase/types";

export const dynamic = "force-dynamic";

type TripRow = Database["public"]["Tables"]["trips"]["Row"];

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
      .single<Pick<TripRow, "title">>();
    if (data) return { title: `Settings — ${data.title} | Waypoint` };
  } catch {
    /* no env vars */
  }
  return { title: "Settings | Waypoint" };
}

export default async function TripSettingsPage({ params }: Props) {
  const { tripId } = await params;

  const supabase = await createClient();
  const { data: trip, error } = await supabase
    .from("trips")
    .select("id, title, is_public, share_slug")
    .eq("id", tripId)
    .single<Pick<TripRow, "id" | "title" | "is_public" | "share_slug">>();

  if (error || !trip) notFound();

  return (
    <div className="max-w-xl mx-auto px-4 py-8 space-y-8">
      {/* Back */}
      <Link
        href={`/trips/${tripId}`}
        className="inline-flex items-center gap-2 text-sm text-muted hover:text-foreground transition-colors"
      >
        <ArrowLeft size={16} strokeWidth={2} aria-hidden="true" />
        Back to trip
      </Link>

      <header>
        <h1 className="text-2xl font-heading font-bold text-foreground">
          Settings — {trip.title}
        </h1>
      </header>

      {/* Sharing section */}
      <section
        className="rounded-2xl border border-border bg-surface p-6 space-y-4"
        aria-labelledby="sharing-heading"
      >
        <h2
          id="sharing-heading"
          className="text-base font-semibold text-foreground"
        >
          Sharing
        </h2>
        <p className="text-sm text-muted">
          Publish your itinerary to get a read-only public link you can share
          with anyone — no sign-in required to view.
        </p>

        <PublishToggle
          tripId={trip.id}
          initialIsPublic={trip.is_public}
          initialShareSlug={trip.share_slug}
        />
      </section>
    </div>
  );
}
