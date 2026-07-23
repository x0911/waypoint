"use client";

/**
 * useReducedMotion — Phase 2 requirement (§5.4 / §7)
 *
 * Returns true if the user has requested reduced motion via
 * the `prefers-reduced-motion` media query.
 *
 * Use this hook to gate:
 * - GSAP timelines and scroll-trigger scrubs
 * - Three.js auto-rotation (useFrame callbacks)
 * - CSS-driven entrance animations
 * - Drag-reorder GSAP Flip animations
 *
 * IMPORTANT: This hook is implemented in Phase 0 (not deferred)
 * per the hard constraint in §2 of the plan.
 */
import { useEffect, useState } from "react";

export function useReducedMotion(): boolean {
  // Initialize lazily from the media query to avoid the set-state-in-effect pattern.
  // The lazy initializer runs synchronously during the first render on the client.
  // On the server (SSR), window is undefined so we default to false (no motion reduction).
  const [reducedMotion, setReducedMotion] = useState<boolean>(() => {
    if (typeof window === "undefined") return false;
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  });

  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

    // Listen for real-time changes (user updates OS accessibility setting while app is open)
    const handler = (event: MediaQueryListEvent) => {
      setReducedMotion(event.matches);
    };

    mediaQuery.addEventListener("change", handler);

    return () => mediaQuery.removeEventListener("change", handler);
  }, []);

  return reducedMotion;
}
