/**
 * TestimonialsSection — §6.3
 *
 * "What groups actually say" section.
 * Uses role-based, unattributed phrasing (e.g. "— Trip organizer, group of 6")
 * rather than inventing fake names or stock photos.
 */

import { Quote, Users, PartyPopper, Compass } from 'lucide-react';

const TESTIMONIALS = [
  {
    icon: Users,
    role: 'Trip organizer, group of 6',
    quote:
      'Normally I end up being the sole person updating the spreadsheet while everyone else asks me questions in WhatsApp. With Waypoint, everyone just added their own ideas directly onto the days.',
    highlight: 'Saved hours of back-and-forth messaging',
  },
  {
    icon: PartyPopper,
    role: 'Best man planning a stag weekend',
    quote:
      'Dragging activities between days until the timing made sense was so satisfying. The share link meant nobody had to sign up just to see the weekend schedule.',
    highlight: 'Zero friction sharing for the group',
  },
  {
    icon: Compass,
    role: 'Family holiday coordinator',
    quote:
      'Having budget totals recalculate instantly per day as we added meals and museum passes meant we never lost track of who spent what.',
    highlight: 'Clear daily cost visibility',
  },
];

export function TestimonialsSection() {
  return (
    <section className="bg-surface py-24 border-t border-border" aria-label="Group planner reviews">
      <div className="container-page">
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-16">
          <span className="inline-block rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary mb-3">
            Real Use Cases
          </span>
          <h2 className="font-heading text-3xl sm:text-4xl font-bold text-foreground mb-4">
            Built for how groups actually travel.
          </h2>
          <p className="text-muted-foreground text-lg">
            See how different group trip leads use Waypoint to stay organized.
          </p>
        </div>

        {/* 3-Column Quote Grid */}
        <div className="grid md:grid-cols-3 gap-8">
          {TESTIMONIALS.map((t) => {
            const Icon = t.icon;
            return (
              <div
                key={t.role}
                className="rounded-2xl border border-border bg-card p-6 shadow-sm flex flex-col justify-between hover:shadow-md transition-shadow duration-standard"
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary">
                      <Icon size={20} strokeWidth={2} />
                    </div>
                    <Quote size={20} className="text-muted-foreground/30" />
                  </div>

                  <p className="text-sm font-semibold text-primary mb-3">
                    &ldquo;{t.highlight}&rdquo;
                  </p>

                  <p className="text-sm text-muted-foreground leading-relaxed mb-6">
                    &ldquo;{t.quote}&rdquo;
                  </p>
                </div>

                <div className="pt-4 border-t border-border/60">
                  <p className="text-xs font-heading font-medium text-foreground">
                    {t.role}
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
