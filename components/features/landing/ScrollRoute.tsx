'use client';

/**
 * ScrollRoute — a scroll-reactive SVG path threading through 5 feature sections.
 *
 * Implementation:
 * - A winding vertical SVG path with stroke-dashoffset driven by GSAP ScrollTrigger (scrub)
 * - Each feature 'pin' pops in (scale + opacity, power2.out) as the line reaches it
 * - Alternating left/right layout per section for visual rhythm
 * - prefers-reduced-motion: path fully drawn, all pins visible from the start
 * - All GSAP ScrollTrigger instances cleaned up on unmount
 */

import { useEffect, useRef } from 'react';
import {
  GripVertical,
  Map,
  Users,
  DollarSign,
  Share2,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useReducedMotion } from '@/hooks/useReducedMotion';

// ─── Feature data ───────────────────────────────────────────────

interface Feature {
  icon: LucideIcon;
  title: string;
  description: string;
}

const FEATURES: Feature[] = [
  {
    icon: GripVertical,
    title: 'Drag-and-drop timeline',
    description:
      'Reorder activities across days with smooth animations. Keyboard-accessible for everyone — no mouse required.',
  },
  {
    icon: Map,
    title: 'Animated map routes',
    description:
      'Watch your route draw itself on an interactive map as you add stops. Switch between satellite and street views.',
  },
  {
    icon: Users,
    title: 'Real-time collaboration',
    description:
      'See who else is editing. Changes appear instantly for all collaborators — no refresh, no merge conflicts.',
  },
  {
    icon: DollarSign,
    title: 'Budget rollup',
    description:
      'Enter costs per activity and see per-day and total budget totals update in real time. Multi-currency aware.',
  },
  {
    icon: Share2,
    title: 'Public share links',
    description:
      'Publish a read-only itinerary anyone can view — no account needed. Perfect for sharing with family or tour guides.',
  },
];

// SVG path that winds down the page through 5 stops.
// Viewbox: 200 wide, 1000 tall (5 × 200-unit sections).
const SVG_WIDTH = 200;
const SVG_HEIGHT = 1000;
// Y positions of pin centers (one per feature, evenly spaced)
const PIN_Y = FEATURES.map((_, i) => 100 + i * 200);

// The winding path: starts at top-center, weaves left/right through each pin.
// Left pins at x=60, right pins at x=140, center connector segments.
function buildPath(): string {
  const cx = SVG_WIDTH / 2; // 100
  const segments: string[] = [`M ${cx} 0`];
  PIN_Y.forEach((y, i) => {
    const x = i % 2 === 0 ? 60 : 140; // alternate left/right
    const controlY = y - 80;
    segments.push(`C ${cx} ${controlY}, ${x} ${controlY}, ${x} ${y}`);
    if (i < PIN_Y.length - 1) {
      const nextX = (i + 1) % 2 === 0 ? 60 : 140;
      const midY = y + 100;
      segments.push(`C ${x} ${midY}, ${nextX} ${midY}, ${cx} ${PIN_Y[i + 1] - 100}`);
    }
  });
  segments.push(`L ${cx} ${SVG_HEIGHT}`);
  return segments.join(' ');
}

const PATH_D = buildPath();

// ─── Component ──────────────────────────────────────────────────

