# Filantropy

A free, two-sided volunteer matching platform connecting people who want to volunteer with
people who need volunteer work done — built for QuantumHack (submit by Aug 24, 2026).

No payments, no commission. The name is "philanthropy."

## Status

| Piece | Status |
|---|---|
| Landing page (animated, scroll-driven) | ✅ Built |
| Auth (login / signup) | ✅ Built — restyled, and now correctly creates a `profiles` row |
| Supabase schema, RLS, matching function | ✅ Written — **still needs to be run against the live project** (see below) |
| Typed data-access layer (`src/lib/data/`) | ✅ Built |
| Browse & Search (`/browse`) | ✅ Built — search/radius/causes/sort synced to the URL |
| Opportunity Detail (`/opportunity/[id]`) | ✅ Built — Apply/Save, auth-aware |
| Dashboard | ✅ Built — stats, Upcoming, Saved, all live data |
| Matching survey / quiz (`/quiz`) | ✅ Built — feeds Browse's "Matched for you" sort and a dashboard archetype |
| Organization side ("post an opportunity") | ❌ Not started |
| Responsive / polish / deploy | ❌ Not started |

Everything above is on the `landing-and-app` branch/PR, not yet merged into `main`.

## Tech stack

- **Next.js 16** (App Router) + **React 19** + **TypeScript**
- **Tailwind v4** — note: `@theme` syntax in `globals.css`, not the old `@tailwind base/components/utilities` directives
- **Supabase** — Postgres + Auth. `@supabase/ssr` for server/middleware, `@supabase/supabase-js` client-side
- **motion** (Framer Motion) + **lenis** for the landing page's scroll animation
- **lucide-react** for icons

## Design direction

We're building **direction 1a** ("warm & community-driven") from the approved handoff —
cream/terracotta palette, Lora + Nunito Sans, full-pill buttons, flat 1px-bordered cards
(no shadows). See design tokens in `src/app/globals.css` under `@theme`.

Content is Nigeria-specific (Lagos/Abuja/Ibadan/Kaduna/Enugu) — that's the pitch angle,
not a placeholder choice. Don't swap it back to generic content.

## Setup

### 1. Install

```bash
npm install
```

### 2. Connect Supabase

If you already created a Supabase project for this:

1. Go to your project at [supabase.com](https://supabase.com) → **Project Settings → API**.
2. Copy the **Project URL** and the **anon / public** key (NOT the `service_role` key — never
   use that one client-side or commit it anywhere).
3. Create `.env.local` in the project root (this file is gitignored — every teammate needs
   their own copy, it never gets committed):

   ```
   NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
   ```

4. Run the schema. In the Supabase dashboard, go to **SQL Editor → New query**, and run these
   two files **in order** (paste contents, hit Run):
   - `supabase/migrations/0001_init.sql` — tables, RLS policies, the `nearby_opportunities()`
     matching function, the `decrement_spots()` function, and the 7 fixed causes.
   - `supabase/migrations/0002_seed_opportunities.sql` — demo data: 7 Nigerian orgs and 18
     opportunities across Lagos/Abuja/Ibadan/Kaduna/Enugu. Safe to re-run — it clears and
     re-inserts its own rows only.

   (No Supabase CLI needed for this — the SQL Editor is enough for what we need this week.)

5. `npm run dev` and confirm no "Missing Supabase environment variables" error.

If nobody's created a project yet: same steps, just start with "New Project" at supabase.com
first (free tier is plenty for this).

### 3. Run

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Project structure

```
src/
  app/
    page.tsx              landing page
    login/page.tsx        auth (Supabase email/password)
    dashboard/page.tsx     placeholder — needs real data wired in
  components/
    landing/               landing page sections (HeroStack, Marquee, ImpactCounters, ...)
  lib/
    supabase.ts             lazy Supabase client singleton — import getSupabaseClient(), not a top-level instance
    auth.ts                 getCurrentUser / logout / isAuthenticated
    data/                   typed query layer — opportunities.ts, applications.ts, profile.ts
                             UI should call these, never supabase-js directly
  middleware.ts              route guard — protects /dashboard/* and /profile/*
supabase/
  migrations/                 SQL, run manually via the Supabase SQL Editor (see above)
public/img/                    downloaded Nigerian stock photography used across the site
```

## Conventions

- **Never call Supabase directly from a component.** Add a function to `src/lib/data/` and
  call that instead — keeps the data layer swappable and typed.
- **Distance-based matching** is the core mechanic (mirrors the approved design). Use the
  `nearby_opportunities()` Postgres function via `getNearbyOpportunities()` rather than
  fetching everything and filtering client-side.
- Branch + PR into `main`, don't push straight to `main` — a few of us are touching this repo
  this week.
