// Invites Route Handler — server-only, uses SUPABASE_SECRET_KEY
// Built in Phase 4 — this file must NEVER import from client components
// or include any 'use client' directive.
import { NextResponse } from "next/server";

export async function POST() {
  // Placeholder — invite logic built in Phase 4
  return NextResponse.json({ message: "Invites endpoint — coming in Phase 4" });
}
