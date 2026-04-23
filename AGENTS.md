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

FAI = Freediving Association of India. The site is dark-themed, ocean/underwater aesthetic. Primary accent colour is `#00F0FF` (cyan). Background is `#060e1b`.

The site is **production-deployed** via `next start -p 8888`. After any change, a rebuild is required:
```bash
npm run build && npx next start -p 8888
```

---

## Database Schema (Supabase / PostgreSQL)

### `profiles`
```sql
id         uuid PRIMARY KEY REFERENCES auth.users
email      text
name       text
role       text CHECK (role = ANY (ARRAY[
             'member','leader','admin','president',
             'foundational_member','content_leader'
           ]))
created_at timestamptz DEFAULT now()
```

### `posts`
```sql
id               uuid PRIMARY KEY DEFAULT gen_random_uuid()
title            text NOT NULL
slug             text UNIQUE NOT NULL
meta_description text
content          text          -- Markdown
is_published     boolean DEFAULT false
author_id        uuid REFERENCES profiles
created_at       timestamptz DEFAULT now()
updated_at       timestamptz DEFAULT now()
```

### `polls`
```sql
id          uuid PRIMARY KEY DEFAULT gen_random_uuid()
title       text NOT NULL
description text
type        text CHECK (type IN ('poll','election'))
options     text[]
ends_at     timestamptz
created_by  uuid REFERENCES profiles
created_at  timestamptz DEFAULT now()
```

### `poll_votes`
```sql
id         uuid PRIMARY KEY DEFAULT gen_random_uuid()
poll_id    uuid REFERENCES polls ON DELETE CASCADE
voter_id   uuid REFERENCES profiles
choice     text
created_at timestamptz DEFAULT now()
UNIQUE (poll_id, voter_id)
```

### RLS summary
- `profiles`: authenticated users read all; write own row only
- `posts`: anyone reads published; `admin/president/content_leader` read all; `admin/president/content_leader` write
- `polls`: authenticated read all; `admin/president` write
- `poll_votes`: authenticated read all; `admin/president/foundational_member` insert own vote

---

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
| `#00F0FF` | Cyan | Primary accent, links, highlights |
| `#a3abbd` | Muted blue-grey | Secondary text |
| `#ff716c` | Coral | Errors, delete actions |
| `font-headline` | Display font | H1/H2, titles |
| `font-body` | Body font | Paragraphs, inputs |
| `font-label` | Label font | Caps labels, badges |

Common utility classes:
- `glass` — frosted glass card background
- `neon-border` — cyan glow border
- `btn-primary` — filled cyan button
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
7. **Supabase DDL via migration** — use the Supabase MCP `apply_migration` tool for schema changes, not raw SQL in components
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
