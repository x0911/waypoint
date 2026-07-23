/**
 * Button — a theme-aware, accessible button primitive.
 *
 * Variants: primary, secondary, ghost, destructive, outline
 * Sizes: sm, md, lg
 *
 * Rules:
 * - Uses semantic color tokens only (no raw Tailwind colors)
 * - Full keyboard accessibility (focus-visible ring)
 * - Loading state with spinner (Loader2 from lucide-react)
 * - Disabled state with proper aria-disabled
 * - Supports asChild pattern for rendering as <a> or other elements
 */
import { Loader2 } from "lucide-react";
import * as React from "react";
import { cn } from "@/lib/utils";

// ─── Variant styles ────────────────────────────────────────────
// All color classes reference semantic tokens from tailwind.config.ts
const variantStyles = {
  primary:
    "bg-primary text-primary-foreground hover:bg-primary/90 shadow-sm",
  secondary:
    "bg-secondary text-secondary-foreground hover:bg-secondary/80",
  ghost:
    "text-foreground hover:bg-secondary hover:text-foreground",
  outline:
    "border border-border bg-transparent text-foreground hover:bg-secondary",
  destructive:
    "bg-destructive text-destructive-foreground hover:bg-destructive/90 shadow-sm",
  accent:
    "bg-accent text-accent-foreground hover:bg-accent/90 shadow-sm",
} as const;

// ─── Size styles ───────────────────────────────────────────────
const sizeStyles = {
  sm: "h-8 px-3 text-xs gap-1.5",
  md: "h-9 px-4 text-sm gap-2",
  lg: "h-11 px-6 text-base gap-2",
  icon: "h-9 w-9 p-0",
} as const;

export type ButtonVariant = keyof typeof variantStyles;
export type ButtonSize = keyof typeof sizeStyles;

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  /** Visual style variant */
  variant?: ButtonVariant;
  /** Size variant */
  size?: ButtonSize;
  /** Shows a loading spinner and disables the button */
  loading?: boolean;
  /** Icon to render before the label */
  leftIcon?: React.ReactNode;
  /** Icon to render after the label */
  rightIcon?: React.ReactNode;
}

// ─── Component ─────────────────────────────────────────────────
export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant = "primary",
      size = "md",
      loading = false,
      disabled,
      leftIcon,
      rightIcon,
      children,
      ...props
    },
    ref
  ) => {
    const isDisabled = disabled || loading;

    return (
      <button
        ref={ref}
        disabled={isDisabled}
        aria-disabled={isDisabled}
        aria-busy={loading}
        className={cn(
          // Base styles
          "relative inline-flex items-center justify-center whitespace-nowrap",
          "rounded font-medium",
          // Transitions — using semantic duration tokens
          "transition-colors duration-standard",
          // Focus ring — keyboard navigation
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
          // Disabled state
          "disabled:pointer-events-none disabled:opacity-50",
          // Variant and size
          variantStyles[variant],
          sizeStyles[size],
          className
        )}
        {...props}
      >
        {/* Loading spinner — Loader2 from lucide-react */}
        {loading && (
          <Loader2
            size={16}
            strokeWidth={2}
            className="animate-spin"
            aria-hidden="true"
          />
        )}
        {/* Left icon (hidden when loading) */}
        {!loading && leftIcon && (
          <span aria-hidden="true">{leftIcon}</span>
        )}
        {/* Label */}
        {children}
        {/* Right icon */}
        {rightIcon && (
          <span aria-hidden="true">{rightIcon}</span>
        )}
      </button>
    );
  }
);

Button.displayName = "Button";
