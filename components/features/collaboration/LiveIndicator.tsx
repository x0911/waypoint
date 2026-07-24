"use client";

/**
 * LiveIndicator — Phase 8
 *
 * A small pulsing green dot + "Live" label that shows when the Realtime
 * Postgres Changes subscription is active. Hides when disconnected.
 */
import { cn } from "@/lib/utils";

interface LiveIndicatorProps {
  isConnected: boolean;
  className?: string;
}

export function LiveIndicator({ isConnected, className }: LiveIndicatorProps) {
  if (!isConnected) return null;

  return (
    <span
      className={cn("inline-flex items-center gap-1.5 text-xs font-medium text-success", className)}
      aria-label="Live collaboration active"
      title="Real-time sync is active"
    >
      <span
        className="relative flex h-2 w-2"
        aria-hidden="true"
      >
        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-success opacity-75" />
        <span className="relative inline-flex rounded-full h-2 w-2 bg-success" />
      </span>
      Live
    </span>
  );
}
