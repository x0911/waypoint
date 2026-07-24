/**
 * ComparisonSection — §6.1
 *
 * "Spreadsheet vs. Waypoint" visual comparison:
 * Left: Drab, cluttered shared spreadsheet mockup (muted, grayscale, chaotic)
 * Right: Clean, animated Waypoint timeline card (vibrant semantic tokens, clear hierarchy)
 */

'use client';

import { Check, X, Clock, MapPin, DollarSign, GripVertical, AlertTriangle } from 'lucide-react';

export function ComparisonSection() {
  return (
    <section className="bg-surface py-24 border-y border-border" aria-label="Spreadsheet versus Waypoint comparison">
      <div className="container-page">
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-16">
          <span className="inline-block rounded-full bg-accent/10 px-3 py-1 text-xs font-semibold text-accent mb-3">
            Why Waypoint?
          </span>
          <h2 className="font-heading text-3xl sm:text-4xl font-bold text-foreground mb-4">
            Spreadsheets weren&apos;t built for travel.
          </h2>
          <p className="text-muted-foreground text-lg">
            Replace chaotic row-and-column nightmare documents with a visual, interactive timeline your group will actually enjoy opening.
          </p>
        </div>

        {/* 2-Column Visual Grid */}
        <div className="grid lg:grid-cols-2 gap-8 items-stretch max-w-5xl mx-auto">
          {/* ── Left Column: Spreadsheet Mockup ── */}
          <div className="relative rounded-2xl border border-border bg-muted/20 p-6 flex flex-col justify-between overflow-hidden">
            <div className="absolute top-3 right-3 flex items-center gap-1 rounded-full bg-destructive/10 px-2.5 py-0.5 text-xs font-medium text-destructive">
              <X size={12} strokeWidth={2.5} />
              The Old Way
            </div>

            <div>
              <div className="mb-4 flex items-center gap-2 text-xs font-mono text-muted-foreground">
                <span className="inline-block h-2 w-2 rounded-full bg-destructive/60" />
                <span>Trip_Plan_v4_FINAL_final(2).xlsx</span>
              </div>

              {/* Spreadsheet Table Mockup */}
              <div className="rounded-lg border border-border/80 bg-background/50 overflow-hidden font-mono text-[11px] leading-tight text-muted-foreground">
                {/* Header row */}
                <div className="grid grid-cols-12 bg-muted/40 border-b border-border/60 py-1.5 px-2 font-semibold text-foreground/70">
                  <div className="col-span-1">#</div>
                  <div className="col-span-3">Activity</div>
                  <div className="col-span-3">Time / Location</div>
                  <div className="col-span-2">Cost</div>
                  <div className="col-span-3">Notes</div>
                </div>

                {/* Row 1 */}
                <div className="grid grid-cols-12 border-b border-border/40 py-2 px-2 bg-background/30">
                  <div className="col-span-1 text-muted-foreground">1</div>
                  <div className="col-span-3 font-medium text-foreground/80 line-through opacity-60">
                    Flight landing
                  </div>
                  <div className="col-span-3">14:00 LIS T1</div>
                  <div className="col-span-2">$120?</div>
                  <div className="col-span-3 text-destructive/80 flex items-center gap-1">
                    <AlertTriangle size={10} /> Who booked this?
                  </div>
                </div>

                {/* Row 2 */}
                <div className="grid grid-cols-12 border-b border-border/40 py-2 px-2">
                  <div className="col-span-1 text-muted-foreground">2</div>
                  <div className="col-span-3 font-medium text-foreground/80">Check in Airbnb</div>
                  <div className="col-span-3">Alfama (addr TBD)</div>
                  <div className="col-span-2">€450 tot</div>
                  <div className="col-span-3">EUR or USD??</div>
                </div>

                {/* Row 3 */}
                <div className="grid grid-cols-12 border-b border-border/40 py-2 px-2 bg-muted/20">
                  <div className="col-span-1 text-muted-foreground">3</div>
                  <div className="col-span-3 font-medium text-foreground/80">Dinner somewhere</div>
                  <div className="col-span-3">???</div>
                  <div className="col-span-2">??</div>
                  <div className="col-span-3 text-muted-foreground">Ask Mark where</div>
                </div>

                {/* Row 4 */}
                <div className="grid grid-cols-12 py-2 px-2">
                  <div className="col-span-1 text-muted-foreground">4</div>
                  <div className="col-span-3 font-medium text-foreground/80">Sunset Miradouro</div>
                  <div className="col-span-3">Miradouro Senhora</div>
                  <div className="col-span-2">Free</div>
                  <div className="col-span-3">Conflicts w/ Row 2</div>
                </div>
              </div>
            </div>

            {/* Downside bullets */}
            <ul className="mt-6 space-y-2 text-xs text-muted-foreground">
              <li className="flex items-center gap-2">
                <X size={14} className="text-destructive shrink-0" />
                No map visualization or route calculation
              </li>
              <li className="flex items-center gap-2">
                <X size={14} className="text-destructive shrink-0" />
                Merge conflicts when multiple people edit
              </li>
              <li className="flex items-center gap-2">
                <X size={14} className="text-destructive shrink-0" />
                Confusing currency mixes and manual math
              </li>
            </ul>
          </div>

          {/* ── Right Column: Waypoint Interactive Mockup ── */}
          <div className="relative rounded-2xl border border-primary/30 bg-card p-6 flex flex-col justify-between shadow-lg">
            <div className="absolute top-3 right-3 flex items-center gap-1 rounded-full bg-success/10 px-2.5 py-0.5 text-xs font-medium text-success">
              <Check size={12} strokeWidth={2.5} />
              The Waypoint Way
            </div>

            <div>
              <div className="mb-4 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <MapPin size={16} className="text-accent" />
                  <span className="font-heading text-sm font-bold text-foreground">
                    Day 1: Lisbon Arrival &amp; Alfama
                  </span>
                </div>
                <span className="text-xs font-semibold text-primary bg-primary/10 px-2 py-0.5 rounded-full">
                  $185 total
                </span>
              </div>

              {/* Waypoint Activity Cards */}
              <div className="space-y-2.5">
                {/* Activity 1 */}
                <div className="rounded-xl border border-border bg-background p-3.5 shadow-sm flex items-center gap-3">
                  <GripVertical size={16} className="text-muted cursor-grab shrink-0" />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <h4 className="text-xs font-semibold text-foreground truncate">
                        Check-in &amp; Unpack at Alfama Suites
                      </h4>
                      <span className="text-[10px] bg-secondary text-secondary-foreground px-1.5 py-0.5 rounded font-medium">
                        Stay
                      </span>
                    </div>
                    <div className="flex items-center gap-3 text-[11px] text-muted-foreground mt-1">
                      <span className="flex items-center gap-1">
                        <Clock size={11} /> 15:00
                      </span>
                      <span className="flex items-center gap-1">
                        <MapPin size={11} /> R. de São Tomé
                      </span>
                    </div>
                  </div>
                  <span className="text-xs font-mono font-medium text-foreground shrink-0">$120</span>
                </div>

                {/* Activity 2 - Highlighted mid-reorder state */}
                <div className="rounded-xl border-2 border-primary bg-primary/5 p-3.5 shadow-md flex items-center gap-3 animate-pulse">
                  <GripVertical size={16} className="text-primary shrink-0" />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <h4 className="text-xs font-semibold text-foreground truncate">
                        Sunset Drinks at Miradouro
                      </h4>
                      <span className="text-[10px] bg-accent/20 text-accent-foreground px-1.5 py-0.5 rounded font-medium">
                        Sightseeing
                      </span>
                    </div>
                    <div className="flex items-center gap-3 text-[11px] text-muted-foreground mt-1">
                      <span className="flex items-center gap-1">
                        <Clock size={11} /> 18:30
                      </span>
                      <span className="flex items-center gap-1">
                        <MapPin size={11} /> Graça
                      </span>
                    </div>
                  </div>
                  <span className="text-xs font-mono font-medium text-foreground shrink-0">$15</span>
                </div>

                {/* Activity 3 */}
                <div className="rounded-xl border border-border bg-background p-3.5 shadow-sm flex items-center gap-3">
                  <GripVertical size={16} className="text-muted cursor-grab shrink-0" />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <h4 className="text-xs font-semibold text-foreground truncate">
                        Fado Night &amp; Seafood Dinner
                      </h4>
                      <span className="text-[10px] bg-secondary text-secondary-foreground px-1.5 py-0.5 rounded font-medium">
                        Food
                      </span>
                    </div>
                    <div className="flex items-center gap-3 text-[11px] text-muted-foreground mt-1">
                      <span className="flex items-center gap-1">
                        <Clock size={11} /> 20:30
                      </span>
                      <span className="flex items-center gap-1">
                        <DollarSign size={11} /> €50 / person
                      </span>
                    </div>
                  </div>
                  <span className="text-xs font-mono font-medium text-foreground shrink-0">$50</span>
                </div>
              </div>
            </div>

            {/* Advantage bullets */}
            <ul className="mt-6 space-y-2 text-xs text-muted-foreground">
              <li className="flex items-center gap-2">
                <Check size={14} className="text-success shrink-0" />
                Automatic route rendering on interactive maps
              </li>
              <li className="flex items-center gap-2">
                <Check size={14} className="text-success shrink-0" />
                Real-time multi-user syncing with zero conflicts
              </li>
              <li className="flex items-center gap-2">
                <Check size={14} className="text-success shrink-0" />
                Automatic currency conversion &amp; live budget totals
              </li>
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
