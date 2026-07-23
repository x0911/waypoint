// Avatar — built in Phase 1
// Placeholder without next/image to avoid needing full config
// Full implementation in Phase 1 will use next/image
export function Avatar({ src: _src, alt }: { src?: string; alt?: string }) {
  // Phase 1 will render a proper avatar with next/image or initials fallback
  return (
    <div
      role="img"
      aria-label={alt}
      className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-primary text-primary-foreground text-xs font-medium"
    >
      {alt?.[0]?.toUpperCase() ?? "?"}
    </div>
  );
}
