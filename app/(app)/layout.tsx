/**
 * App shell layout — wraps all authenticated routes (/trips/*, etc.)
 *
 * Server Component: reads the session from cookies via the Supabase server client.
 * If no session, middleware has already redirected to /login — this is a
 * defence-in-depth fallback.
 *
 * Renders: top nav with logo, theme toggle, user avatar menu, and
 * a main content area.
 */
import { redirect } from "next/navigation";
import Link from "next/link";
import { MapPin } from "lucide-react";
import { ThemeToggle } from "@/components/theme/ThemeToggle";
import { createClient } from "@/lib/supabase/server";
import { Avatar } from "@/components/ui/Avatar";
import { AppNav } from "@/components/features/app/AppNav";

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // Defence-in-depth: middleware handles the redirect, but check here too
  // in case the middleware config changes
  let supabase;
  try {
    supabase = await createClient();
  } catch {
    // Supabase env vars not set — allow in dev without keys
    return (
      <div className="flex min-h-screen flex-col bg-background">
        <AppShell user={null}>{children}</AppShell>
      </div>
    );
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  // Fetch profile for avatar/display name
  const { data: profile } = await supabase
    .from("profiles")
    .select("display_name, avatar_url")
    .eq("id", user.id)
    .single<{ display_name: string; avatar_url: string | null }>();

  return (
    <AppShell
      user={{
        id: user.id,
        email: user.email ?? "",
        displayName: profile?.display_name ?? user.email ?? "User",
        avatarUrl: profile?.avatar_url ?? null,
      }}
    >
      {children}
    </AppShell>
  );
}

// ─── App shell UI ────────────────────────────────────────────────
interface AppUser {
  id: string;
  email: string;
  displayName: string;
  avatarUrl: string | null;
}

function AppShell({
  user,
  children,
}: {
  user: AppUser | null;
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      {/* ── Top nav ── */}
      <header className="sticky top-0 z-30 border-b border-border bg-card/80 backdrop-blur-md">
        <div className="container-page flex h-14 items-center justify-between gap-4">
          {/* Logo */}
          <Link
            href="/trips"
            className="flex items-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded"
          >
            <MapPin
              size={22}
              strokeWidth={2}
              className="text-accent"
              aria-hidden="true"
            />
            <span className="font-heading text-lg font-bold text-foreground">
              Waypoint
            </span>
          </Link>

          {/* Right-side actions */}
          <div className="flex items-center gap-3">
            <ThemeToggle />
            {user && (
              <div className="flex items-center gap-2">
                <Avatar
                  src={user.avatarUrl}
                  alt={user.displayName}
                  size="sm"
                />
                <span className="hidden sm:block text-sm font-medium text-foreground">
                  {user.displayName}
                </span>
              </div>
            )}
            {/* Sign out — client nav component */}
            <AppNav />
          </div>
        </div>
      </header>

      {/* ── Page content ── */}
      <main className="flex-1 container-page py-8">{children}</main>
    </div>
  );
}
