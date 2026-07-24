/**
 * Waypoint — Zod Validation Schemas
 *
 * Used on BOTH client (form validation) and server (Route Handler / Server Action input parsing).
 * Every schema maps directly to a database table from §6 of the dev plan.
 *
 * Naming convention:
 *   <Entity>Schema     — the full validated object
 *   <Entity>FormValues — TypeScript type derived from the schema (use in forms)
 */
import { z } from "zod";

// ─── Shared primitives ─────────────────────────────────────────

const uuidSchema = z.string().uuid();

const dateStringSchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Must be a date in YYYY-MM-DD format")
  .optional()
  .nullable();

const timeStringSchema = z
  .string()
  .regex(/^\d{2}:\d{2}$/, "Must be a time in HH:MM format")
  .optional()
  .nullable();

const currencyCodeSchema = z
  .string()
  .length(3, "Currency code must be 3 letters (ISO 4217)")
  .toUpperCase();

// ─── Profile ────────────────────────────────────────────────────

export const updateProfileSchema = z.object({
  display_name: z
    .string()
    .min(1, "Display name is required")
    .max(50, "Display name must be 50 characters or fewer")
    .trim(),
  avatar_url: z.string().url("Must be a valid URL").optional().nullable(),
});

export type UpdateProfileFormValues = z.infer<typeof updateProfileSchema>;

// ─── Trip ────────────────────────────────────────────────────────

// Base object without refinement — used so .partial() can be called cleanly
const createTripBase = z.object({
  title: z
    .string()
    .min(1, "Trip name is required")
    .max(100, "Trip name must be 100 characters or fewer")
    .trim(),
  description: z
    .string()
    .max(500, "Description must be 500 characters or fewer")
    .optional()
    .nullable(),
  start_date: dateStringSchema,
  end_date: dateStringSchema,
  budget_currency: currencyCodeSchema.default("USD"),
});

// Full schema with date-range cross-field validation
export const createTripSchema = createTripBase.refine(
  (data) => {
    if (data.start_date && data.end_date) {
      return new Date(data.end_date) >= new Date(data.start_date);
    }
    return true;
  },
  {
    message: "End date must be on or after the start date",
    path: ["end_date"],
  }
);

export type CreateTripFormValues = z.infer<typeof createTripSchema>;

export const updateTripSchema = createTripBase.partial().extend({
  cover_image_url: z.string().url().optional().nullable(),
  is_public: z.boolean().optional(),
  share_slug: z
    .string()
    .regex(/^[a-z0-9-]+$/, "Slug may only contain lowercase letters, numbers, and hyphens")
    .min(3, "Slug must be at least 3 characters")
    .max(80, "Slug must be 80 characters or fewer")
    .optional()
    .nullable(),
});

export type UpdateTripFormValues = z.infer<typeof updateTripSchema>;

// ─── Activity ────────────────────────────────────────────────────

// Allowed categories — used for color-coding / icons in the UI
export const ACTIVITY_CATEGORIES = [
  "sightseeing",
  "food",
  "accommodation",
  "transport",
  "activity",
  "shopping",
  "entertainment",
  "nature",
  "other",
] as const;

export type ActivityCategory = (typeof ACTIVITY_CATEGORIES)[number];

export const createActivitySchema = z.object({
  title: z
    .string()
    .min(1, "Activity title is required")
    .max(200, "Title must be 200 characters or fewer")
    .trim(),
  description: z
    .string()
    .max(1000, "Description must be 1000 characters or fewer")
    .optional()
    .nullable(),
  location_name: z
    .string()
    .max(200, "Location name must be 200 characters or fewer")
    .optional()
    .nullable(),
  lat: z
    .number()
    .min(-90, "Latitude must be between -90 and 90")
    .max(90, "Latitude must be between -90 and 90")
    .optional()
    .nullable(),
  lng: z
    .number()
    .min(-180, "Longitude must be between -180 and 180")
    .max(180, "Longitude must be between -180 and 180")
    .optional()
    .nullable(),
  start_time: timeStringSchema,
  end_time: timeStringSchema,
  cost_amount: z
    .number()
    .nonnegative("Cost must be zero or greater")
    .optional()
    .nullable(),
  cost_currency: currencyCodeSchema.optional().nullable(),
  category: z.enum(ACTIVITY_CATEGORIES).optional().nullable(),
  photo_url: z.string().url("Must be a valid URL").optional().nullable(),
  day_id: uuidSchema,
  trip_id: uuidSchema,
  order_index: z.number().int().nonnegative().default(0),
});

export type CreateActivityFormValues = z.infer<typeof createActivitySchema>;

export const updateActivitySchema = createActivitySchema.partial();
export type UpdateActivityFormValues = z.infer<typeof updateActivitySchema>;

// ─── Reorder ────────────────────────────────────────────────────
// Used by the drag-and-drop timeline when an activity is moved

export const reorderActivitySchema = z.object({
  activity_id: uuidSchema,
  new_day_id: uuidSchema,
  new_order_index: z.number().int().nonnegative(),
});

export type ReorderActivityPayload = z.infer<typeof reorderActivitySchema>;

// ─── Invite ─────────────────────────────────────────────────────

export const inviteCollaboratorSchema = z.object({
  email: z.string().email("Must be a valid email address").toLowerCase(),
  role: z.enum(["editor", "viewer"]).default("editor"),
  trip_id: uuidSchema,
});

export type InviteCollaboratorFormValues = z.infer<typeof inviteCollaboratorSchema>;

// ─── Day ─────────────────────────────────────────────────────────

export const createDaySchema = z.object({
  trip_id: uuidSchema,
  date: dateStringSchema,
  day_index: z.number().int().nonnegative(),
  notes: z
    .string()
    .max(500, "Notes must be 500 characters or fewer")
    .optional()
    .nullable(),
});

export type CreateDayFormValues = z.infer<typeof createDaySchema>;

// ─── Auth ────────────────────────────────────────────────────────

export const signUpSchema = z.object({
  email: z.string().email("Must be a valid email address"),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .max(128, "Password must be 128 characters or fewer"),
  display_name: z
    .string()
    .min(1, "Display name is required")
    .max(50, "Display name must be 50 characters or fewer")
    .trim(),
});

export type SignUpFormValues = z.infer<typeof signUpSchema>;

export const signInSchema = z.object({
  email: z.string().email("Must be a valid email address"),
  password: z.string().min(1, "Password is required"),
});

export type SignInFormValues = z.infer<typeof signInSchema>;
