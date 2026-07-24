"use client";

/**
 * RouteMapWrapper — Phase 7
 *
 * Dynamic import of RouteMap with ssr:false to avoid MapLibre GL JS
 * browser-API errors during server-side rendering.
 *
 * Shows a skeleton placeholder while the map JS chunk loads.
 */
import dynamic from "next/dynamic";
import type { ComponentProps } from "react";
import { MapPin } from "lucide-react";

// Dynamically import the real map (splits MapLibre out of the main bundle)
const RouteMap = dynamic(() => import("./RouteMap").then((m) => m.RouteMap), {
  ssr: false,
  loading: () => <MapSkeleton />,
});

type RouteMapProps = ComponentProps<typeof RouteMap>;

export function RouteMapWrapper(props: RouteMapProps) {
  return <RouteMap {...props} />;
}

// ─── Skeleton ─────────────────────────────────────────────────────
function MapSkeleton() {
  return (
    <div className="flex flex-col items-center justify-center h-full w-full gap-3 text-muted">
      <MapPin size={28} strokeWidth={2} className="text-primary/40 animate-pulse" aria-hidden="true" />
      <p className="text-sm">Loading map…</p>
    </div>
  );
}
