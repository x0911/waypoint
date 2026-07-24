"use client";

/**
 * RouteMap — Phase 7
 *
 * MapLibre GL JS map panel that:
 * 1. Renders a full-height map using the MapTiler style
 * 2. Places a numbered pin marker for each activity that has lat/lng
 * 3. Draws a GeoJSON LineString route connecting all pins in day+order order
 * 4. Animates the route stroke-dashoffset from 0→1 using GSAP (gated on reducedMotion)
 * 5. Re-animates whenever the `activities` prop changes (new activity added/reordered)
 * 6. Fits the map bounds to all markers with padding on mount and on change
 *
 * Props:
 *   activities — flat list of all activities across all days (with lat/lng)
 *
 * Reduced motion: route is drawn instantly, no animation.
 *
 * This is a 'use client' component. It is dynamically imported with ssr:false
 * in RouteMapWrapper to avoid SSR issues with the MapLibre GL JS browser APIs.
 */
import { useEffect, useRef } from "react";
import * as maplibregl from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import gsap from "gsap";
import type { FeatureCollection, LineString } from "geojson";
import { useReducedMotion } from "@/hooks/useReducedMotion";

// ─── Types ───────────────────────────────────────────────────────
interface MappableActivity {
  id: string;
  title: string;
  lat: number;
  lng: number;
  order_index: number;
  day_index: number; // for sorting order: day first, then order_index
}

interface RouteMapProps {
  activities: MappableActivity[];
  /** Map height — defaults to "100%" */
  height?: string;
}

// ─── Constants ───────────────────────────────────────────────────
const MAPTILER_KEY = process.env.NEXT_PUBLIC_MAPTILER_KEY ?? "placeholder";
const MAP_STYLE = `https://api.maptiler.com/maps/dataviz-dark/style.json?key=${MAPTILER_KEY}`;
const ROUTE_SOURCE_ID = "waypoint-route";
const ROUTE_LAYER_ID = "waypoint-route-line";
const ROUTE_ANIM_LAYER_ID = "waypoint-route-anim";
const FALLBACK_CENTER: [number, number] = [0, 20];
const FALLBACK_ZOOM = 1.5;

