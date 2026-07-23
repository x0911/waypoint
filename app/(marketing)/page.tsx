/**
 * Landing page — Phase 2
 *
 * Server Component. Client islands:
 *  - <Hero3D />      — dynamically imports Three.js scene (ssr:false)
 *  - <ScrollRoute /> — GSAP ScrollTrigger scroll animation
 *
 * NOTE: Lucide icon components must be rendered as JSX here (not passed as
 * function references) because Next.js 15 cannot serialize functions across
 * the Server → Client Component boundary.
 *  - <ThemeToggle /> — next-themes toggle button
 *
 * Sections:
 *  1. Hero: headline, subhead, CTAs, 3D globe background
 *  2. ScrollRoute feature walkthrough (5 features)
 *  3. "How it works" 3-step strip
 *  4. Stats strip (early access numbers)
 *  5. Final CTA + footer
 */

import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  MapPin,
  ExternalLink,
  PlusCircle,
  GripVertical,
  Share2,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { ThemeToggle } from '@/components/theme/ThemeToggle';
import { Hero3D } from '@/components/features/landing/Hero3D';
import { ScrollRoute } from '@/components/features/landing/ScrollRoute';
import { FeatureCard } from '@/components/features/landing/FeatureCard';

// ─── Page metadata ───────────────────────────────────────────────

export const metadata: Metadata = {
  title: 'Waypoint — Collaborative Trip Planner',
  description:
    'Plan trips together on a visual, drag-and-drop day-by-day timeline. Co-edit itineraries in real time with animated map routes, shared budgets, and one-click public sharing.',
  openGraph: {
    title: 'Waypoint — Collaborative Trip Planner',
    description:
      'A visual day-by-day timeline your whole group can edit in real time — animated maps, live budget rollups, and public share links.',
    type: 'website',
  },
};

// ─── How it works data ────────────────────────────────────────────
// Icons are rendered as JSX here (not passed as function references)
// to comply with Next.js 15's Server→Client serialization rules.

const HOW_IT_WORKS: Array<{
  step: 1 | 2 | 3;
  icon: ReactNode;
  title: string;
  description: string;
}> = [
  {
    step: 1,
    icon: <PlusCircle size={18} strokeWidth={2} aria-hidden="true" />,
    title: 'Create your trip',
    description:
      'Name your trip, set the dates, and invite collaborators. Done in under 30 seconds — no credit card needed.',
  },
  {
    step: 2,
    icon: <GripVertical size={18} strokeWidth={2} aria-hidden="true" />,
    title: 'Build the itinerary',
    description:
      'Drag activities onto a day-by-day timeline. The map updates live as you add stops and your collaborators see every change instantly.',
  },
  {
    step: 3,
    icon: <Share2 size={18} strokeWidth={2} aria-hidden="true" />,
    title: 'Share or publish',
    description:
      'Generate a read-only public link anyone can view — no account needed. Perfect for friends, family, or tour guides.',
  },
];

// ─── Stats data ───────────────────────────────────────────────────

const STATS = [
  { value: '1,200+', label: 'Trips planned',        note: 'early access' },
  { value: '4,800+', label: 'Collaborators',         note: '' },
  { value: '38',     label: 'Countries explored',    note: '' },
  { value: '< 10s',  label: 'Time to try the demo',  note: '' },
] as const;

// ─── Page ─────────────────────────────────────────────────────────

