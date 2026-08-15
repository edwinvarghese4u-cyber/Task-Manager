# OnePoint — Task & Project Manager

Daily task and project management for the practice. See
[Requirement.md](Requirement.md) for source requirements and
[Implementation Plan.md](Implementation%20Plan.md) for the architecture,
data model, and phased build sequence this repo follows.

## Stack

Next.js (App Router) + TypeScript + Tailwind, Supabase (Postgres + Auth),
deployed on Vercel. See Implementation Plan.md > Stack for the full
rationale.

## Status

**Phase 1 in progress** — auth, roles, users, category→manager mapping.
See Implementation Plan.md > Build Sequence for what's next.

## Setup

1. **Create the Supabase project** — [supabase.com/dashboard](https://supabase.com/dashboard),
   new project, region **ap-south-1 (Mumbai)** (client financial data
   requirement — don't pick a different region).
2. **Run the migration** — Supabase Dashboard > SQL Editor, paste and run
   `supabase/migrations/0001_phase1_auth_roles.sql`. (Once the Supabase CLI
   is set up this becomes `supabase db push`; not required yet.)
3. **Environment variables** —
   ```
   cp .env.example .env.local
   ```
   Fill in from Project Settings > API: `NEXT_PUBLIC_SUPABASE_URL`,
   `NEXT_PUBLIC_SUPABASE_ANON_KEY`, and `SUPABASE_SERVICE_ROLE_KEY` (the
   service role key is server-only — never expose it to the browser, never
   commit it).
4. **Seed test accounts** —
   ```
   npm run seed:phase1
   ```
   Creates one account per role (partner, 2x manager, 2x employee, intern,
   hr) plus the category→manager map, so login can be verified before real
   staff data goes in during Phase 10. Prints each login code and the shared
   dev password.
5. **Run it** —
   ```
   npm run dev
   ```
   Open http://localhost:3000, sign in with e.g. `EMP-01` / the password
   the seed script printed.

## Auth notes

Supabase Auth requires an email. Staff log in with their **employee code**
(e.g. `EMP-001`) or a real email — `resolve_login_email` (in the migration)
resolves either to the underlying auth email server-side before signing in.
Onboarding (Phase 7) will create real accounts with synthetic
`<code>@onepoint.internal` addresses for staff with no email on file.

## Brand

Tokens extracted from `Brand Assets/OnePoint Design System.html` are wired
into `src/app/globals.css` (primary green `#7DC242`, status colors, Barlow
font). Flag anything that doesn't match your source design system.
# Task-Manager
