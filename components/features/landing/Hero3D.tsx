'use client';

/**
 * Hero3D — lazy-loads the Three.js scene via next/dynamic (ssr:false).
 *
 * While the Three.js bundle is fetching, an inline SVG globe placeholder
 * is displayed to prevent Cumulative Layout Shift (CLS). The placeholder
 * has the same dimensions as the canvas so the layout never jumps.
 */

import dynamic from 'next/dynamic';
import { cn } from '@/lib/utils';

// ─── SVG Placeholder ────────────────────────────────────────────
// Shown while Three.js hydrates. A simple wireframe-style globe drawn
// with SVG circles and ellipses using semantic CSS variables.

function GlobePlaceholder() {
  return (
    <div className="absolute inset-0 flex items-center justify-center" aria-hidden="true">
      <svg
        viewBox="0 0 320 320"
        width="320"
        height="320"
        xmlns="http://www.w3.org/2000/svg"
        className="opacity-25"
        style={{ maxWidth: '60vmin', maxHeight: '60vmin' }}
      >
        {/* Outer circle */}
        <circle
          cx="160"
          cy="160"
          r="140"
          fill="none"
          stroke="hsl(var(--primary))"
          strokeWidth="1.5"
        />
        {/* Latitude lines */}
        <ellipse cx="160" cy="160" rx="140" ry="50" fill="none" stroke="hsl(var(--primary))" strokeWidth="1" />
        <ellipse cx="160" cy="160" rx="140" ry="100" fill="none" stroke="hsl(var(--primary))" strokeWidth="1" />
        {/* Longitude lines */}
        <ellipse cx="160" cy="160" rx="50" ry="140" fill="none" stroke="hsl(var(--primary))" strokeWidth="1" />
        <ellipse cx="160" cy="160" rx="100" ry="140" fill="none" stroke="hsl(var(--primary))" strokeWidth="1" />
        {/* Vertical / horizontal center lines */}
        <line x1="160" y1="20" x2="160" y2="300" stroke="hsl(var(--primary))" strokeWidth="1" />
        <line x1="20" y1="160" x2="300" y2="160" stroke="hsl(var(--primary))" strokeWidth="1" />
        {/* Sample pin dots */}
        <circle cx="175" cy="90"  r="5" fill="hsl(var(--accent))" />
        <circle cx="230" cy="145" r="5" fill="hsl(var(--accent))" />
        <circle cx="120" cy="155" r="5" fill="hsl(var(--accent))" />
        <circle cx="170" cy="210" r="5" fill="hsl(var(--accent))" />
        <circle cx="235" cy="195" r="5" fill="hsl(var(--accent))" />
      </svg>
    </div>
  );
}

// ─── Dynamic import — Three.js code-split, never SSR ────────────

const HeroScene = dynamic(() => import('./HeroScene'), {
  ssr: false,
  loading: () => <GlobePlaceholder />,
});

// ─── Component ──────────────────────────────────────────────────

interface Hero3DProps {
  className?: string;
}

export function Hero3D({ className }: Hero3DProps) {
  return (
    <div
      className={cn('relative w-full h-full', className)}
      aria-hidden="true"
    >
      <HeroScene />
    </div>
  );
}
