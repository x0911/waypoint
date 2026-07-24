/**
 * Auth layout — Phase 4 redesign
 *
 * Desktop (≥1024px): split layout — left form panel + right visual panel.
 * Mobile: single centered card (existing behavior).
 *
 * The visual panel rotates through a short list of use-case copy lines,
 * crossfading every 4 s. Uses CSS animations (prefers-reduced-motion respected).
 */

'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { MapPin, Users, DollarSign, Share2, Globe } from 'lucide-react';
import { ThemeToggle } from '@/components/theme/ThemeToggle';
import { useReducedMotion } from '@/hooks/useReducedMotion';

// Rotating copy lines for the visual panel
const COPY_LINES = [
  { text: 'Plan Lisbon with 5 friends.', icon: Users },
  { text: 'Split costs automatically.', icon: DollarSign },
  { text: 'See changes as they happen.', icon: Share2 },
  { text: 'Your route, animated.', icon: Globe },
];

function VisualPanel() {
  const reducedMotion = useReducedMotion();
  const [activeIdx, setActiveIdx] = useState(0);

  useEffect(() => {
    if (reducedMotion) return;
    const id = setInterval(() => {
      setActiveIdx((i) => (i + 1) % COPY_LINES.length);
    }, 4000);
    return () => clearInterval(id);
  }, [reducedMotion]);

  return (
    <div
      className="relative hidden lg:flex flex-col items-center justify-center bg-primary overflow-hidden bg-grain"
      style={{ width: '48%', minHeight: '100vh' }}
      aria-hidden="true"
    >
      {/* Layered radial glows */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 70% 60% at 50% 40%, hsl(var(--primary) / 0.6) 0%, transparent 80%), radial-gradient(ellipse 40% 40% at 80% 70%, hsl(var(--accent) / 0.18) 0%, transparent 70%)',
        }}
      />

      {/* Animated globe rings */}
      <div className="relative z-10 mb-10">
        <div
          className="rounded-full border border-primary-foreground/10"
          style={{ width: 220, height: 220 }}
        >
          <div
            className="absolute inset-4 rounded-full border border-primary-foreground/10"
          />
          <div
            className="absolute inset-8 rounded-full border border-primary-foreground/10"
          />
          <div
            className="absolute inset-14 rounded-full bg-primary-foreground/5 flex items-center justify-center"
          >
            <MapPin
              size={40}
              strokeWidth={1.5}
              className="text-accent"
            />
          </div>
          {/* Arc paths drawn as SVG */}
          <svg
            className="absolute inset-0"
            viewBox="0 0 220 220"
            fill="none"
            style={{ width: 220, height: 220 }}
          >
            <ellipse
              cx="110" cy="110" rx="100" ry="45"
              stroke="hsl(var(--primary-foreground) / 0.12)"
              strokeWidth="1"
            />
            <ellipse
              cx="110" cy="110" rx="65" ry="100"
              stroke="hsl(var(--primary-foreground) / 0.12)"
              strokeWidth="1"
            />
          </svg>
        </div>
      </div>

      {/* Crossfading copy */}
      <div className="relative z-10 h-16 flex flex-col items-center justify-center px-10 text-center">
        {COPY_LINES.map((line, i) => {
          const Icon = line.icon;
          return (
            <div
              key={i}
              className="absolute inset-0 flex flex-col items-center justify-center transition-opacity"
              style={{
                opacity: i === activeIdx ? 1 : 0,
                transitionDuration: reducedMotion ? '0ms' : '600ms',
              }}
            >
              <Icon
                size={20}
                strokeWidth={2}
                className="text-accent mb-2"
                aria-hidden="true"
              />
              <p className="font-heading text-xl font-semibold text-primary-foreground">
                {line.text}
              </p>
            </div>
          );
        })}
      </div>

      {/* Dot indicator */}
      <div className="relative z-10 mt-8 flex gap-2">
        {COPY_LINES.map((_, i) => (
          <div
            key={i}
            className="rounded-full transition-all"
            style={{
              width: i === activeIdx ? 20 : 6,
              height: 6,
              background:
                i === activeIdx
                  ? 'hsl(var(--accent))'
                  : 'hsl(var(--primary-foreground) / 0.3)',
              transitionDuration: reducedMotion ? '0ms' : '400ms',
            }}
          />
        ))}
      </div>

      {/* Waypoint wordmark at bottom */}
      <Link
        href="/"
        className="absolute bottom-8 flex items-center gap-2 z-10"
      >
        <MapPin size={20} strokeWidth={2} className="text-accent" />
        <span className="font-heading text-lg font-bold text-primary-foreground">
          Waypoint
        </span>
      </Link>
    </div>
  );
}

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen">
      {/* ── Left: form panel ─────────────────────────────────────── */}
      <div
        className="relative flex flex-1 flex-col items-center justify-center bg-background px-6 py-12 lg:py-0"
      >
        {/* Theme toggle — top right of form panel */}
        <div className="absolute right-4 top-4 z-20">
          <ThemeToggle />
        </div>

        {/* Mobile logo (only shown below lg, where the visual panel is hidden) */}
        <div className="mb-8 flex items-center gap-2 lg:hidden">
          <MapPin size={24} strokeWidth={2} className="text-accent" aria-hidden="true" />
          <span className="font-heading text-xl font-bold text-foreground">Waypoint</span>
        </div>

        {/* Form card */}
        <div
          className="relative z-10 w-full max-w-sm rounded-2xl border border-border bg-card p-8 shadow-xl animate-fade-in-up"
        >
          {children}
        </div>
      </div>

      {/* ── Right: visual panel (hidden on mobile) ───────────────── */}
      <VisualPanel />
    </div>
  );
}
