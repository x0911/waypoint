/**
 * Unit tests for budget utility functions — Phase 11
 */
import { describe, it, expect } from "vitest";
import {
  computeBudgetRollup,
  formatCurrency,
  categoryLabel,
} from "@/components/features/budget/budgetUtils";
import type { DayWithActivities } from "@/components/features/timeline/types";

// ─── Helpers ─────────────────────────────────────────────────────
function makeActivity(
  overrides: Partial<DayWithActivities["activities"][0]> = {}
): DayWithActivities["activities"][0] {
  return {
    id: "a1",
    day_id: "d1",
    trip_id: "t1",
    title: "Test activity",
    description: null,
    location_name: null,
    lat: null,
    lng: null,
    start_time: null,
    end_time: null,
    cost_amount: null,
    cost_currency: null,
    category: null,
    photo_url: null,
    order_index: 0,
    updated_by: null,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    ...overrides,
  };
}

function makeDay(
  id: string,
  activities: DayWithActivities["activities"] = []
): DayWithActivities {
  return {
    id,
    trip_id: "t1",
    day_index: 0,
    date: "2025-06-01",
    notes: null,
    created_at: new Date().toISOString(),
    activities,
  };
}

// ─── Tests ────────────────────────────────────────────────────────
describe("computeBudgetRollup", () => {
  it("returns zero totals for empty days", () => {
    const result = computeBudgetRollup([], "USD");
    expect(result.tripTotal).toBe(0);
    expect(result.days).toHaveLength(0);
    expect(result.categories).toHaveLength(0);
    expect(result.activityCount).toBe(0);
  });

  it("returns zero total when no activity has a cost", () => {
    const days = [makeDay("d1", [makeActivity({ cost_amount: null })])];
    const result = computeBudgetRollup(days, "USD");
    expect(result.tripTotal).toBe(0);
    expect(result.pricedActivityCount).toBe(0);
  });

  it("sums costs across activities in the same day", () => {
    const days = [
      makeDay("d1", [
        makeActivity({ id: "a1", cost_amount: 50, category: "food" }),
        makeActivity({ id: "a2", cost_amount: 30, category: "transport" }),
      ]),
    ];
    const result = computeBudgetRollup(days, "USD");
    expect(result.tripTotal).toBe(80);
    expect(result.days[0].total).toBe(80);
  });

  it("sums costs across multiple days", () => {
    const days = [
      makeDay("d1", [makeActivity({ id: "a1", cost_amount: 100, category: "food" })]),
      makeDay("d2", [makeActivity({ id: "a2", day_id: "d2", cost_amount: 200, category: "food" })]),
    ];
    const result = computeBudgetRollup(days, "USD");
    expect(result.tripTotal).toBe(300);
  });

  it("groups costs by category correctly", () => {
    const days = [
      makeDay("d1", [
        makeActivity({ id: "a1", cost_amount: 100, category: "food" }),
        makeActivity({ id: "a2", cost_amount: 50, category: "food" }),
        makeActivity({ id: "a3", cost_amount: 200, category: "accommodation" }),
      ]),
    ];
    const result = computeBudgetRollup(days, "USD");
    const food = result.categories.find((c) => c.category === "food");
    const accommodation = result.categories.find(
      (c) => c.category === "accommodation"
    );
    expect(food?.total).toBe(150);
    expect(accommodation?.total).toBe(200);
    // Accommodation should be first (sorted descending by total)
    expect(result.categories[0].category).toBe("accommodation");
  });

  it("computes correct percentages for categories", () => {
    const days = [
      makeDay("d1", [
        makeActivity({ id: "a1", cost_amount: 75, category: "food" }),
        makeActivity({ id: "a2", cost_amount: 25, category: "transport" }),
      ]),
    ];
    const result = computeBudgetRollup(days, "USD");
    const food = result.categories.find((c) => c.category === "food");
    expect(food?.percentage).toBe(75);
  });

  it("ignores activities with cost_amount of 0 or negative", () => {
    const days = [
      makeDay("d1", [
        makeActivity({ id: "a1", cost_amount: 0 }),
        makeActivity({ id: "a2", cost_amount: -10 }),
      ]),
    ];
    const result = computeBudgetRollup(days, "USD");
    expect(result.tripTotal).toBe(0);
    expect(result.pricedActivityCount).toBe(0);
  });
});

describe("formatCurrency", () => {
  it("formats USD correctly", () => {
    expect(formatCurrency(1234.56, "USD")).toMatch(/\$1,234\.56/);
  });

  it("formats EUR correctly", () => {
    const result = formatCurrency(500, "EUR");
    expect(result).toMatch(/500/);
    expect(result).toMatch(/€|EUR/);
  });

  it("formats zero correctly", () => {
    expect(formatCurrency(0, "USD")).toMatch(/\$0\.00/);
  });
});

describe("categoryLabel", () => {
  it("returns the human-readable label for known categories", () => {
    expect(categoryLabel("food")).toBe("Food & Drink");
    expect(categoryLabel("accommodation")).toBe("Accommodation");
    expect(categoryLabel("transport")).toBe("Transport");
  });

  it("returns 'Other' for unknown categories", () => {
    expect(categoryLabel("unknown_xyz")).toBe("Other");
  });

  it("returns 'Uncategorized' for null", () => {
    expect(categoryLabel(null)).toBe("Uncategorized");
  });
});
