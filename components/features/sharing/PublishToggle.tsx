"use client";

/**
 * PublishToggle — Phase 10
 *
 * Client component for the publish/unpublish toggle in trip settings.
 * - Flips is_public on the trip row in Supabase
 * - Generates a share_slug (nanoid-style) on first publish
 * - Shows the shareable link when published
 * - Optimistic UI with loading state and error toast
 */
import { useState, useTransition } from "react";
import { Globe, Lock, Link as LinkIcon, Check } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";
import { createClient } from "@/lib/supabase/client";

interface PublishToggleProps {
  tripId: string;
  initialIsPublic: boolean;
  initialShareSlug: string | null;
}

/** Generates a URL-safe slug — 10 chars of base-36 from crypto.getRandomValues */
function generateSlug(): string {
  const arr = new Uint32Array(2);
  crypto.getRandomValues(arr);
  return (arr[0].toString(36) + arr[1].toString(36)).slice(0, 10);
}

export function PublishToggle({
  tripId,
  initialIsPublic,
  initialShareSlug,
}: PublishToggleProps) {
  const [isPublic, setIsPublic] = useState(initialIsPublic);
  const [shareSlug, setShareSlug] = useState<string | null>(initialShareSlug);
  const [copied, setCopied] = useState(false);
  const [isPending, startTransition] = useTransition();
  const { toast } = useToast();

  const shareUrl =
    shareSlug && typeof window !== "undefined"
      ? `${window.location.origin}/t/${shareSlug}`
      : shareSlug
      ? `/t/${shareSlug}`
      : null;

  async function handleToggle() {
    startTransition(async () => {
      const supabase = createClient();
      const newIsPublic = !isPublic;

      // Generate slug on first publish
      const newSlug = newIsPublic && !shareSlug ? generateSlug() : shareSlug;

      const { error } = await supabase
        .from("trips")
        .update({ is_public: newIsPublic, share_slug: newSlug })
        .eq("id", tripId);

      if (error) {
        toast({
          title: "Failed to update visibility",
          description: error.message,
          variant: "error",
        });
        return;
      }

      setIsPublic(newIsPublic);
      if (newSlug) setShareSlug(newSlug);

      toast({
        title: newIsPublic ? "Trip published" : "Trip unpublished",
        description: newIsPublic
          ? "Anyone with the link can now view this trip."
          : "This trip is now private.",
        variant: "success",
      });
    });
  }

  async function copyLink() {
    if (!shareUrl) return;
    await navigator.clipboard.writeText(shareUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="space-y-4">
      {/* Status indicator */}
      <div className="flex items-start gap-4">
        <span
          className={`flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center ${
            isPublic ? "bg-success/15 text-success" : "bg-muted/15 text-muted"
          }`}
          aria-hidden="true"
        >
          {isPublic ? (
            <Globe size={18} strokeWidth={2} />
          ) : (
            <Lock size={18} strokeWidth={2} />
          )}
        </span>
        <div>
          <p className="font-medium text-foreground text-sm">
            {isPublic ? "Public — anyone with the link can view" : "Private — only you can see this trip"}
          </p>
          <p className="text-xs text-muted mt-0.5">
            {isPublic
              ? "The itinerary is read-only for visitors. They cannot edit anything."
              : "Toggle on to generate a shareable link."}
          </p>
        </div>
      </div>

      {/* Toggle button */}
      <Button
        variant={isPublic ? "ghost" : "primary"}
        onClick={handleToggle}
        disabled={isPending}
        aria-pressed={isPublic}
      >
        {isPending
          ? "Saving…"
          : isPublic
          ? "Unpublish trip"
          : "Publish & get link"}
      </Button>

      {/* Share link */}
      {isPublic && shareUrl && (
        <div className="flex items-center gap-2 p-3 rounded-lg bg-surface border border-border">
          <LinkIcon size={14} strokeWidth={2} className="text-muted flex-shrink-0" aria-hidden="true" />
          <span className="flex-1 text-xs text-muted font-mono truncate select-all">
            {shareUrl}
          </span>
          <button
            onClick={copyLink}
            className="flex-shrink-0 text-xs font-medium text-primary hover:underline flex items-center gap-1"
            aria-label="Copy share link to clipboard"
          >
            {copied ? (
              <>
                <Check size={12} aria-hidden="true" />
                Copied
              </>
            ) : (
              "Copy"
            )}
          </button>
        </div>
      )}
    </div>
  );
}
