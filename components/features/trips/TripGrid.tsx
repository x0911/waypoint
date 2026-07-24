"use client";

/**
 * TripGrid — renders the trip card grid or empty state.
 * Client component so hover/delete interactions can be added later.
 */
import {
  Calendar,
  Globe,
  Lock,
  Map,
  Plus,
} from "lucide-react";
import Link from "next/link";
import type { TripRow } from "@/app/(app)/trips/page";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { cn } from "@/lib/utils";

// ─── Empty state ──────────────────────────────────────────────────
function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-surface py-24 text-center">
      <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-primary/10">
        <Map size={28} strokeWidth={2} className="text-primary" aria-hidden="true" />
      </div>
      <h2 className="font-heading text-xl font-semibold text-foreground mb-2">
        No trips yet
      </h2>
      <p className="text-muted max-w-xs mb-6">
        Create your first trip and invite your group to start planning together.
      </p>
      <Link href="/trips/new" tabIndex={-1}>
        <Button
          variant="primary"
          size="md"
          leftIcon={<Plus size={16} strokeWidth={2} />}
          id="empty-state-new-trip-btn"
        >
          Create your first trip
        </Button>
      </Link>
    </div>
  );
}

// ─── Trip card ───────────────────────────────────────────────────
function TripCard({ trip }: { trip: TripRow }) {
  const dateRange = formatDateRange(trip.start_date, trip.end_date);
  const coverBg = trip.cover_image_url
    ? `url(${trip.cover_image_url})`
    : undefined;

  return (
    <Link
      href={`/trips/${trip.id}`}
      className={cn(
        "group relative flex flex-col rounded-2xl border border-border bg-card overflow-hidden",
        "transition-all duration-standard hover:shadow-lg hover:-translate-y-0.5",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      )}
      id={`trip-card-${trip.id}`}
    >
      {/* Cover image / gradient placeholder */}
      <div
        className="relative h-36 bg-gradient-to-br from-primary/20 to-accent/20 flex items-end p-4"
        style={
          coverBg
            ? { backgroundImage: coverBg, backgroundSize: "cover", backgroundPosition: "center" }
            : undefined
        }
        aria-hidden="true"
      >
        {/* Visibility badge */}
        <div className="absolute top-3 right-3">
          {trip.is_public ? (
            <Badge variant="success" className="gap-1">
              <Globe size={10} strokeWidth={2} aria-hidden="true" />
              Public
            </Badge>
          ) : (
            <Badge variant="default" className="gap-1">
              <Lock size={10} strokeWidth={2} aria-hidden="true" />
              Private
            </Badge>
          )}
        </div>
      </div>

      {/* Card body */}
      <div className="flex flex-col gap-2 p-5 flex-1">
        <h2 className="font-heading text-lg font-semibold text-foreground line-clamp-1 group-hover:text-primary transition-colors duration-micro">
          {trip.title}
        </h2>

        {trip.description && (
          <p className="text-sm text-muted line-clamp-2">{trip.description}</p>
        )}

        <div className="flex items-center gap-1.5 mt-auto pt-3 text-xs text-muted border-t border-border">
          <Calendar size={12} strokeWidth={2} aria-hidden="true" />
          {dateRange ?? "Dates TBD"}
          <span className="ml-auto font-medium text-foreground/60">
            {trip.budget_currency}
          </span>
        </div>
      </div>
    </Link>
  );
}

// ─── Grid ─────────────────────────────────────────────────────────
export function TripGrid({ trips }: { trips: TripRow[] }) {
  if (trips.length === 0) {
    return <EmptyState />;
  }

  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {trips.map((trip) => (
        <TripCard key={trip.id} trip={trip} />
      ))}
    </div>
  );
}

// ─── Helpers ──────────────────────────────────────────────────────
function formatDateRange(start: string | null, end: string | null): string | null {
  if (!start && !end) return null;

  const fmt = (d: string) =>
    new Date(d + "T00:00:00").toLocaleDateString(undefined, {
      month: "short",
      day: "numeric",
      year: "numeric",
    });

  if (start && end) return `${fmt(start)} – ${fmt(end)}`;
  if (start) return `From ${fmt(start)}`;
  if (end) return `Until ${fmt(end)}`;
  return null;
}
