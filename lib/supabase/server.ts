/**
 * Supabase Server Client
 *
 * !! SERVER-ONLY !! This file reads SUPABASE_SECRET_KEY.
 * Import it ONLY from:
 *   - Server Components
 *   - Route Handlers (app/api/[...]/route.ts)
 *   - Server Actions ('use server' files)
 *
 * NEVER import this file from a client component or any file
 * that contains a 'use client' directive.
 */
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import type { Database } from "./types";

/**
 * Creates a Supabase client for server-side usage with full cookie handling.
 * Must be called inside a request context (Server Component, Route Handler,
 * or Server Action).
 */
export async function createClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const secretKey = process.env.SUPABASE_SECRET_KEY;

  // Runtime guard — fail loudly rather than silently with wrong permissions
  if (!url) {
    throw new Error(
      "[Waypoint] NEXT_PUBLIC_SUPABASE_URL is not set. " +
        "Check your .env.local and Vercel dashboard."
    );
  }
  if (!secretKey) {
    throw new Error(
      "[Waypoint] SUPABASE_SECRET_KEY is not set. " +
        "This is a server-only variable — set it in .env.local and Vercel. " +
        "Never prefix it with NEXT_PUBLIC_."
    );
  }

  const cookieStore = await cookies();

  return createServerClient<Database>(url, secretKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, options)
          );
        } catch {
          // The `setAll` method is called from a Server Component.
          // This can be ignored if you have middleware refreshing user sessions.
        }
      },
    },
  });
}

/**
 * Creates a Supabase admin client for privileged server operations.
 * Used in Server Actions and Route Handlers that need to bypass RLS
 * (e.g., invite processing, cron jobs).
 *
 * This client bypasses Row Level Security — use with extreme care.
 */
export async function createAdminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const secretKey = process.env.SUPABASE_SECRET_KEY;

  if (!url || !secretKey) {
    throw new Error(
      "[Waypoint] Missing server Supabase env vars. " +
        "Required: NEXT_PUBLIC_SUPABASE_URL, SUPABASE_SECRET_KEY"
    );
  }

  // Admin client: no cookie handling, no session management
  // Only use when you intentionally want to bypass RLS
  const { createClient: createSupabaseClient } = await import(
    "@supabase/supabase-js"
  );
  return createSupabaseClient<Database>(url, secretKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}
