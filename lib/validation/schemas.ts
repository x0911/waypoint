/**
 * Zod validation schemas — built out in later phases.
 * Placeholder to establish the module during Phase 0.
 */
import { z } from "zod";

// Trip creation schema (used in Phase 5)
export const createTripSchema = z.object({
  title: z.string().min(1, "Title is required").max(100, "Title is too long"),
  description: z.string().max(500, "Description is too long").optional(),
  start_date: z.string().optional(),
  end_date: z.string().optional(),
  budget_currency: z.string().length(3, "Must be a 3-letter currency code").default("USD"),
});

export type CreateTripInput = z.infer<typeof createTripSchema>;

// Activity schema (used in Phase 6)
export const activitySchema = z.object({
  title: z.string().min(1, "Title is required").max(200),
  description: z.string().max(1000).optional(),
  location_name: z.string().max(200).optional(),
  lat: z.number().min(-90).max(90).optional(),
  lng: z.number().min(-180).max(180).optional(),
  start_time: z.string().optional(),
  end_time: z.string().optional(),
  cost_amount: z.number().min(0).optional(),
  cost_currency: z.string().length(3).optional(),
  category: z.string().max(50).optional(),
});

export type ActivityInput = z.infer<typeof activitySchema>;