// ─── Component ───────────────────────────────────────────────────
export function RouteMap({ activities, height = "100%" }: RouteMapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const markersRef = useRef<maplibregl.Marker[]>([]);
  const reducedMotion = useReducedMotion();

  // Sorted activities that have coordinates
  const coords = activities
    .filter((a) => a.lat != null && a.lng != null)
    .sort((a, b) => a.day_index - b.day_index || a.order_index - b.order_index);

  // ── Mount / unmount map ──────────────────────────────────────
  useEffect(() => {
    if (!containerRef.current) return;

    const map = new maplibregl.Map({
      container: containerRef.current,
      style: MAP_STYLE,
      center: FALLBACK_CENTER,
      zoom: FALLBACK_ZOOM,
      attributionControl: false,
    });

    // Minimal attribution in bottom-right
    map.addControl(new maplibregl.AttributionControl({ compact: true }), "bottom-right");
    map.addControl(new maplibregl.NavigationControl({ showCompass: false }), "top-right");

    mapRef.current = map;

    map.on("load", () => {
      // Add route source (empty initially, updated below)
      map.addSource(ROUTE_SOURCE_ID, {
        type: "geojson",
        data: emptyLineString(),
      });

      // Subtle glow layer (wider, low opacity)
      map.addLayer({
        id: ROUTE_LAYER_ID,
        type: "line",
        source: ROUTE_SOURCE_ID,
        layout: { "line-join": "round", "line-cap": "round" },
        paint: {
          "line-color": "hsl(262, 83%, 70%)",
          "line-width": 6,
          "line-opacity": 0.25,
          "line-blur": 4,
        },
      });

      // Main animated route layer
      map.addLayer({
        id: ROUTE_ANIM_LAYER_ID,
        type: "line",
        source: ROUTE_SOURCE_ID,
        layout: { "line-join": "round", "line-cap": "round" },
        paint: {
          "line-color": "hsl(262, 83%, 70%)",
          "line-width": 3,
          "line-dasharray": [0, 1], // drives animation
        },
      });

      updateMapContent(map, coords, reducedMotion);
    });

    return () => {
      markersRef.current.forEach((m) => m.remove());
      markersRef.current = [];
      map.remove();
      mapRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // mount only

  // ── Update markers + route when coords change ─────────────────
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !map.isStyleLoaded()) return;
    updateMapContent(map, coords, reducedMotion);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [JSON.stringify(coords)]); // deep compare via serialization

  return (
    <div
      ref={containerRef}
      style={{ width: "100%", height }}
      aria-label="Trip route map"
      role="img"
    />
  );
}

// ─── Helpers ─────────────────────────────────────────────────────
function emptyLineString(): FeatureCollection<LineString> {
  return {
    type: "FeatureCollection",
    features: [
      {
        type: "Feature",
        geometry: { type: "LineString", coordinates: [] },
        properties: {},
      },
    ],
  };
}

function updateMapContent(
  map: maplibregl.Map,
  coords: MappableActivity[],
  reducedMotion: boolean
) {
  // Remove old markers
  // (stored in module-level ref; closure over the outer component ref won't work here)
  document.querySelectorAll(".waypoint-map-marker").forEach((el) => el.remove());

  if (coords.length === 0) {
    const source = map.getSource(ROUTE_SOURCE_ID) as maplibregl.GeoJSONSource | undefined;
    source?.setData(emptyLineString());
    return;
  }

  // ── Add numbered markers ──
  const bounds = new maplibregl.LngLatBounds();

  coords.forEach((act, idx) => {
    const el = document.createElement("div");
    el.className = "waypoint-map-marker";
    el.style.cssText = `
      width: 28px;
      height: 28px;
      border-radius: 50%;
      background: hsl(262, 83%, 60%);
      border: 2px solid hsl(262, 83%, 80%);
      color: white;
      font-size: 11px;
      font-weight: 700;
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      box-shadow: 0 2px 8px rgba(0,0,0,0.4);
      transition: transform 0.15s ease;
      font-family: system-ui, sans-serif;
    `;
    el.textContent = String(idx + 1);
    el.title = act.title;
    el.addEventListener("mouseenter", () => { el.style.transform = "scale(1.25)"; });
    el.addEventListener("mouseleave", () => { el.style.transform = "scale(1)"; });

    new maplibregl.Marker({ element: el })
      .setLngLat([act.lng, act.lat])
      .setPopup(
        new maplibregl.Popup({ offset: 20, closeButton: false }).setHTML(
          `<div style="font-size:13px;font-weight:600;color:inherit">${act.title}</div>`
        )
      )
      .addTo(map);

    bounds.extend([act.lng, act.lat]);
  });

  // Fit bounds
  if (coords.length > 0) {
    map.fitBounds(bounds, {
      padding: { top: 60, bottom: 60, left: 40, right: 40 },
      maxZoom: 12,
      duration: reducedMotion ? 0 : 800,
    });
  }

  // ── Update route GeoJSON ──
  const lineCoords = coords.map((a) => [a.lng, a.lat]);
  const source = map.getSource(ROUTE_SOURCE_ID) as maplibregl.GeoJSONSource | undefined;
  source?.setData({
    type: "FeatureCollection",
    features: [
      {
        type: "Feature",
        geometry: { type: "LineString", coordinates: lineCoords },
        properties: {},
      },
    ],
  });

  // ── Animate route with GSAP ──
  if (reducedMotion) {
    // Instantly show full route
    map.setPaintProperty(ROUTE_ANIM_LAYER_ID, "line-dasharray", [1, 0]);
    return;
  }

  // Animate dasharray from [0, totalLength] to [totalLength, 0]
  // We approximate via a 0→1 progress value driving the dasharray
  const progress = { value: 0 };
  gsap.fromTo(
    progress,
    { value: 0 },
    {
      value: 1,
      duration: 1.6,
      ease: "power2.inOut",
      onUpdate() {
        const p = progress.value;
        // dasharray trick: [drawn, gap] — as p goes 0→1, drawn portion grows
        map.setPaintProperty(ROUTE_ANIM_LAYER_ID, "line-dasharray", [p * 200, (1 - p) * 200]);
      },
    }
  );
}
