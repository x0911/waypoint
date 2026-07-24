"use client";

/**
 * BudgetRollupPanel — Phase 9
 *
 * Displays:
 * 1. Trip total cost in large format
 * 2. Per-category horizontal bar chart (accessible: labeled bars + values)
 * 3. Per-day cost table (day index, date, total, activity count)
 *
 * Receives `days` as a prop — can be wired to TripEditorLayout's `liveDays`
 * for live updates as activities are added/edited.
 *
 * Accessibility:
 * - Bar chart uses role="img" + aria-label for screen readers
 * - Tables have proper <caption>, <th scope>, and <td> markup
 * - No color-only encoding: every bar has a numeric label
 */
import { useMemo } from "react";
import {
  computeBudgetRollup,
  formatCurrency,
  categoryLabel,
} from "./budgetUtils";
import { CATEGORY_CONFIG } from "@/components/features/timeline/categoryConfig";
import type { DayWithActivities } from "@/components/features/timeline/types";
import { cn } from "@/lib/utils";

interface BudgetRollupPanelProps {
  days: DayWithActivities[];
  currency: string;
  className?: string;
}

export function BudgetRollupPanel({
  days,
  currency,
  className,
}: BudgetRollupPanelProps) {
  const rollup = useMemo(
    () => computeBudgetRollup(days, currency),
    [days, currency]
  );

  const hasCosts = rollup.tripTotal > 0;

  return (
    <section
      className={cn("space-y-6", className)}
      aria-labelledby="budget-heading"
    >
      {/* Trip total */}
      <div className="rounded-2xl bg-surface border border-border p-6">
        <p className="text-sm text-muted mb-1" id="budget-heading">
          Total estimated cost
        </p>
        <p className="text-4xl font-heading font-bold text-foreground">
          {hasCosts ? formatCurrency(rollup.tripTotal, currency) : "—"}
        </p>
        <p className="text-xs text-muted mt-2">
          {rollup.pricedActivityCount} of {rollup.activityCount} activit
          {rollup.activityCount === 1 ? "y" : "ies"} have cost data
        </p>
      </div>

      {/* Per-category breakdown */}
      {rollup.categories.length > 0 && (
        <div className="rounded-2xl bg-surface border border-border p-6">
          <h3 className="text-sm font-semibold text-foreground mb-4">
            By category
          </h3>
          <div
            role="img"
            aria-label="Budget breakdown by category"
            className="space-y-3"
          >
            {rollup.categories.map((cat) => {
              const cfg = CATEGORY_CONFIG[cat.category] ?? CATEGORY_CONFIG.other;
              const Icon = cfg.Icon;
              return (
                <div key={cat.category}>
                  <div className="flex items-center justify-between mb-1">
                    <span className="flex items-center gap-1.5 text-sm text-foreground">
                      <Icon
                        size={14}
                        strokeWidth={2}
                        className="text-primary"
                        aria-hidden="true"
                      />
                      {categoryLabel(cat.category)}
                      <span className="text-muted text-xs ml-1">
                        ({cat.count})
                      </span>
                    </span>
                    <span className="text-sm font-medium text-foreground tabular-nums">
                      {formatCurrency(cat.total, currency)}
                    </span>
                  </div>
                  {/* Bar */}
                  <div
                    className="h-2 rounded-full bg-border overflow-hidden"
                    role="presentation"
                  >
                    <div
                      className="h-full rounded-full bg-primary transition-all duration-500"
                      style={{ width: `${cat.percentage}%` }}
                      aria-hidden="true"
                    />
                  </div>
                  <p className="sr-only">
                    {categoryLabel(cat.category)}:{" "}
                    {formatCurrency(cat.total, currency)} ({cat.percentage}%)
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Per-day breakdown */}
      {rollup.days.some((d) => d.total > 0) && (
        <div className="rounded-2xl bg-surface border border-border p-6 overflow-x-auto">
          <h3 className="text-sm font-semibold text-foreground mb-4">
            By day
          </h3>
          <table className="w-full text-sm border-collapse">
            <caption className="sr-only">
              Per-day cost breakdown for this trip
            </caption>
            <thead>
              <tr className="border-b border-border">
                <th scope="col" className="text-left py-2 pr-4 text-muted font-medium">
                  Day
                </th>
                <th scope="col" className="text-left py-2 pr-4 text-muted font-medium">
                  Date
                </th>
                <th scope="col" className="text-right py-2 text-muted font-medium">
                  Total
                </th>
              </tr>
            </thead>
            <tbody>
              {rollup.days.map((day) => (
                <tr
                  key={day.dayId}
                  className="border-b border-border/50 last:border-0"
                >
                  <td className="py-2 pr-4 text-foreground font-medium">
                    Day {day.dayIndex + 1}
                  </td>
                  <td className="py-2 pr-4 text-muted">
                    {day.date
                      ? new Date(day.date + "T00:00:00").toLocaleDateString(
                          "en-US",
                          {
                            weekday: "short",
                            month: "short",
                            day: "numeric",
                          }
                        )
                      : "—"}
                  </td>
                  <td className="py-2 text-right text-foreground tabular-nums">
                    {day.total > 0
                      ? formatCurrency(day.total, currency)
                      : <span className="text-muted">—</span>}
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="border-t-2 border-border">
                <td colSpan={2} className="py-2 pr-4 font-semibold text-foreground">
                  Total
                </td>
                <td className="py-2 text-right font-bold text-foreground tabular-nums">
                  {formatCurrency(rollup.tripTotal, currency)}
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      )}

      {/* Empty state */}
      {!hasCosts && (
        <div className="rounded-2xl border border-dashed border-border bg-surface p-8 text-center text-muted text-sm">
          <p className="font-medium mb-1">No cost data yet</p>
          <p className="text-xs max-w-xs mx-auto">
            Add cost amounts to your activities to see a budget breakdown here.
          </p>
        </div>
      )}
    </section>
  );
}
