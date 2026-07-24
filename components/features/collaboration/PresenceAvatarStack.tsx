"use client";

/**
 * PresenceAvatarStack — Phase 8
 *
 * Displays a compact overlapping stack of avatars for all users currently
 * viewing/editing the trip (from useTripPresence). Shows up to 3 avatars,
 * then "+N more" if there are additional users.
 *
 * Each avatar shows the user's initials or their avatar image.
 * Hovering shows a tooltip with the display name.
 */
import type { PresenceUser } from "@/hooks/useTripPresence";
import { cn } from "@/lib/utils";

const MAX_VISIBLE = 3;

// Hue-based color palette for initials avatars (deterministic per userId)
const HUE_PALETTE = [210, 262, 330, 15, 165, 45, 195, 285];

function getHue(userId: string): number {
  let hash = 0;
  for (let i = 0; i < userId.length; i++) {
    hash = (hash * 31 + userId.charCodeAt(i)) >>> 0;
  }
  return HUE_PALETTE[hash % HUE_PALETTE.length];
}

function initials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

interface PresenceAvatarStackProps {
  users: PresenceUser[];
  className?: string;
}

export function PresenceAvatarStack({ users, className }: PresenceAvatarStackProps) {
  if (users.length === 0) return null;

  const visible = users.slice(0, MAX_VISIBLE);
  const overflow = users.length - MAX_VISIBLE;

  return (
    <div
      className={cn("flex items-center", className)}
      role="group"
      aria-label={`${users.length} user${users.length === 1 ? "" : "s"} viewing this trip`}
    >
      {visible.map((user, idx) => {
        const hue = getHue(user.userId);
        return (
          <div
            key={user.userId}
            title={user.displayName}
            aria-label={user.displayName}
            className={cn(
              "relative w-7 h-7 rounded-full ring-2 ring-background flex items-center justify-center text-[10px] font-bold text-white overflow-hidden flex-shrink-0",
              idx > 0 && "-ml-2"
            )}
            style={{
              background: user.avatarUrl
                ? undefined
                : `hsl(${hue}, 65%, 45%)`,
              zIndex: MAX_VISIBLE - idx,
            }}
          >
            {user.avatarUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={user.avatarUrl}
                alt={user.displayName}
                className="w-full h-full object-cover"
              />
            ) : (
              <span>{initials(user.displayName)}</span>
            )}
          </div>
        );
      })}

      {overflow > 0 && (
        <div
          className="-ml-2 w-7 h-7 rounded-full ring-2 ring-background bg-surface border border-border flex items-center justify-center text-[10px] font-semibold text-muted flex-shrink-0"
          title={`${overflow} more user${overflow === 1 ? "" : "s"}`}
          aria-label={`${overflow} more user${overflow === 1 ? "" : "s"}`}
          style={{ zIndex: 0 }}
        >
          +{overflow}
        </div>
      )}
    </div>
  );
}
