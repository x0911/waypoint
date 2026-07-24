"use client";

/**
 * LoginPage — Phase 4
 *
 * Email/password login + magic-link tab + 1-click demo login.
 * Wrapped in Suspense because of useSearchParams.
 */
import { AlertCircle, ArrowRight, KeyRound, Mail, MapPin } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { createClient } from "@/lib/supabase/client";
import { signInSchema } from "@/lib/validation/schemas";

// Opt out of static generation — requires runtime Supabase env vars
export const dynamic = "force-dynamic";

// Demo guest credentials (public — seeded account, intentionally weak)
const DEMO_EMAIL = "demo@waypoint.app";
const DEMO_PASSWORD = "demo1234";

// ─── Inner form ───────────────────────────────────────────────────
function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = searchParams.get("next") ?? "/trips";

  const [tab, setTab] = useState<"password" | "magic">("password");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [magicSent, setMagicSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [demoLoading, setDemoLoading] = useState(false);

  // Lazy-init client inside handlers to avoid module-level eval during SSR
  function getClient() {
    return createClient();
  }

  // ── Password sign-in ──────────────────────────────────────────
  async function handleSignIn(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    const result = signInSchema.safeParse({ email, password });
    if (!result.success) {
      setError(result.error.issues[0]?.message ?? "Invalid input");
      return;
    }

    setLoading(true);
    const supabase = getClient();
    const { error: authError } = await supabase.auth.signInWithPassword({
      email: result.data.email,
      password: result.data.password,
    });

    if (authError) {
      setError(authError.message);
      setLoading(false);
      return;
    }

    router.push(nextPath);
    router.refresh();
  }

  // ── Magic link ─────────────────────────────────────────────────
  async function handleMagicLink(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (!email.includes("@")) {
      setError("Please enter a valid email address");
      return;
    }

    setLoading(true);
    const supabase = getClient();
    const { error: authError } = await supabase.auth.signInWithOtp({ email });

    if (authError) {
      setError(authError.message);
      setLoading(false);
      return;
    }

    setMagicSent(true);
    setLoading(false);
  }

  // ── Demo login ─────────────────────────────────────────────────
  async function handleDemoLogin() {
    setError(null);
    setDemoLoading(true);

    const supabase = getClient();
    const { error: authError } = await supabase.auth.signInWithPassword({
      email: DEMO_EMAIL,
      password: DEMO_PASSWORD,
    });

    if (authError) {
      setError("Demo login failed — please try again.");
      setDemoLoading(false);
      return;
    }

    router.push("/trips");
    router.refresh();
  }

  return (
    <div className="w-full">
      {/* Logo */}
      <div className="flex justify-center mb-8">
        <Link href="/" className="flex items-center gap-2">
          <MapPin size={28} strokeWidth={2} className="text-accent" aria-hidden="true" />
          <span className="font-heading text-2xl font-bold text-foreground">Waypoint</span>
        </Link>
      </div>

      {/* Demo CTA */}
      <div className="mb-6 rounded-xl border border-primary/30 bg-primary/5 p-4">
        <p className="text-sm font-medium text-foreground mb-1">Just exploring?</p>
        <p className="text-xs text-muted mb-3">
          Skip the form — try the demo with a pre-populated Tokyo itinerary.
        </p>
        <Button
          variant="primary"
          size="sm"
          loading={demoLoading}
          onClick={handleDemoLogin}
          rightIcon={<ArrowRight size={14} strokeWidth={2} />}
          className="w-full"
          id="demo-login-btn"
        >
          Try the Demo
        </Button>
      </div>

      {/* Divider */}
      <div className="relative flex items-center gap-3 mb-6">
        <div className="h-px flex-1 bg-border" />
        <span className="text-xs text-muted">or sign in with email</span>
        <div className="h-px flex-1 bg-border" />
      </div>

      {/* Tab toggle */}
      <div className="flex rounded-lg border border-border bg-secondary p-1 mb-6">
        {(["password", "magic"] as const).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => { setTab(t); setError(null); setMagicSent(false); }}
            className={`flex-1 flex items-center justify-center gap-1.5 rounded py-1.5 text-xs font-medium transition-colors duration-micro ${
              tab === t
                ? "bg-card text-foreground shadow-sm"
                : "text-muted hover:text-foreground"
            }`}
            id={`tab-${t}`}
          >
            {t === "password"
              ? <><KeyRound size={13} strokeWidth={2} aria-hidden="true" /> Password</>
              : <><Mail size={13} strokeWidth={2} aria-hidden="true" /> Magic link</>
            }
          </button>
        ))}
      </div>

      {/* Error alert */}
      {error && (
        <div
          role="alert"
          className="mb-4 flex items-start gap-2 rounded-lg border border-error/30 bg-error/10 p-3 text-sm text-error"
        >
          <AlertCircle size={16} strokeWidth={2} className="mt-0.5 shrink-0" aria-hidden="true" />
          {error}
        </div>
      )}

      {/* Password form */}
      {tab === "password" && (
        <form onSubmit={handleSignIn} noValidate className="space-y-4">
          <Input
            id="email"
            label="Email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            leftIcon={<Mail size={16} strokeWidth={2} />}
            required
          />
          <Input
            id="password"
            label="Password"
            type="password"
            autoComplete="current-password"
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            leftIcon={<KeyRound size={16} strokeWidth={2} />}
            required
          />
          <Button
            type="submit"
            variant="primary"
            size="md"
            loading={loading}
            className="w-full"
            id="sign-in-btn"
          >
            Sign in
          </Button>
        </form>
      )}

      {/* Magic link form */}
      {tab === "magic" && !magicSent && (
        <form onSubmit={handleMagicLink} noValidate className="space-y-4">
          <Input
            id="magic-email"
            label="Email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            leftIcon={<Mail size={16} strokeWidth={2} />}
            helperText="We'll send a one-time sign-in link to this address."
            required
          />
          <Button
            type="submit"
            variant="primary"
            size="md"
            loading={loading}
            className="w-full"
            id="send-magic-link-btn"
          >
            Send magic link
          </Button>
        </form>
      )}

      {/* Magic link sent */}
      {tab === "magic" && magicSent && (
        <div className="rounded-xl border border-success/30 bg-success/10 p-4 text-center">
          <Mail size={24} strokeWidth={2} className="mx-auto mb-2 text-success" aria-hidden="true" />
          <p className="text-sm font-medium text-foreground">Check your email</p>
          <p className="mt-1 text-xs text-muted">
            A sign-in link was sent to <strong>{email}</strong>. It expires in 10 minutes.
          </p>
          <button
            type="button"
            onClick={() => { setMagicSent(false); setEmail(""); }}
            className="mt-3 text-xs text-primary hover:underline"
          >
            Try a different email
          </button>
        </div>
      )}

      {/* Sign up link */}
      <p className="mt-6 text-center text-sm text-muted">
        Don&apos;t have an account?{" "}
        <Link href="/signup" className="font-medium text-primary hover:underline">
          Sign up free
        </Link>
      </p>

      {/* Guest access */}
      <p className="mt-3 text-center text-xs text-muted">
        Just browsing?{" "}
        <button
          type="button"
          onClick={handleDemoLogin}
          disabled={demoLoading}
          className="font-medium text-muted hover:text-foreground underline underline-offset-2 transition-colors duration-micro disabled:opacity-50"
          id="continue-as-guest-btn"
        >
          Continue as guest
        </button>
      </p>
    </div>
  );
}

// ─── Page export ──────────────────────────────────────────────────
export default function LoginPage() {
  return (
    <Suspense fallback={<div className="h-96" />}>
      <LoginForm />
    </Suspense>
  );
}
