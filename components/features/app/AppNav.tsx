"use client";

/**
 * AppNav — client component for the app shell nav actions.
 * Handles sign-out (requires browser client for auth).
 * Rendered inside the Server Component AppShell.
 */
import { LogOut } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { createClient } from "@/lib/supabase/client";

export function AppNav() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function handleSignOut() {
    setLoading(true);
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/");
    router.refresh();
  }

  return (
    <Button
      variant="ghost"
      size="sm"
      onClick={handleSignOut}
      loading={loading}
      leftIcon={<LogOut size={15} strokeWidth={2} aria-hidden="true" />}
      aria-label="Sign out"
      className="text-muted hover:text-foreground"
    >
      <span className="hidden sm:inline">Sign out</span>
    </Button>
  );
}
