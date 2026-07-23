/**
 * Badge — a small status/label indicator.
 *
 * Variants: default, primary, success, warning, error, muted, accent, outline
 * Uses semantic color tokens only.
 */
import * as React from "react";
import { cn } from "@/lib/utils";

const variantStyles = {
  default: "bg-secondary text-secondary-foreground",
  primary: "bg-primary/15 text-primary border border-primary/20",
  success: "bg-success/15 text-success border border-success/20",
  warning: "bg-warning/15 text-warning border border-warning/20",
  error: "bg-error/15 text-error border border-error/20",
  muted: "bg-secondary text-muted",
  accent: "bg-accent/15 text-accent-foreground border border-accent/20",
  outline: "border border-border text-foreground bg-transparent",
} as const;

export type BadgeVariant = keyof typeof variantStyles;

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
}

export function Badge({ className, variant = "default", children, ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5",
        "text-xs font-medium",
        variantStyles[variant],
        className
      )}
      {...props}
    >
      {children}
    </span>
  );
}
