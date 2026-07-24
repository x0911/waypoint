/**
 * Public Itinerary Share Page — /t/[shareSlug]
 *
 * Phase 10: Server-rendered, read-only view of a public trip.
 * - No authentication required
 * - Full OpenGraph + Twitter meta for social sharing
 * - Shows trip title, description, dates, and the full day-by-day itinerary
 * - "Plan your own trip" CTA linking to the landing page
 */
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import {
  MapPin,
  Calendar,
  Clock,
  DollarSign,
  Globe,
} from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { CATEGORY_CONFIG } from "@/components/features/timeline/categoryConfig";
import { formatCurrency } from "@/components/features/budget/budgetUtils";
import { Badge } from "@/components/ui/Badge";
import type { Database } from "@/lib/supabase/types";

type TripRow = Database["public"]["Tables"]["trips"]["Row"];
type DayRow = Database["public"]["Tables"]["days"]["Row"];
type ActivityRow = Database["public"]["Tables"]["activities"]["Row"];

interface Props {
  params: Promise<{ shareSlug: string }>;
}

// ─── Metadata (OpenGraph + Twitter) ──────────────────────────────
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { shareSlug } = await params;
  try {
    const supabase = await createClient();
    const { data: trip } = await supabase
      .from("trips")
      .select("title, description, is_public")
      .eq("share_slug", shareSlug)
      .single<Pick<TripRow, "title" | "description" | "is_public">>();

    if (!trip?.is_public) return { title: "Trip | Waypoint" };

    const description =
      trip.description ??
      `Explore ${trip.title} — a curated itinerary on Waypoint.`;

    return {
      title: `${trip.title} | Waypoint`,
      description,
      openGraph: {
        title: `${trip.title} | Waypoint`,
        description,
        type: "website",
        siteName: "Waypoint",
      },
      twitter: {
        card: "summary",
        title: `${trip.title} | Waypoint`,
        description,
      },
    };
  } catch {
    return { title: "Trip | Waypoint" };
  }
}

