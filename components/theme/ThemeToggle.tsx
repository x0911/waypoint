"use client";

/**
 * ThemeToggle — cycles between light, dark, and system theme.
 * Uses lucide-react Sun/Moon icons (no emoji, no character glyphs).
 * One consistent stroke width (2px default) across the app.
 * Animated icon swap with prefers-reduced-motion support.
 */
import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { useEffect, useState } from "react";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { cn } from "@/lib/utils";

interface ThemeToggleProps {
  /** Additional CSS classes for the button */
  className?: string;
  /** Icon size in px (default 20) */
  iconSize?: number;
}

export function ThemeToggle({ className, iconSize = 20 }: ThemeToggleProps) {
  const { setTheme, resolvedTheme } = useTheme();
  const reducedMotion = useReducedMotion();
  // Prevent hydration mismatch — don't render icon until mounted
  const [mounted, setMounted] = useState(false);

  // Standard next-themes hydration pattern: render a placeholder on server,
  // then swap to the real icon after mounting to prevent hydration mismatch.
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { setMounted(true); }, []);

  const isDark = resolvedTheme === "dark";

  const handleToggle = () => {
    setTheme(isDark ? "light" : "dark");
  };

  return (
    <button
      type="button"
      onClick={handleToggle}
      aria-label={isDark ? "Switch to light theme" : "Switch to dark theme"}
      aria-pressed={isDark}
      className={cn(
        // Layout
        "relative inline-flex items-center justify-center",
        "h-9 w-9 rounded-lg",
        // Colors — semantic tokens only
        "bg-surface text-foreground",
        "border border-border",
        // Hover state
        "hover:bg-secondary hover:text-foreground",
        // Focus ring for keyboard navigation
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
        // Transition
        reducedMotion ? "" : "transition-colors duration-standard",
        className
      )}
    >
      {/* Render placeholder during SSR to prevent hydration mismatch */}
      {mounted ? (
        <span
          className={cn(
            "absolute inset-0 flex items-center justify-center",
            reducedMotion
              ? ""
              : "transition-all duration-standard [&>svg]:transition-all [&>svg]:duration-standard"
          )}
          aria-hidden="true"
        >
          {isDark ? (
            <Sun
              size={iconSize}
              strokeWidth={2}
              className={cn(reducedMotion ? "" : "animate-scale-in")}
            />
          ) : (
            <Moon
              size={iconSize}
              strokeWidth={2}
              className={cn(reducedMotion ? "" : "animate-scale-in")}
            />
          )}
        </span>
      ) : (
        // SSR/pre-mount placeholder with fixed size to prevent layout shift
        <span className="h-5 w-5" aria-hidden="true" />
      )}
    </button>
  );
}
