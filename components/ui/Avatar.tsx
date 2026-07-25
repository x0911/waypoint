"use client";

/**
 * Avatar — displays a user avatar with image or initials fallback.
 *
 * Uses next/image for optimized image loading.
 * Falls back to initials (up to 2 characters) when no src is provided.
 * Size variants: xs, sm, md, lg, xl
 */
import Image from "next/image";
import * as React from "react";
import { cn } from "@/lib/utils";

const sizeStyles = {
  xs: { container: "h-6 w-6", text: "text-xs", imageSize: 24 },
  sm: { container: "h-8 w-8", text: "text-xs", imageSize: 32 },
  md: { container: "h-10 w-10", text: "text-sm", imageSize: 40 },
  lg: { container: "h-12 w-12", text: "text-base", imageSize: 48 },
  xl: { container: "h-16 w-16", text: "text-lg", imageSize: 64 },
} as const;

export type AvatarSize = keyof typeof sizeStyles;

export interface AvatarProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Image URL */
  src?: string | null;
  /** Alt text / display name (also used to generate initials) */
  alt: string;
  /** Size variant */
  size?: AvatarSize;
}

/**
 * Generates up to 2-character initials from a display name.
 * E.g., "Alice Smith" → "AS", "Alice" → "Al"
 */
function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) {
    return parts[0].slice(0, 2).toUpperCase();
  }
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function Avatar({
  src,
  alt,
  size = "md",
  className,
  ...props
}: AvatarProps) {
  const { container, text, imageSize } = sizeStyles[size];
  const [imgError, setImgError] = React.useState(false);

  const showImage = src && !imgError;

  return (
    <div
      role="img"
      aria-label={alt}
      className={cn(
        "relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full",
        // Fallback background uses primary color
        "bg-primary/20 text-primary font-medium",
        container,
        className
      )}
      {...props}
    >
      {showImage ? (
        <Image
          src={src}
          alt={alt}
          width={imageSize}
          height={imageSize}
          className="h-full w-full object-cover"
          onError={() => setImgError(true)}
        />
      ) : (
        <span aria-hidden="true" className={cn("select-none leading-none", text)}>
          {getInitials(alt)}
        </span>
      )}
    </div>
  );
}

// ─── Avatar Group ──────────────────────────────────────────────
/** Renders a stacked group of avatars with a "+N more" indicator. */
export interface AvatarGroupProps {
  users: Array<{ id: string; displayName: string; avatarUrl?: string | null }>;
  max?: number;
  size?: AvatarSize;
  className?: string;
}

export function AvatarGroup({ users, max = 4, size = "sm", className }: AvatarGroupProps) {
  const visible = users.slice(0, max);
  const overflow = users.length - max;

  return (
    <div
      className={cn("flex items-center -space-x-2", className)}
      aria-label={`${users.length} collaborators`}
    >
      {visible.map((user) => (
        <Avatar
          key={user.id}
          src={user.avatarUrl}
          alt={user.displayName}
          size={size}
          className="ring-2 ring-background"
        />
      ))}
      {overflow > 0 && (
        <div
          aria-label={`${overflow} more collaborators`}
          className={cn(
            "inline-flex shrink-0 items-center justify-center rounded-full",
            "bg-secondary text-secondary-foreground ring-2 ring-background",
            "text-xs font-medium",
            sizeStyles[size].container
          )}
        >
          +{overflow}
        </div>
      )}
    </div>
  );
}
