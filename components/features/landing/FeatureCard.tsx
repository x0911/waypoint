'use client';

/**
 * FeatureCard — used in the "How it works" strip.
 *
 * Shows a numbered step badge, an icon slot (passed as children), a title,
 * and a description. Icon is passed as JSX children to avoid passing
 * function references from Server Components to Client Components.
 *
 * All colors use semantic tokens. Hover lifts slightly for premium feel.
 */

import { cn } from '@/lib/utils';
import type { ReactNode } from 'react';

interface FeatureCardProps {
  /** 1-based step number */
  step: number;
  /** Icon rendered as JSX (e.g. <PlusCircle size={18} />) */
  icon: ReactNode;
  title: string;
  description: string;
  className?: string;
}

export function FeatureCard({ step, icon, title, description, className }: FeatureCardProps) {
  return (
    <div
      className={cn(
        'relative rounded-2xl border border-border bg-surface p-6 shadow-md',
        'transition-transform duration-standard hover:-translate-y-1',
        className,
      )}
    >
      {/* Step badge + icon row */}
      <div className="mb-4 flex items-center gap-3">
        <span
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground font-heading text-sm font-bold"
          aria-hidden="true"
        >
          {step}
        </span>
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
          {icon}
        </div>
      </div>
      <h3 className="font-heading text-lg font-semibold text-foreground mb-2">{title}</h3>
      <p className="text-sm text-muted-foreground leading-relaxed">{description}</p>
    </div>
  );
}
