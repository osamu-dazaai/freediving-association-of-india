# FAI Website — Task Tracker

---

## Phase 1: Next.js & Tailwind Initialization ✅

### Task 1.1: Project Initialization ✅
Next.js 16.2.2 with App Router, React 19, TypeScript. Boilerplate cleaned.

### Task 1.2: Tailwind Configuration & Theme Design ✅
Tailwind v4 CSS-first config (`@theme` in `app/globals.css`). Full FAI ocean palette, Space Grotesk (headline) + Manrope (body) fonts via `next/font`.

### Task 1.3: Layout & Navigation Component ✅
`app/layout.tsx` wraps all pages with `AuthProvider` + `Navbar`. `components/Navbar.tsx` — sticky, backdrop-blur, responsive. Anchor links correctly use `/#section` format so they work from any page.

---

## Phase 2: Component Breakdown ✅

### Task 2.1: Hero Component ✅
`components/Hero.tsx` — depth counter, main title, Dive In CTA. Scroll-driven depth readout handled by `OceanCanvas`.

### Task 2.2: About & Team Components ✅
`components/About.tsx` (mission/vision stats) and `components/TeamGrid.tsx` (responsive 3-col grid, data-driven).

### Task 2.3: Dynamic Records Table ✅
`components/RecordsTable.tsx` — AIDA national records from `lib/data.ts`, Tailwind-styled rows.

### Task 2.4: OceanCanvas (parallax + particles) ✅
`components/OceanCanvas.tsx` — scroll-driven depth layers (base, caustics, bloom, abyss), Three.js WebGL particle system (20,000 particles, additive blending, scroll-reactive plate formation), CSS bubble animations, depth gauge. Dive rope line removed.

---

## Phase 3: Supabase Authentication ✅

### Task 3.1: Supabase Client & Auth Context ✅
`lib/supabaseClient.ts` — lazy singleton, graceful no-config fallback. `context/AuthContext.tsx` — global session provider.

### Task 3.2: Login & Signup Forms ✅
`app/login/page.tsx`, `app/signup/page.tsx` — dark-themed forms, Supabase email/password auth.

### Task 3.3: Conditional Navigation ✅
Navbar consumes `AuthContext` — shows Dashboard + Logout when signed in, Login + Dive In when signed out.

---

## Phase 4: SEO-Optimised Blog (CMS) ✅

### Task 4.1: Blog Index Page ✅
`app/blog/page.tsx` — server component, fetches `public.posts` (published only), article card grid.

### Task 4.2: Dynamic Post Routing & Meta Tags ✅
`app/blog/[slug]/page.tsx` — server-side Supabase fetch, `generateMetadata` injects `<title>` + Open Graph tags per post.

### Task 4.3: Secure CMS Form ✅
`app/admin/write/page.tsx` — protected (auth-gated), fields for title/slug/meta/markdown, inserts to `public.posts`.

---

## Phase 5: Community Features ✅

### Task 5.1: Supabase Database Setup ✅
Tables created with RLS policies:
- `public.posts` — blog CMS (public read published, auth write)
- `public.instructors` — directory (public read, auth write)
- `public.profiles` — buddy finder (auth only, own-row write)
- `public.community_records` — leaderboard (public read, auth insert/delete own)

### Task 5.2: Protected Dashboard ✅
`app/dashboard/page.tsx` — auth-gated user dashboard.

### Task 5.3: Instructor & School Directory ✅
`app/directory/page.tsx` — fetches `public.instructors`, responsive grid, client-side filter by agency and location.

### Task 5.4: "Find a Buddy" Portal ✅
`app/community/buddies/page.tsx` — protected route, lists profiles with `looking_for_buddy = true`, connect request UI.

### Task 5.5: Recreational Leaderboard ✅
`components/CommunityLeaderboard.tsx` + `app/community/leaderboard/page.tsx` — top 10 per discipline (STA/DYN/DNF), PB submission form for authenticated users.

---

## Phase 6: Infrastructure & Testing ✅

### Task 6.1: Asset Smoke-Test Framework ✅
`scripts/test-assets.mjs` — verifies page HTTP 200s, all `/_next/static/` asset hashes load, CSS contains required tokens, homepage content present.
- `npm test` → localhost:8888
- `npm run test:prod` → 37.27.201.10

### Task 6.2: Deployment ✅
Nginx proxies `freedivingassociation.org`, `freedivingassociationofindia.org`, `37.27.201.10` → port 8888. Next.js production server (`next start`).

---

## Backlog

<!-- Add new tasks below this line -->
