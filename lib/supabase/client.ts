/**
 * Supabase Browser Client
 *
 * Uses the NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY (new key system).
 * This client is safe for use in client components and server components
 * that do NOT need elevated privileges.
 *
 * Never import SUPABASE_SECRET_KEY here — this file is a client boundary.
 */
import { createBrowserClient } from "@supabase/ssr";
import type { Database } from "./types";

export function createClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

  if (!url || !key) {
    throw new Error(
      "Missing Supabase environment variables. " +
        "Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY " +
        "in your .env.local (see .env.example for reference)."
    );
  }

  return createBrowserClient<Database>(url, key);
}
