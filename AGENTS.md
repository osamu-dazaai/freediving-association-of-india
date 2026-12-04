# AGENTS.md — AI Agent Contribution Guide

This file is for AI agents (Claude, Codex, Copilot, etc.) contributing to the FAI website. Read this before writing any code.

---

## Navbar Rules (STRICT)

The navbar is owner-approved. **Never add, remove, or reorder links in `components/Navbar.tsx` without explicit instruction.**

Approved desktop nav (do not change):
- Logged out: Abyss · Events · Records · Safety · Blog · Directory
- Logged in: Dashboard · Feed · Abyss · Events · Records · Safety · Blog · Directory · (CMS for admin only)

---

## Critical: This is Next.js 16 App Router

- **No Pages Router** — all pages live in `app/`, not `pages/`
- **No `getServerSideProps` / `getStaticProps`** — use React Server Components or `"use client"` + `useEffect`
- **File-based routing** — `app/foo/page.tsx` → `/foo`, `app/foo/[id]/page.tsx` → `/foo/:id`
- Check `node_modules/next/dist/docs/` if unsure about an API

---

## Project Context

FAI = Freediving Association of India. The site is dark-themed, ocean/underwater aesthetic. The accent is a calm sea blue, `var(--fai-accent)` (`rgba(var(--fai-accent-rgb), a)` for transparency), set once in `app/globals.css`. Background is `#060e1b`.

The site is **production-deployed** via `next start -p 8888`. After any change, a rebuild is required:
```bash
npm run build && npx next start -p 8888
```

---

## Database Schema (Supabase / PostgreSQL)

**Do not trust a schema written out by hand — read the migrations.**

| File | What it holds |
|------|---------------|
| `supabase/migrations/0001_baseline.sql` | Tables, defaults, constraints, functions, triggers, RLS policies and grants. Generated from the production catalogue by `scripts/dump-schema.mjs`; never hand-edited. |
| `supabase/migrations/0002_*.sql` onwards | Changes made since the baseline, each explaining why at the top. |
| `supabase/seed.sql` | Invented sample data for local work. |

There are 19 tables. Read the baseline rather than any hand-written summary.

`profiles.role` is one of: `member`, `leader`, `admin`, `president`,
`foundational_member`, `content_leader`, `instructor`.

Six tables hold personal data and are closed to anonymous reads: `profiles`,
`buddy_requests`, `course_registrations`, `course_waitlist`,
`event_registrations` and `notifications`. Other members' profiles are read
only through `public_profiles()`, which returns no email or role; a buddy's
email only through `my_buddy_requests()`, once the request is accepted; poll
totals only through `poll_tally()`, never individual ballots. `course_registrations` and
`course_waitlist` also carry a `cancel_token` that works as a bearer
credential. Never widen a policy on these without being asked.

Writes to the course sign-up tables go through `SECURITY DEFINER` functions
(`register_for_course`, `join_course_waitlist`, `cancel_by_token`), not direct
inserts.

## Auth & Roles

Auth state is provided by `context/AuthContext.tsx`:

```ts
const { user, loading, role } = useAuth();
// role: "member" | "leader" | "admin" | "president" | "foundational_member" | "content_leader" | null
```

**Always** check `loading` before acting on `user` or `role`. Guard pattern:
```ts
useEffect(() => {
  if (!loading && !user) router.push("/login");
  if (!loading && role && !canAccess) router.push("/dashboard");
}, [user, loading, role]);
```

Role gates:
```ts
const canCMS     = role === "admin" || role === "president" || role === "content_leader";
const canPublish = role === "admin" || role === "president";
const canAssembly = role === "admin" || role === "president" || role === "foundational_member";
```

---

## Supabase Client

```ts
import { supabase, isSupabaseConfigured } from "@/lib/supabaseClient";

// Always guard with isSupabaseConfigured before any query
if (!isSupabaseConfigured) return;
const { data, error } = await supabase.from("posts").select("*");
```

---

## Styling Conventions

| Token | Value | Use |
|-------|-------|-----|
| `#060e1b` | Dark navy | Page background |
| `var(--fai-accent)` | Calm sea blue | Accent, links, highlights. Never hardcode a hex; append alpha with `withAlpha()` from `lib/color.ts`, not `${color}30` |
| `#a3abbd` | Muted blue-grey | Secondary text |
| `#ff716c` | Coral | Errors, delete actions |
| `font-headline` | Display font | H1/H2, titles |
| `font-body` | Body font | Paragraphs, inputs |
| `font-label` | Label font | Caps labels, badges |

Common utility classes:
- `glass` — frosted glass card background
- `neon-border` — hairline card border
- `btn-primary` — filled accent button
- `btn-outline` — outlined button
- `fai-input` — styled input/textarea
- `card-hover` — hover lift effect

---

## Rules for Agents

1. **Read before editing** — always read a file before modifying it
2. **No new files unless necessary** — prefer editing existing files
3. **No design changes without asking** — visual/layout changes need explicit approval, even if incidental to a bug fix
4. **No secrets** — never hardcode API keys; use env vars via `process.env.NEXT_PUBLIC_*`
5. **Type safety** — no `any`; define interfaces for all data shapes
6. **Build must pass** — run `npm run build` mentally; fix type errors before finishing
7. **Schema changes are migration files** — add `supabase/migrations/NNNN_name.sql`; never edit the baseline, never put DDL in components. Contributors do not touch production; a maintainer applies merged migrations
8. **`isSupabaseConfigured` guard** — wrap every Supabase call
9. **Production rebuild required** — remind the user to rebuild after code changes since the site runs `next start`
10. **Keep files under 500 lines** — split into components if needed

---

## Key Files Reference

| File | Purpose |
|------|---------|
| `app/layout.tsx` | Root layout, metadata, font links |
| `app/globals.css` | Design tokens, global styles |
| `context/AuthContext.tsx` | Auth + role state (useAuth hook) |
| `lib/supabaseClient.ts` | Supabase client singleton |
| `components/OceanCanvas.tsx` | Three.js particle system (homepage) |
| `components/Navbar.tsx` | Site navigation |
| `app/admin/cms/page.tsx` | Blog post list |
| `app/admin/cms/write/[id]/page.tsx` | Blog post editor |
| `app/admin/ai-import/page.tsx` | AI article import tool |
| `app/assembly/page.tsx` | Polls & elections |
| `app/dashboard/page.tsx` | Member portal |
