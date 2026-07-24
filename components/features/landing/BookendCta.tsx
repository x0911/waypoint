/**
 * BookendCta — §6.5
 *
 * Closing "bookend" section positioned right before the footer.
 * Reprises the hero's 3D globe visual at a smaller, focused scale next to the final CTA,
 * giving the landing page visual closure and symmetry.
 */

'use client';

import Link from 'next/link';
import { ArrowRight, MapPin } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Hero3D } from '@/components/features/landing/Hero3D';

export function BookendCta() {
  return (
    <section
      id="get-started"
      className="relative bg-primary overflow-hidden py-24 text-primary-foreground bg-grain"
      aria-label="Get started today"
    >
      {/* Background 3D globe reprise — absolute background with low opacity */}
      <div className="absolute inset-0 opacity-25 pointer-events-none" aria-hidden="true">
        <Hero3D className="w-full h-full" />
      </div>

      {/* Radial overlay */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(ellipse 60% 50% at 50% 50%, transparent 0%, hsl(var(--primary)) 100%)',
        }}
        aria-hidden="true"
      />

      <div className="relative z-10 container-page max-w-3xl text-center">
        <div className="inline-flex items-center gap-2 rounded-full bg-primary-foreground/10 px-3.5 py-1 text-xs font-semibold text-accent mb-6 backdrop-blur-sm border border-primary-foreground/15">
          <MapPin size={14} className="text-accent" />
          Start your next journey
        </div>

        <h2 className="font-heading text-3xl sm:text-4xl lg:text-5xl font-bold mb-6 !leading-tight text-primary-foreground">
          Ready to plan your next adventure together?
        </h2>

        <p className="text-lg sm:text-xl text-primary-foreground/80 leading-relaxed mb-10 max-w-xl mx-auto">
          No credit card required. Free during early access. Create your first itinerary in under 30 seconds.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <Link href="/signup" tabIndex={-1}>
            <Button
              variant="secondary"
              size="lg"
              className="bg-card text-foreground hover:bg-card/90 border-0 shadow-lg font-semibold"
              rightIcon={<ArrowRight size={18} strokeWidth={2} />}
            >
              Get Started Free
            </Button>
          </Link>
          <Link href="/login" tabIndex={-1}>
            <Button
              variant="outline"
              size="lg"
              className="border-primary-foreground/30 text-primary-foreground hover:bg-primary-foreground/10 hover:text-primary-foreground"
            >
              Try Demo Login
            </Button>
          </Link>
        </div>
      </div>
    </section>
  );
}