export default function LandingPage() {
  return (
    <main className="min-h-screen bg-background text-foreground">

      {/* ════════════════════════════════════════════
          §1  HERO SECTION
          ════════════════════════════════════════════ */}
      <section
        className="relative min-h-screen flex flex-col"
        aria-label="Hero"
      >
        {/* 3D globe background — absolutely fills the hero */}
        <div className="absolute inset-0 overflow-hidden" aria-hidden="true">
          <Hero3D className="w-full h-full" />
          {/* Gradient overlay so the text reads well over the globe */}
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(to bottom, hsl(var(--background) / 0.7) 0%, hsl(var(--background) / 0.4) 50%, hsl(var(--background) / 0.8) 100%)',
            }}
          />
        </div>

        {/* ── Nav bar ── */}
        <header className="relative z-10 container-page flex items-center justify-between py-5">
          <div className="flex items-center gap-2" aria-label="Waypoint logo">
            <MapPin
              size={26}
              strokeWidth={2}
              className="text-accent"
              aria-hidden="true"
            />
            <span className="font-heading text-xl font-bold text-foreground">
              Waypoint
            </span>
          </div>
          <div className="flex items-center gap-3">
            <Link
              href="/login"
              className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors duration-standard hidden sm:block"
            >
              Sign in
            </Link>
            <ThemeToggle />
          </div>
        </header>

        {/* ── Hero content ── */}
        <div className="relative z-10 flex flex-1 items-center justify-center px-4">
          <div className="max-w-3xl text-center">
            {/* Eyebrow badge */}
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-4 py-1.5 text-xs font-medium text-primary">
              <span className="inline-block h-1.5 w-1.5 rounded-full bg-primary" aria-hidden="true" />
              Now in early access — free to try
            </div>

            {/* Headline */}
            <h1 className="font-heading text-4xl sm:text-5xl lg:text-[3.5rem] font-bold text-foreground leading-tight mb-6">
              Plan trips together,{' '}
              <span className="text-gradient">not in spreadsheets.</span>
            </h1>

            {/* Subhead */}
            <p className="text-lg sm:text-xl text-muted-foreground leading-relaxed mb-10 max-w-2xl mx-auto">
              A visual day-by-day timeline your whole group can edit in real time —
              with animated map routes, shared budgets, and one-click public sharing.
            </p>

            {/* CTAs */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-6">
              <Button
                variant="primary"
                size="lg"
                rightIcon={<ArrowRight size={18} strokeWidth={2} />}
                aria-label="Try the demo — no signup required"
              >
                Try the Demo
              </Button>
              <Link href="/signup" tabIndex={-1}>
                <Button variant="outline" size="lg">
                  Sign Up Free
                </Button>
              </Link>
            </div>

            {/* Trust line */}
            <p className="text-sm text-muted-foreground">
              No credit card required&nbsp;&middot;&nbsp;Free during early access
            </p>
          </div>
        </div>

        {/* Scroll indicator */}
        <div className="relative z-10 flex justify-center pb-8 opacity-60" aria-hidden="true">
          <div className="flex flex-col items-center gap-1">
            <span className="text-xs text-muted-foreground">Scroll to explore</span>
            <svg
              width="20"
              height="30"
              viewBox="0 0 20 30"
              fill="none"
              className="text-muted-foreground"
            >
              <rect x="1" y="1" width="18" height="28" rx="9" stroke="currentColor" strokeWidth="1.5" />
              <rect x="9" y="6" width="2" height="8" rx="1" fill="currentColor">
                <animate
                  attributeName="y"
                  values="6;14;6"
                  dur="1.6s"
                  repeatCount="indefinite"
                />
                <animate
                  attributeName="opacity"
                  values="1;0;1"
                  dur="1.6s"
                  repeatCount="indefinite"
                />
              </rect>
            </svg>
          </div>
        </div>
      </section>

      {/* ════════════════════════════════════════════
          §2  SCROLL ROUTE — feature walkthrough
          ════════════════════════════════════════════ */}
      <section
        id="features"
        className="bg-background"
        aria-label="Features"
      >
        <div className="container-page pt-20 pb-4 text-center">
          <h2 className="font-heading text-3xl sm:text-4xl font-bold text-foreground mb-4">
            Everything your trip needs,{' '}
            <span className="text-gradient">nothing it doesn&apos;t.</span>
          </h2>
          <p className="text-lg text-muted-foreground max-w-xl mx-auto">
            Built for the way real travel groups actually plan together.
          </p>
        </div>
        <ScrollRoute />
      </section>

      {/* ════════════════════════════════════════════
          §3  HOW IT WORKS — 3-step strip
          ════════════════════════════════════════════ */}
      <section
        id="how-it-works"
        className="bg-surface py-24"
        aria-label="How it works"
      >
        <div className="container-page">
          <div className="text-center mb-14">
            <h2 className="font-heading text-3xl sm:text-4xl font-bold text-foreground mb-4">
              Start planning in minutes
            </h2>
            <p className="text-lg text-muted-foreground max-w-xl mx-auto">
              No complicated setup. Just invite your group and start building your itinerary.
            </p>
          </div>
          <div className="grid gap-6 sm:grid-cols-3">
            {HOW_IT_WORKS.map((card) => (
              <FeatureCard
                key={card.title}
                step={card.step}
                icon={card.icon}
                title={card.title}
                description={card.description}
              />
            ))}
          </div>
        </div>
      </section>

      {/* ════════════════════════════════════════════
          §4  STATS STRIP
          ════════════════════════════════════════════ */}
      <section
        aria-label="Early access statistics"
        className="bg-primary py-16"
      >
        <div className="container-page">
          <dl className="grid grid-cols-2 gap-8 sm:grid-cols-4 text-center">
            {STATS.map(({ value, label, note }) => (
              <div key={label} className="flex flex-col items-center gap-1">
                <dt className="font-heading text-4xl font-bold text-primary-foreground">
                  {value}
                </dt>
                <dd className="text-sm font-medium text-primary-foreground/80">
                  {label}
                  {note && (
                    <span className="ml-1 text-xs text-primary-foreground/60">
                      ({note})
                    </span>
                  )}
                </dd>
              </div>
            ))}
          </dl>
          <p className="mt-8 text-center text-xs text-primary-foreground/50">
            Numbers reflect early access usage and are updated periodically.
          </p>
        </div>
      </section>

      {/* ════════════════════════════════════════════
          §5  FINAL CTA + FOOTER
          ════════════════════════════════════════════ */}

      {/* Final CTA */}
      <section
        id="get-started"
        className="bg-background py-28 text-center"
        aria-label="Get started"
      >
        <div className="container-page max-w-2xl">
          <h2 className="font-heading text-3xl sm:text-4xl font-bold text-foreground mb-4">
            Ready to plan your next adventure?
          </h2>
          <p className="text-lg text-muted-foreground mb-10">
            Join early access — free while we build.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link href="/signup" tabIndex={-1}>
              <Button
                variant="primary"
                size="lg"
                rightIcon={<ArrowRight size={18} strokeWidth={2} />}
              >
                Get Started Free
              </Button>
            </Link>
            <Button variant="outline" size="lg">
              Try Demo First
            </Button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer
        className="border-t border-border bg-background py-8"
        aria-label="Footer"
      >
        <div className="container-page flex flex-col sm:flex-row items-center justify-between gap-4">
          {/* Logo */}
          <div className="flex items-center gap-2" aria-label="Waypoint">
            <MapPin size={20} strokeWidth={2} className="text-accent" aria-hidden="true" />
            <span className="font-heading font-bold text-foreground">Waypoint</span>
          </div>

          {/* Copyright */}
          <p className="text-xs text-muted-foreground text-center">
            &copy; 2025 Waypoint. Built as a portfolio project.
          </p>

          {/* Links + toggle */}
          <div className="flex items-center gap-4">
            <a
              href="https://github.com"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors duration-standard"
              aria-label="GitHub (opens in new tab)"
            >
              GitHub
              <ExternalLink size={12} strokeWidth={2} aria-hidden="true" />
            </a>
            <a
              href="/privacy"
              className="text-xs text-muted-foreground hover:text-foreground transition-colors duration-standard"
            >
              Privacy
            </a>
            <ThemeToggle iconSize={16} />
          </div>
        </div>
      </footer>
    </main>
  );
}