// ─── Page ─────────────────────────────────────────────────────────
export default async function PublicTripPage({ params }: Props) {
  const { shareSlug } = await params;

  const supabase = await createClient();

  // Fetch trip — must be public
  const { data: trip, error } = await supabase
    .from("trips")
    .select("*")
    .eq("share_slug", shareSlug)
    .eq("is_public", true)
    .single<TripRow>();

  if (error || !trip) notFound();

  // Fetch days + activities
  const { data: rawDays } = await supabase
    .from("days")
    .select("*")
    .eq("trip_id", trip.id)
    .order("day_index")
    .returns<DayRow[]>();
  const days: DayRow[] = rawDays ?? [];

  const { data: rawActivities } = await supabase
    .from("activities")
    .select("*")
    .eq("trip_id", trip.id)
    .order("order_index")
    .returns<ActivityRow[]>();
  const activities: ActivityRow[] = rawActivities ?? [];

  // Group activities by day
  const byDay = new Map<string, ActivityRow[]>();
  for (const a of activities) {
    const arr = byDay.get(a.day_id) ?? [];
    arr.push(a);
    byDay.set(a.day_id, arr);
  }

  // Format dates
  const fmt = (d: string | null) =>
    d
      ? new Date(d + "T00:00:00").toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
          year: "numeric",
        })
      : null;

  const startLabel = fmt(trip.start_date);
  const endLabel = fmt(trip.end_date);

  return (
    <div className="min-h-screen bg-background">
      {/* ── Top bar ─────────────────────────────────────────────── */}
      <header className="border-b border-border bg-surface/80 backdrop-blur sticky top-0 z-30">
        <div className="max-w-3xl mx-auto px-4 py-3 flex items-center justify-between gap-4">
          <Link
            href="/"
            className="font-heading font-bold text-lg text-foreground hover:text-primary transition-colors"
          >
            Waypoint
          </Link>
          <Link
            href="/login"
            className="text-sm font-medium bg-primary text-primary-foreground px-4 py-2 rounded-lg hover:opacity-90 transition-opacity"
          >
            Plan your own trip →
          </Link>
        </div>
      </header>

      {/* ── Hero ────────────────────────────────────────────────── */}
      <div className="max-w-3xl mx-auto px-4 py-10 space-y-8">
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <Badge variant="success">
              <Globe size={11} className="mr-1" aria-hidden="true" />
              Public itinerary
            </Badge>
          </div>

          <h1 className="font-heading text-4xl font-bold text-foreground">
            {trip.title}
          </h1>

          {trip.description && (
            <p className="text-muted text-lg leading-relaxed">
              {trip.description}
            </p>
          )}

          <div className="flex flex-wrap items-center gap-4 text-sm text-muted pt-1">
            {startLabel && endLabel && (
              <span className="flex items-center gap-1.5">
                <Calendar size={14} strokeWidth={2} aria-hidden="true" />
                {startLabel} — {endLabel}
              </span>
            )}
            <span className="flex items-center gap-1.5">
              <MapPin size={14} strokeWidth={2} aria-hidden="true" />
              {days.length} day{days.length !== 1 ? "s" : ""}
            </span>
            <span className="flex items-center gap-1.5">
              <DollarSign size={14} strokeWidth={2} aria-hidden="true" />
              {trip.budget_currency}
            </span>
          </div>
        </div>

        {/* ── Itinerary ──────────────────────────────────────────── */}
        <section aria-labelledby="itinerary-heading">
          <h2
            id="itinerary-heading"
            className="text-xl font-heading font-semibold text-foreground mb-6"
          >
            Itinerary
          </h2>

          {days.length === 0 ? (
            <p className="text-muted text-sm">No days in this itinerary yet.</p>
          ) : (
            <ol className="space-y-8" aria-label="Day-by-day itinerary">
              {days.map((day) => {
                const dayActivities = byDay.get(day.id) ?? [];
                const dateLabel = fmt(day.date);

                return (
                  <li key={day.id}>
                    {/* Day header */}
                    <div className="flex items-baseline gap-3 mb-3">
                      <span className="text-lg font-heading font-bold text-foreground">
                        Day {day.day_index + 1}
                      </span>
                      {dateLabel && (
                        <span className="text-sm text-muted">{dateLabel}</span>
                      )}
                    </div>

                    {day.notes && (
                      <p className="text-sm text-muted italic mb-3 pl-1">
                        {day.notes}
                      </p>
                    )}

                    {dayActivities.length === 0 ? (
                      <p className="text-sm text-muted pl-1">
                        No activities for this day.
                      </p>
                    ) : (
                      <ul className="space-y-2" aria-label={`Activities for day ${day.day_index + 1}`}>
                        {dayActivities.map((activity) => {
                          const cfg =
                            CATEGORY_CONFIG[activity.category ?? "other"] ??
                            CATEGORY_CONFIG.other;
                          const Icon = cfg.Icon;

                          return (
                            <li
                              key={activity.id}
                              className="flex items-start gap-3 rounded-xl border border-border bg-surface p-4"
                            >
                              {/* Category icon */}
                              <span
                                className={`flex-shrink-0 w-8 h-8 rounded-lg ${cfg.bgClass} flex items-center justify-center`}
                                aria-hidden="true"
                              >
                                <Icon
                                  size={15}
                                  strokeWidth={2}
                                  className={cfg.textClass}
                                />
                              </span>

                              <div className="flex-1 min-w-0">
                                <p className="font-medium text-foreground text-sm">
                                  {activity.title}
                                </p>

                                <div className="flex flex-wrap gap-3 mt-1 text-xs text-muted">
                                  {activity.location_name && (
                                    <span className="flex items-center gap-1">
                                      <MapPin size={11} aria-hidden="true" />
                                      {activity.location_name}
                                    </span>
                                  )}
                                  {activity.start_time && (
                                    <span className="flex items-center gap-1">
                                      <Clock size={11} aria-hidden="true" />
                                      {activity.start_time}
                                      {activity.end_time &&
                                        ` – ${activity.end_time}`}
                                    </span>
                                  )}
                                  {activity.cost_amount != null &&
                                    activity.cost_amount > 0 && (
                                      <span className="flex items-center gap-1">
                                        <DollarSign size={11} aria-hidden="true" />
                                        {formatCurrency(
                                          activity.cost_amount,
                                          activity.cost_currency ??
                                            trip.budget_currency
                                        )}
                                      </span>
                                    )}
                                </div>

                                {activity.description && (
                                  <p className="text-xs text-muted mt-1 line-clamp-2">
                                    {activity.description}
                                  </p>
                                )}
                              </div>
                            </li>
                          );
                        })}
                      </ul>
                    )}
                  </li>
                );
              })}
            </ol>
          )}
        </section>

        {/* ── Footer CTA ─────────────────────────────────────────── */}
        <div className="border-t border-border pt-8 pb-4 text-center">
          <p className="text-muted text-sm mb-4">
            Want to create your own itinerary like this?
          </p>
          <Link
            href="/login"
            className="inline-flex items-center gap-2 bg-primary text-primary-foreground font-medium px-6 py-3 rounded-xl hover:opacity-90 transition-opacity"
          >
            Plan your trip on Waypoint →
          </Link>
        </div>
      </div>
    </div>
  );
}