export function ScrollRoute() {
  const reducedMotion = useReducedMotion();
  const containerRef = useRef<HTMLDivElement>(null);
  const pathRef = useRef<SVGPathElement>(null);
  // One ref per pin dot
  const pinRefs = useRef<(SVGCircleElement | null)[]>([]);
  // One ref per feature card content (for pop-in)
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    if (reducedMotion) return; // reduced-motion: everything already visible

    let triggers: { kill: () => void }[] = [];

    // Dynamic import to avoid SSR issues with GSAP
    async function initScrollTrigger() {
      const gsapMod = await import('gsap');
      const { ScrollTrigger } = await import('gsap/ScrollTrigger');
      const gsap = gsapMod.default;
      gsap.registerPlugin(ScrollTrigger);

      const path = pathRef.current;
      const container = containerRef.current;
      if (!path || !container) return;

      // Measure total path length for the dash animation
      const totalLength = path.getTotalLength();
      path.style.strokeDasharray = `${totalLength}`;
      path.style.strokeDashoffset = `${totalLength}`;

      // Scrub stroke-dashoffset with scroll
      const dashTrigger = ScrollTrigger.create({
        trigger: container,
        start: 'top 75%',
        end: 'bottom 25%',
        scrub: 1,
        onUpdate: (self) => {
          const remaining = totalLength * (1 - self.progress);
          path.style.strokeDashoffset = `${remaining}`;

          // Trigger each pin pop-in when the line reaches it
          FEATURES.forEach((_, i) => {
            // The line reaches pin i when progress crosses the fraction for that pin
            const pinFraction = (i + 0.5) / FEATURES.length;
            if (self.progress >= pinFraction) {
              const pinEl = pinRefs.current[i];
              const cardEl = cardRefs.current[i];
              if (pinEl && pinEl.style.opacity === '0') {
                gsap.to(pinEl, {
                  opacity: 1,
                  scale: 1,
                  duration: 0.3,
                  ease: 'power2.out',
                });
              }
              if (cardEl && cardEl.style.opacity === '0') {
                gsap.to(cardEl, {
                  opacity: 1,
                  y: 0,
                  duration: 0.4,
                  ease: 'power2.out',
                });
              }
            }
          });
        },
      });

      triggers = [dashTrigger];
    }

    initScrollTrigger();

    return () => {
      triggers.forEach((t) => t.kill());
    };
  }, [reducedMotion]);

  // Pin X positions mirror the path: even-index pins are on the left (x=60),
  // odd on the right (x=140), in SVG coordinates.
  const pinX = FEATURES.map((_, i) => (i % 2 === 0 ? 60 : 140));

  return (
    <section
      className="relative py-16"
      aria-label="Feature walkthrough"
    >
      <div ref={containerRef} className="container-page relative">
        {/* ── SVG route path ── */}
        <div
          className="absolute left-1/2 -translate-x-1/2 pointer-events-none"
          style={{ top: 0, width: SVG_WIDTH, height: SVG_HEIGHT }}
          aria-hidden="true"
        >
          <svg
            viewBox={`0 0 ${SVG_WIDTH} ${SVG_HEIGHT}`}
            width={SVG_WIDTH}
            height={SVG_HEIGHT}
            overflow="visible"
          >
            {/* Background faint path */}
            <path
              d={PATH_D}
              fill="none"
              stroke="hsl(var(--border))"
              strokeWidth="2"
              strokeLinecap="round"
            />
            {/* Animated foreground path */}
            <path
              ref={pathRef}
              d={PATH_D}
              fill="none"
              stroke="hsl(var(--primary))"
              strokeWidth="2.5"
              strokeLinecap="round"
              style={
                reducedMotion
                  ? {} // fully drawn
                  : { strokeDasharray: 9999, strokeDashoffset: 9999 }
              }
            />
            {/* Pin dots */}
            {FEATURES.map((_, i) => (
              <circle
                key={i}
                ref={(el) => { pinRefs.current[i] = el; }}
                cx={pinX[i]}
                cy={PIN_Y[i]}
                r={8}
                fill="hsl(var(--accent))"
                stroke="hsl(var(--surface))"
                strokeWidth="2.5"
                style={
                  reducedMotion
                    ? {} // visible
                    : { opacity: 0, transform: 'scale(0)', transformOrigin: `${pinX[i]}px ${PIN_Y[i]}px` }
                }
              />
            ))}
          </svg>
        </div>

        {/* ── Feature sections ── */}
        <div
          className="relative"
          style={{ minHeight: SVG_HEIGHT }}
        >
          {FEATURES.map((feature, i) => {
            const isLeft = i % 2 === 0;
            const Icon = feature.icon;
            return (
              <div
                key={feature.title}
                className={cn(
                  'absolute flex items-center gap-6',
                  isLeft
                    ? 'left-0 flex-row'
                    : 'right-0 flex-row-reverse',
                )}
                style={{
                  top: PIN_Y[i] - 60,
                  width: 'calc(50% - 60px)',
                }}
              >
                <div
                  ref={(el) => { cardRefs.current[i] = el; }}
                  className={cn(
                    'rounded-xl border border-border bg-surface p-5 shadow-md',
                    'flex-1',
                  )}
                  style={
                    reducedMotion
                      ? {}
                      : { opacity: 0, transform: 'translateY(12px)' }
                  }
                >
                  <div className="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                    <Icon size={20} strokeWidth={2} className="text-primary" />
                  </div>
                  <h3 className="font-heading text-lg font-semibold text-foreground mb-1">
                    {feature.title}
                  </h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {feature.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
