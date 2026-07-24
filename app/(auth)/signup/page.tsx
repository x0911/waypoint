"use client";

/**
 * SignupPage — Phase 4
 *
 * New account registration via email/password.
 * On success, auto-logs in and redirects to /trips.
 */
import { AlertCircle, KeyRound, Mail, MapPin, User } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { createClient } from "@/lib/supabase/client";
import { signUpSchema } from "@/lib/validation/schemas";

// Opt out of static generation — requires runtime Supabase env vars
export const dynamic = "force-dynamic";

export default function SignupPage() {
  const router = useRouter();
  const [displayName, setDisplayName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [globalError, setGlobalError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [verificationSent, setVerificationSent] = useState(false);

  async function handleSignUp(e: React.FormEvent) {
    e.preventDefault();
    setFieldErrors({});
    setGlobalError(null);

    const result = signUpSchema.safeParse({ email, password, display_name: displayName });
    if (!result.success) {
      const errors: Record<string, string> = {};
      for (const issue of result.error.issues) {
        const field = issue.path[0] as string;
        errors[field] = issue.message;
      }
      setFieldErrors(errors);
      return;
    }

    setLoading(true);
    const supabase = createClient();
    const { error: authError } = await supabase.auth.signUp({
      email: result.data.email,
      password: result.data.password,
      options: {
        data: { display_name: result.data.display_name },
        emailRedirectTo: `${window.location.origin}/trips`,
      },
    });

    if (authError) {
      setGlobalError(authError.message);
      setLoading(false);
      return;
    }

    setVerificationSent(true);
    setLoading(false);

    // If email confirmation is disabled in Supabase, redirect immediately
    setTimeout(() => {
      router.push("/trips");
      router.refresh();
    }, 3000);
  }

  if (verificationSent) {
    return (
      <div className="w-full text-center">
        <div className="flex justify-center mb-8">
          <Link href="/" className="flex items-center gap-2">
            <MapPin size={28} strokeWidth={2} className="text-accent" aria-hidden="true" />
            <span className="font-heading text-2xl font-bold text-foreground">Waypoint</span>
          </Link>
        </div>
        <div className="rounded-xl border border-success/30 bg-success/10 p-6">
          <Mail size={32} strokeWidth={2} className="mx-auto mb-3 text-success" aria-hidden="true" />
          <h1 className="font-heading text-xl font-bold text-foreground mb-2">Almost there!</h1>
          <p className="text-sm text-muted mb-1">
            We sent a confirmation link to{" "}
            <strong className="text-foreground">{email}</strong>.
          </p>
          <p className="text-xs text-muted">
            Check your email and click the link to activate your account. Redirecting you now&hellip;
          </p>
        </div>
      </div>
    );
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

      <div className="text-center mb-8">
        <h1 className="font-heading text-2xl font-bold text-foreground">
          Create your account
        </h1>
        <p className="text-sm text-muted mt-2">
          Free during early access &mdash; no credit card needed.
        </p>
      </div>

      {/* Global error */}
      {globalError && (
        <div
          role="alert"
          className="mb-4 flex items-start gap-2 rounded-lg border border-error/30 bg-error/10 p-3 text-sm text-error"
        >
          <AlertCircle size={16} strokeWidth={2} className="mt-0.5 shrink-0" aria-hidden="true" />
          {globalError}
        </div>
      )}

      <form onSubmit={handleSignUp} noValidate className="space-y-4">
        <Input
          id="display-name"
          label="Display name"
          type="text"
          autoComplete="name"
          placeholder="Alice Smith"
          value={displayName}
          onChange={(e) => setDisplayName(e.target.value)}
          leftIcon={<User size={16} strokeWidth={2} />}
          error={fieldErrors["display_name"]}
          required
        />
        <Input
          id="signup-email"
          label="Email"
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          leftIcon={<Mail size={16} strokeWidth={2} />}
          error={fieldErrors["email"]}
          required
        />
        <Input
          id="signup-password"
          label="Password"
          type="password"
          autoComplete="new-password"
          placeholder="Min. 8 characters"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          leftIcon={<KeyRound size={16} strokeWidth={2} />}
          error={fieldErrors["password"]}
          helperText="At least 8 characters."
          required
        />
        <Button
          type="submit"
          variant="primary"
          size="md"
          loading={loading}
          className="w-full"
          id="sign-up-btn"
        >
          Create account
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-muted">
        Already have an account?{" "}
        <Link href="/login" className="font-medium text-primary hover:underline">
          Sign in
        </Link>
      </p>
    </div>
  );
}
