/**
 * Next.js Middleware — Phase 4
 *
 * Protects all routes under /(app) by checking for a valid Supabase session.
 * Uses @supabase/ssr cookie-based session refreshing.
 *
 * Public routes (no auth required):
 *   / (marketing)
 *   /login, /signup
 *   /t/[shareSlug]  (public trip view — additional RLS enforces is_public=true)
 *   /api/invites    (invite links must be accessible without a session)
 *
 * Protected routes (redirect to /login if no session):
 *   /trips/*
 */
import { createServerClient } from "@supabase/ssr";
import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";

// Routes accessible without authentication
const PUBLIC_ROUTES = new Set(["/", "/login", "/signup"]);
const PUBLIC_ROUTE_PREFIXES = ["/t/", "/api/"];

function isPublicRoute(pathname: string): boolean {
  if (PUBLIC_ROUTES.has(pathname)) return true;
  return PUBLIC_ROUTE_PREFIXES.some((prefix) => pathname.startsWith(prefix));
}

export async function middleware(request: NextRequest) {
  let response = NextResponse.next({
    request: {
      headers: request.headers,
    },
  });

  // IMPORTANT: use env var names from §4 exactly
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

  if (!supabaseUrl || !supabaseKey) {
    // Env vars not set — allow all requests through (local dev without .env.local)
    return response;
  }

  const supabase = createServerClient(supabaseUrl, supabaseKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) =>
          request.cookies.set(name, value)
        );
        response = NextResponse.next({
          request,
        });
        cookiesToSet.forEach(({ name, value, options }) =>
          response.cookies.set(name, value, options)
        );
      },
    },
  });

  // Refresh session if it's expiring — must be called before checking auth state
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { pathname } = request.nextUrl;

  // Redirect logged-in users away from auth pages
  if (user && (pathname === "/login" || pathname === "/signup")) {
    const url = request.nextUrl.clone();
    url.pathname = "/trips";
    return NextResponse.redirect(url);
  }

  // Protect app routes — redirect to login if not authenticated
  if (!user && !isPublicRoute(pathname)) {
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    // Preserve the intended destination for post-login redirect
    url.searchParams.set("next", pathname);
    return NextResponse.redirect(url);
  }

  return response;
}

// Run middleware on all routes except static assets and Next.js internals
export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|logo-light.svg|logo-dark.svg|.*\\.(?:png|jpg|jpeg|gif|svg|webp|ico)).*)",
  ],
};
