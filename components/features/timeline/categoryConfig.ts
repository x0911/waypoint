/**
 * categoryConfig — maps activity category strings to:
 *   - A lucide-react icon component
 *   - A semantic Tailwind tint class for the card background
 *   - A semantic Tailwind text class for the icon
 *
 * Rules:
 * - Only lucide-react icons. No emoji, no character glyphs.
 * - Only semantic color tokens from tailwind.config.ts.
 *   Never raw Tailwind palette classes.
 */
import {
  Car,
  Circle,
  Hotel,
  Landmark,
  Music,
  ShoppingBag,
  TreePine,
  Utensils,
  Zap,
} from "lucide-react";
import type { LucideProps } from "lucide-react";
import type { ComponentType } from "react";

export interface CategoryConfig {
  Icon: ComponentType<LucideProps>;
  /** Tailwind class for the subtle card background tint */
  bgClass: string;
  /** Tailwind class for the icon color */
  textClass: string;
  label: string;
}

export const CATEGORY_CONFIG: Record<string, CategoryConfig> = {
  sightseeing: {
    Icon: Landmark,
    bgClass: "bg-primary/10",
    textClass: "text-primary",
    label: "Sightseeing",
  },
  food: {
    Icon: Utensils,
    bgClass: "bg-accent/10",
    textClass: "text-accent",
    label: "Food & Drink",
  },
  accommodation: {
    Icon: Hotel,
    bgClass: "bg-success/10",
    textClass: "text-success",
    label: "Accommodation",
  },
  transport: {
    Icon: Car,
    bgClass: "bg-muted/10",
    textClass: "text-muted",
    label: "Transport",
  },
  activity: {
    Icon: Zap,
    bgClass: "bg-warning/10",
    textClass: "text-warning",
    label: "Activity",
  },
  shopping: {
    Icon: ShoppingBag,
    bgClass: "bg-accent/10",
    textClass: "text-accent",
    label: "Shopping",
  },
  entertainment: {
    Icon: Music,
    bgClass: "bg-primary/10",
    textClass: "text-primary",
    label: "Entertainment",
  },
  nature: {
    Icon: TreePine,
    bgClass: "bg-success/10",
    textClass: "text-success",
    label: "Nature",
  },
  other: {
    Icon: Circle,
    bgClass: "bg-secondary",
    textClass: "text-muted",
    label: "Other",
  },
} satisfies Record<string, CategoryConfig>;

/** Returns the config for a given category, falling back to "other". */
export function getCategoryConfig(category: string | null | undefined): CategoryConfig {
  if (!category) return CATEGORY_CONFIG.other;
  return CATEGORY_CONFIG[category] ?? CATEGORY_CONFIG.other;
}
