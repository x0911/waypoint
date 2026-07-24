/**
 * Budget utilities — Phase 9
 *
 * Provides pure functions for computing per-activity, per-day,
 * and trip-level cost rollups from DayWithActivities data.
 * All functions are dependency-free and fully unit-testable.
 */
import type { DayWithActivities } from "@/components/features/timeline/types";

// ─── Category grouping ────────────────────────────────────────────
const CATEGORY_LABELS: Record<string, string> = {
  sightseeing: "Sightseeing",
  food: "Food & Drink",
  accommodation: "Accommodation",
  transport: "Transport",
  activity: "Activities",
  shopping: "Shopping",
  entertainment: "Entertainment",
  nature: "Nature",
  other: "Other",
};

export function categoryLabel(category: string | null): string {
  return category ? (CATEGORY_LABELS[category] ?? "Other") : "Uncategorized";
}

// ─── Types ─────────────────────────────────────────────────────────
export interface DaySummary {
  dayId: string;
  dayIndex: number;
  date: string | null;
  total: number;
  activityCount: number;
}

export interface CategorySummary {
  category: string;
  label: string;
  total: number;
  count: number;
  /** 0–100 percentage of trip total */
  percentage: number;
}

export interface BudgetRollup {
  tripTotal: number;
  currency: string;
  days: DaySummary[];
  categories: CategorySummary[];
  activityCount: number;
  pricedActivityCount: number;
}

// ─── Rollup computation ────────────────────────────────────────────
export function computeBudgetRollup(
  days: DayWithActivities[],
  currency: string
): BudgetRollup {
  let tripTotal = 0;
  let activityCount = 0;
  let pricedActivityCount = 0;

  const categoryMap = new Map<string, { total: number; count: number }>();

  const daySummaries: DaySummary[] = days.map((day) => {
    let dayTotal = 0;
    for (const a of day.activities) {
      activityCount++;
      if (a.cost_amount != null && a.cost_amount > 0) {
        dayTotal += a.cost_amount;
        pricedActivityCount++;

        const key = a.category ?? "other";
        const existing = categoryMap.get(key) ?? { total: 0, count: 0 };
        categoryMap.set(key, {
          total: existing.total + a.cost_amount,
          count: existing.count + 1,
        });
      }
    }
    tripTotal += dayTotal;
    return {
      dayId: day.id,
      dayIndex: day.day_index,
      date: day.date,
      total: dayTotal,
      activityCount: day.activities.length,
    };
  });

  const categories: CategorySummary[] = Array.from(categoryMap.entries())
    .map(([category, { total, count }]) => ({
      category,
      label: categoryLabel(category),
      total,
      count,
      percentage: tripTotal > 0 ? Math.round((total / tripTotal) * 100) : 0,
    }))
    .sort((a, b) => b.total - a.total);

  return {
    tripTotal,
    currency,
    days: daySummaries,
    categories,
    activityCount,
    pricedActivityCount,
  };
}

// ─── Formatting ────────────────────────────────────────────────────
export function formatCurrency(amount: number, currency: string): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    maximumFractionDigits: 2,
  }).format(amount);
}
