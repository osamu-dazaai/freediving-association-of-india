# FAI Website — Task Tracker

---

## Phase 1: Next.js & Tailwind Initialization ✅

### Task 1.1: Project Initialization ✅
Next.js 16.2.2 with App Router, React 19, TypeScript. Boilerplate cleaned.

### Task 1.2: Tailwind Configuration & Theme Design ✅
Tailwind v4 CSS-first config (`@theme` in `app/globals.css`). Full FAI ocean palette, Space Grotesk (headline) + Manrope (body) fonts via `next/font`.

### Task 1.3: Layout & Navigation Component ✅
`app/layout.tsx` wraps all pages with `AuthProvider` + `Navbar`. `components/Navbar.tsx` — sticky, backdrop-blur, responsive. Anchor links use `/#section` format. CMS link visible to admins only.

---

## Phase 2: Component Breakdown ✅

### Task 2.1: Hero Component ✅
`components/Hero.tsx` — depth counter, main title, Dive In CTA.

### Task 2.2: About & Team Components ✅
`components/About.tsx` (mission/vision stats) and `components/TeamGrid.tsx` (responsive 3-col grid, data-driven).

### Task 2.3: Dynamic Records Table ✅
`components/RecordsTable.tsx` — AIDA national records from `lib/data.ts`.

### Task 2.4: OceanCanvas (parallax + particles) ✅
`components/OceanCanvas.tsx` — Three.js WebGL particle system (20,000 particles), scroll-driven depth layers, CSS bubbles, depth gauge.

---

## Phase 3: Supabase Authentication ✅

### Task 3.1: Supabase Client & Auth Context ✅
`lib/supabaseClient.ts` lazy singleton. `context/AuthContext.tsx` — exposes `user`, `session`, `role` (fetched from `public.profiles`), `loading`, `signOut`.

### Task 3.2: Login & Signup Forms ✅
`app/login/page.tsx`, `app/signup/page.tsx` — signup collects `full_name`, passes as auth metadata; trigger inserts into `public.profiles`.

### Task 3.3: Conditional Navigation ✅
Navbar and Dashboard show role-appropriate links (CMS for admin, leaderboard/buddy for all authenticated).

---

## Phase 4: SEO-Optimised Blog (CMS) ✅

### Task 4.1: Blog Index Page ✅
`app/blog/page.tsx` — server component, fetches published posts, article card grid.

### Task 4.2: Dynamic Post Routing & Meta Tags ✅
`app/blog/[slug]/page.tsx` — `generateMetadata` injects `<title>` + Open Graph per post.

### Task 4.3: Legacy Write Form ✅
`app/admin/write/page.tsx` — superseded by the Phase 7 CMS.

---

## Phase 5: Community Features ✅

### Task 5.1: Supabase Database Setup ✅
Tables: `public.posts`, `public.instructors`, `public.profiles`, `public.community_records` with RLS.

### Task 5.2: Protected Dashboard ✅
`app/dashboard/page.tsx` — role-aware card grid.

### Task 5.3: Instructor & School Directory ✅
`app/directory/page.tsx` — grid + client-side filter by agency and location.

### Task 5.4: "Find a Buddy" Portal ✅
`app/community/buddies/page.tsx` — protected, lists opt-in profiles.

### Task 5.5: Recreational Leaderboard ✅
`components/CommunityLeaderboard.tsx` — top 10 per discipline; write access restricted to leader/admin.

---

## Phase 6: RBAC & Data Integrity ✅

### Task 6.1: Enforce Name Requirement ✅
`full_name TEXT NOT NULL DEFAULT ''` added to `public.profiles`. Auth trigger `handle_new_user()` auto-creates a profile row on signup, pulling `full_name` from auth metadata. Signup form requires full name before submission.

### Task 6.2: Implement Role-Based Access ✅
`role TEXT NOT NULL DEFAULT 'member' CHECK (role IN ('member','leader','admin'))` added to `public.profiles`. Roles assigned manually via Supabase. `AuthContext` fetches and exposes the role. Dashboard, Navbar, and Leaderboard all gate UI by role.

### Task 6.3: Secure the Leaderboard (RLS) ✅
`community_records` INSERT/UPDATE/DELETE restricted to users whose profile `role IN ('leader','admin')`. SELECT remains public. Leaderboard UI hides submission form from members; leaders/admins see add/edit/delete controls.

---

## Phase 7: Full CMS ✅

### Task 7.1: Database Schema ✅
`public.posts` extended with `author_id UUID REFERENCES profiles(id)` and `updated_at TIMESTAMPTZ` (auto-updated by trigger). `admin_write_posts` RLS policy restricts all writes to admin role.

### Task 7.2: CMS Dashboard (`/admin/cms`) ✅
`app/admin/cms/page.tsx` — admin-only, lists all posts with Published/Draft badge, Created/Updated dates, Edit and Delete actions. "New Post" button routes to editor.

### Task 7.3: Markdown Editor (`/admin/cms/write/[id]`) ✅
`app/admin/cms/write/[id]/page.tsx` — full-screen distraction-free editor:
- Title → auto-generates slug (manual override supported)
- Slug uniqueness check with inline warning
- Meta description with live 160-char counter
- Write / Preview tabs (`react-markdown` + `remark-gfm` + `@tailwindcss/typography` prose)
- Autosave (3-second debounce, skipped for new posts)
- Save Draft / Publish / Delete with confirmation

---

## Phase 8: Infrastructure & Testing ✅

### Task 8.1: Asset Smoke-Test Framework ✅
`scripts/test-assets.mjs` — page 200 checks, static asset hash verification, CSS token checks, content checks.
- `npm test` → localhost:3000
- `npm run test:prod` → `$FAI_PROD_URL` (defaults to https://freedivingindia.org)

### Task 8.2: Deployment ✅
Production build served by `next start` behind an HTTPS reverse proxy.

---

## Backlog

<!-- Add new tasks below this line -->
