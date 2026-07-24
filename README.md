# Waypoint — Collaborative Trip Planner

> **Plan trips together.** A real-time, visual itinerary builder with a drag-and-drop timeline, animated map routes, live budget tracking, and multi-user collaboration.

[![Next.js](https://img.shields.io/badge/Next.js_15-black?style=flat&logo=next.js)](https://nextjs.org)
[![TypeScript](https://img.shields.io/badge/TypeScript_5-3178C6?style=flat&logo=typescript&logoColor=white)](https://typescriptlang.org)
[![Supabase](https://img.shields.io/badge/Supabase-3ECF8E?style=flat&logo=supabase&logoColor=white)](https://supabase.com)
[![Vercel](https://img.shields.io/badge/Vercel-black?style=flat&logo=vercel)](https://vercel.com)

---

## Live Demo

🌐 **[get-waypoint.vercel.app](https://get-waypoint.vercel.app)**

Click **Try Demo** on the landing page to explore with a pre-seeded account — no sign-up required.

---

## Screenshots

| Landing Page | Drag-and-Drop Timeline | Animated Map Route |
|---|---|---|
| Hero with Three.js globe + scroll-driven route animation | Day-by-day card editor with GSAP reorder animations | MapLibre GL route drawn in real time as activities update |

---

## The Interesting Technical Challenge

### Last-Write-Wins Collaboration over Supabase Realtime

Building multi-user collaboration without a full CRDT implementation (which would be significant over-engineering for this scope) required a deliberate, defensible conflict resolution strategy.

**The problem:** Two users can simultaneously edit the same activity. Supabase Realtime broadcasts Postgres row changes to all connected clients, but there's no built-in merge — the client has to decide what to do when an incoming `UPDATE` conflicts with a local in-flight save.

**The solution:** Each activity row carries an `updated_at` timestamp that is set by a `BEFORE UPDATE` Postgres trigger (not the client). When an UPDATE arrives over the Realtime channel:

1. Compare the incoming row's `updated_at` with the local row's `updated_at`.
2. If the incoming timestamp is **older** than local (our edit landed in the DB first but the broadcast arrived late), silently discard the remote event — our version wins.
3. If the incoming timestamp is **newer**, replace the local row and show a non-blocking toast: *"Updated by [name]"* — so the user is never surprised by a silent overwrite.

This gives a predictable, interview-explainable answer to "how do you handle conflicts?" without the complexity of operational transformation or vector clocks. The tradeoff (two users editing the exact same field simultaneously may lose one change) is explicitly called out in code comments and is appropriate for a trip-planning tool where collaborative edits are typically on different activities, not the same field at the same instant.

The presence layer (Supabase Realtime Presence) shows who's currently on the page, reducing the chance of collision in the first place.

---

## Architecture

```
                         ┌─────────────────────────────────────────┐
                         │             Browser (Next.js 15)         │
                         │                                          │
                         │  App Router (RSC + Client Components)    │
                         │  ┌───────────┐  ┌──────────────────────┐│
                         │  │ Three.js  │  │ GSAP ScrollTrigger   ││
                         │  │ Hero Globe│  │ Landing animations   ││
                         │  └───────────┘  └──────────────────────┘│
                         │  ┌───────────┐  ┌──────────────────────┐│
                         │  │ @dnd-kit  │  │ MapLibre GL JS       ││
                         │  │ Timeline  │  │ Animated route map   ││
                         │  └───────────┘  └──────────────────────┘│
                         └────────┬────────────────┬────────────────┘
                                  │  HTTPS          │ WebSocket
                    ┌─────────────▼─────────────────▼──────────────┐
                    │                  Supabase                     │
                    │  ┌──────────┐  ┌──────────┐  ┌───────────┐  │
                    │  │ Postgres │  │   Auth   │  │ Realtime  │  │
                    │  │ (trips,  │  │ (JWT +   │  │ (Postgres │  │
                    │  │  days,   │  │  PKCE)   │  │  Changes  │  │
                    │  │ activities│  │          │  │ Presence) │  │
                    │  └──────────┘  └──────────┘  └───────────┘  │
                    └───────────────────────────────────────────────┘
                                          │
                    ┌─────────────────────▼─────────────────────────┐
                    │               MapTiler                         │
                    │    (Vector tile server for MapLibre GL)        │
                    └───────────────────────────────────────────────┘
```

---

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 15 (App Router, React Server Components) |
| Language | TypeScript 5 (strict mode) |
| Styling | Tailwind CSS 4 + semantic token design system |
| 3D / WebGL | Three.js via `@react-three/fiber` + `@react-three/drei` |
| Animations | GSAP 3 + ScrollTrigger (gated on `prefers-reduced-motion`) |
| Drag & Drop | `@dnd-kit/core` + `@dnd-kit/sortable` |
| Maps | MapLibre GL JS + MapTiler vector tiles |
| Backend | Supabase (Postgres, Auth PKCE, Realtime, Storage) |
| Deployment | Vercel (Edge middleware for auth, Speed Insights) |
| Testing | Vitest (unit) + Playwright (e2e smoke) |
| CI | GitHub Actions (lint → typecheck → unit → build → e2e) |

---

## Local Setup

### Prerequisites

- Node.js 20+
- A [Supabase](https://supabase.com) project
- A [MapTiler](https://maptiler.com) account (free tier works)

### Steps

```bash
# 1. Clone the repo
git clone https://github.com/x0911/waypoint.git
cd waypoint

# 2. Install dependencies
npm install

# 3. Configure environment variables
cp .env.example .env.local
# Edit .env.local — fill in your real values (never commit this file)
```

Open `.env.example` to see which variables are required:

```
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=
NEXT_PUBLIC_MAPTILER_KEY=
SUPABASE_SECRET_KEY=
SUPABASE_JWKS_URL=
```

> ⚠️ **Real credentials are never committed.** `.env.local` is in `.gitignore`. Only `.env.example` with empty placeholder values is tracked.

```bash
# 4. Run database migrations (in Supabase SQL editor or CLI)
# Apply the SQL from supabase/migrations/ in order

# 5. Start the dev server
npm run dev
# → http://localhost:3000
```

### Running Tests

```bash
npm test              # Vitest unit tests (fast, no browser)
npm run test:e2e      # Playwright smoke tests (requires running dev server)
npm run test:coverage # Vitest with v8 coverage report
```

---

## Project Structure

```
waypoint/
├── app/
│   ├── (app)/              # Authenticated routes (trips, dashboard)
│   ├── (auth)/             # Login, signup pages
│   ├── (marketing)/        # Landing page
│   └── t/[shareSlug]/      # Public read-only share view
├── components/
│   ├── features/
│   │   ├── budget/         # Budget rollup panel + utils
│   │   ├── collaboration/  # Presence avatars + live indicator
│   │   ├── landing/        # Three.js hero + scroll route
│   │   ├── map/            # MapLibre route map + layout
│   │   ├── sharing/        # Publish toggle
│   │   └── timeline/       # DnD itinerary editor
│   ├── theme/              # Theme toggle, provider
│   └── ui/                 # Button, Card, Badge, Modal, Toast, Input
├── hooks/                  # useRealtimeTrip, useTripPresence, useReducedMotion
├── lib/
│   ├── supabase/           # Client, server, types
│   └── validation/         # Zod schemas
├── supabase/migrations/    # Postgres schema + RLS policies
└── __tests__/
    ├── unit/               # Vitest unit tests
    └── e2e/                # Playwright smoke tests
```

---

## Key Design Decisions

- **No CRDT:** Last-write-wins with `updated_at` comparison. Simpler, explainable, appropriate for this domain.
- **SSR-first:** Trip editor data is fetched in Server Components and passed as props. Realtime updates are overlaid by client hooks.
- **Reduced motion everywhere:** Every GSAP animation (hero, scroll route, drag reorder, map line) is gated on `useReducedMotion()`. Three.js auto-rotation stops. CSS transitions are handled by `prefers-reduced-motion` in globals.css.
- **Semantic color tokens only:** No raw hex, no raw Tailwind palette classes anywhere in components. Every color goes through the design token layer in `tailwind.config.ts`.
- **Public repo safety:** Only `.env.example` (empty values) is committed. The CI pipeline uses stub env vars for the build step.

---

## License

MIT — see [LICENSE](./LICENSE)
