/**
 * Unit tests for Zod validation schemas — Phase 11
 */
import { describe, it, expect } from "vitest";
import { createTripSchema } from "@/lib/validation/schemas";

describe("createTripSchema", () => {
  const validBase = {
    title: "Japan 2025",
    budget_currency: "JPY",
  };

  it("accepts a valid trip with required fields only", () => {
    const result = createTripSchema.safeParse(validBase);
    expect(result.success).toBe(true);
  });

  it("accepts a valid trip with all optional fields", () => {
    const result = createTripSchema.safeParse({
      ...validBase,
      description: "Two weeks in Japan",
      start_date: "2025-06-01",
      end_date: "2025-06-15",
    });
    expect(result.success).toBe(true);
  });

  it("rejects an empty title", () => {
    const result = createTripSchema.safeParse({
      ...validBase,
      title: "",
    });
    expect(result.success).toBe(false);
    if (!result.success) {
      const fields = result.error.issues.map((i) => i.path[0]);
      expect(fields).toContain("title");
    }
  });

  it("rejects a title that exceeds max length (>100 chars)", () => {
    const result = createTripSchema.safeParse({
      ...validBase,
      title: "A".repeat(101),
    });
    expect(result.success).toBe(false);
  });

  it("rejects an invalid currency code", () => {
    const result = createTripSchema.safeParse({
      ...validBase,
      budget_currency: "INVALID",
    });
    expect(result.success).toBe(false);
  });

  it("rejects end_date before start_date", () => {
    const result = createTripSchema.safeParse({
      ...validBase,
      start_date: "2025-06-15",
      end_date: "2025-06-01",
    });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0].message).toMatch(/end date/i);
    }
  });

  it("accepts same start and end date", () => {
    const result = createTripSchema.safeParse({
      ...validBase,
      start_date: "2025-06-01",
      end_date: "2025-06-01",
    });
    expect(result.success).toBe(true);
  });
});
