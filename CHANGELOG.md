# Changelog — Freediving Association of India

All notable changes to freedivingindia.org.

---

## [2026-04-24] — Sprints 37–39: Weight Calculator, Spearfishing Guide, Underwater Photography Guide

### Added
- **`/tools/weight-calculator`** — Interactive ballast weight calculator: inputs for body weight (kg), wetsuit thickness (0/1.5/3/5/7mm), neoprene material (Standard/Yamamoto), and water type (Salt/Brackish/Fresh). Calculates recommended ballast with min/max range and a per-factor breakdown. Wetsuit thickness guide table for all 5 Indian dive sites (Andaman, Lakshadweep, Pondicherry, Netrani, Bhogwe) with water temperature ranges. Neoprene vs Yamamoto comparison card. Three weighting tips cards (neutral at 10m, never over-weight, 0.5 kg increments). FAQPage JSON-LD (6 questions). Added to /tools hub and sitemap.
- **`/learn/spearfishing`** — Comprehensive spearfishing guide for India (7 sections): Wildlife Protection Act 1972 legal framework, Marine Protected Areas summary, scuba ban, fully-protected species table (8 species with legal citation), ethical guidelines (6 principles: one-shot rule, size limits, reef respect, no invasive exceptions, violation reporting, photography first), gear overview (6 items with cost ranges in INR), 4 hunting techniques (Ambush/Stalking/Burley/Blue Water with difficulty levels), 5-location guide with legal status badges, 8 safety rules, 6 target species (legal) with ID notes. Legal warning banner. FAQPage + Article JSON-LD. Cross-linked from /learn. Added to sitemap.
- **`/learn/underwater-photography`** — Full underwater photography guide for freedivers (6 sections): 3-tier camera system guide (action cam / compact / mirrorless with pros, cons, INR cost ranges), camera settings reference table (shutter, aperture, ISO, white balance, drive mode, AF), breath-control technique section (photographer's paradox + 5 shooting tips), 6 composition techniques (rule of thirds, shoot upward, get close, incorporate human, silhouettes, patience), 6-step post-processing workflow (white balance, clarity/dehaze, HSL reds, backscatter healing, selective sharpening, export), 5-location guide with visibility ratings and 5-star photo quality score. FAQPage + Article JSON-LD (8 questions). Cross-linked from /learn. Added to sitemap.

### Changed
- **`/tools/page.tsx`** — Added Weight & Wetsuit Calculator card (cyan-2 accent)
- **`/learn/page.tsx`** — Added Spearfishing Guide and Underwater Photography links to CTA resource list
- **`app/sitemap.ts`** — Added /tools/weight-calculator, /learn/spearfishing, /learn/underwater-photography

---

## [2026-04-24] — Sprints 34–36: Breath-Hold Tracker, Mental Training Guide, Season Planner

### Added
- **`/tools/breath-hold-tracker`** — localStorage static apnea session logger: log date, hold time (mm:ss), rest duration, and notes; stats strip (PB, session count, 7-day average, recent trend vs previous 7 sessions); pure SVG sparkline chart of last 20 sessions with area fill; PB badge on table rows; CSV export; safety reminder linking to /safety. Added to /tools hub and sitemap.
- **`/learn/mental-training`** — Comprehensive freediving psychology guide: why mental training matters (70–80% of advanced performance), 6-step pre-dive relaxation protocol (body scan, slow breathing, visualization sequence), three visualization techniques (internal/external/outcome) with a full descent script, panic cycle vs. relaxation cycle comparison, equalization anxiety reframing with 4 actionable techniques, competition & performance mindset (OT ritual, process goals, arousal reframing), 6 daily practice cards (meditation, PMR, yoga nidra, box breathing, journalling, dry static). FAQPage + Article JSON-LD. Cross-linked from /training CTA and /learn resources grid. Added to sitemap.
- **`/plan`** — India Freediving Season Planner: month-by-month colour-coded condition grid (Best/Good/Fair/Avoid) for all 5 locations (Andaman, Bhogwe, Netrani, Lakshadweep, Pondicherry); per-cell tooltips with water temp and visibility; "Best season" callout per location with contextual explanation; 12×5 summary table for at-a-glance month planning; packing guide by season (peak/shoulder/monsoon); 8-question FAQPage JSON-LD. Added to footer, sitemap, /locations CTA, and /courses CTA.

### Changed
- **`/tools/page.tsx`** — added Breath-Hold Tracker card (amber accent)
- **`/learn/page.tsx`** — added Mental Training Guide link to resources section
- **`/training/page.tsx`** — added Mental Training link to CTA
- **`/locations/page.tsx`** — added Season Planner link to CTA
- **`/courses/page.tsx`** — added Season Planner link to CTA
- **`components/Footer.tsx`** — added Season Planner link
- **`app/sitemap.ts`** — added /tools/breath-hold-tracker, /learn/mental-training, /plan

---

## [2026-04-24] — Sprints 31–33: FAQ Hub, Safety Checklist Tool, Certification Path Guide

### Added
- **`/faq`** — Comprehensive 40+ question FAQ hub across 6 categories (Getting Started, Courses & Certification, Safety, Gear, Locations, Training). Client-side accordion component (`FaqAccordion.tsx`). Full FAQPage JSON-LD with all questions for Google rich results. Linked from /learn CTA and footer.
- **`/tools/safety-checklist`** — Interactive pre-dive safety checklist tool: 5 categories (Buddy & Supervision, Conditions Assessment, Personal Readiness, Gear Check, Emergency Preparedness), 37 items with Critical/Important/Recommended risk badges. Sticky readiness status strip (colour-coded: Not Safe / Almost Ready / Ready). localStorage persistence, per-category reset, Reset All, and Print button. Print-friendly CSS layout with hidden controls. Added to /tools hub and sitemap.
- **`/learn/certification`** — Visual certification path guide: full AIDA 1★–4★ and Molchanovs Wave 1–4 breakdowns (prerequisites, skills taught, depth limit, INR cost range, duration, best-for blurb). Agency comparison table (AIDA vs Molchanovs vs SSI/PADI) across 6 dimensions. India-specific location cards (Andamans, Bhogwe, Pondicherry). 8-question FAQ with HowTo + FAQPage JSON-LD. Cross-linked from /courses CTA and /learn CTA.

### Changed
- **Footer** — added FAQ link
- **Sitemap** — added /faq, /tools/safety-checklist, /learn/certification

---

## [2026-04-23] — Sprints 28–30: Physiology Guide, Dive Log Tool, Rescue Guide

### Added
- **`/learn/physiology`** — Comprehensive freediving physiology guide: Mammalian Dive Reflex (bradycardia, peripheral vasoconstriction, spleen contraction), Blood Shift mechanics, Lung Compression with Boyle's Law depth table (surface → 70m), Hypoxia & Blackout section (why blackout happens on ascent, LMC vs BO cards), 7-zone Depth Zone Table (0–100m with risk ratings), Training Adaptations section (6 adaptations with timeline estimates), 8-question FAQ, FAQPage + Article JSON-LD. Added to /learn CTA links and sitemap.
- **`/tools/dive-log`** — Browser-based dive logger (localStorage, no account needed): add-dive form with date, depth, duration (mm:ss), discipline (11 options), location, conditions, notes; reverse-chronological dive table with per-row delete; stats strip (total dives, deepest, longest hold, discipline count); personal bests per discipline; notes panel for dives with notes; CSV export via client-side blob download. Added to /tools hub and sitemap.
- **`/learn/rescue`** — Definitive in-water rescue guide: LMC vs Blackout identification table (7 comparative rows), 7-step rescue procedure with icons, buddy roles (in-water + surface), 6 emergency scenarios with severity ratings and specific responses, CPR quick reference (rate/depth/ratio), 7-question FAQ. FAQPage + Article JSON-LD. Cross-linked from /safety CTA and /learn links. Added to sitemap.

---

## [2026-04-23] — Sprint 27: Public Member Profiles + Community Discovery

### Added
- **`/members/[id]`** — auth-gated public member profile page: name, location, bio, certifications, discipline PBs grid (colour-coded per discipline), total logged PBs badge, "Connect as Buddy" button (3 states: connect / request sent / already connected), "Edit Profile" link when viewing own profile, 404-style not-found card for private/missing profiles
- **Community stats banner** on `/community/leaderboard` — 3-stat glass strip showing total members registered, total PBs logged, and top discipline by entry count (aggregate queries on `profiles` + `pb_history` + `community_records`)
- **PB count badges** on Find-a-Buddy "Available Divers" cards — count sourced from `pb_history`, shown for both available divers and connected buddies
- **Public profile toggle** on `/profile` — toggle switch ("Make my profile publicly visible") stored as `is_public` in `profiles`; fetched and saved alongside other profile fields
- **Leaderboard entry links** — each diver name in the community leaderboard now links to `/members/{user_id}`
- **Sitemap** — `/members` and `/marine-life` added to static routes

---

## [2026-04-23] — Sprint 26: Blog Experience Enhancement

### Added
- **Reading time** — `readingTime()` utility added to `lib/staticPosts.ts`; shown on every post card on `/blog` and in the post header on `/blog/[slug]`
- **Category filter tabs** — `/blog` now shows "All / Technique / Destinations / Gear / Training / Certification" filter tabs powered by `BlogFilterClient.tsx`; each static post assigned a category
- **Sticky Table of Contents** — `/blog/[slug]` shows a sticky ToC sidebar (desktop only) auto-generated from `##` and `###` headings when 3+ headings are present; heading anchors injected via custom ReactMarkdown components
- **Related Articles** — 3 related post cards at the bottom of every blog post, matched by same category first, then any other posts
- **Share buttons** — copy-link (clipboard) + WhatsApp share buttons below each blog post via `BlogShareButtons.tsx`
- **CMS meta_description warning** — `/admin/cms` now fetches `meta_description` and shows an amber "No SEO desc" badge for posts missing it

---

## [2026-04-23] — Sprint 25: UI Consistency Pass

### Changed
- **Headers** — standardised `tracking-[0.3em]` supertitle + `text-5xl md:text-7xl font-black tracking-tighter text-on-surface leading-none` h1 + `text-xl text-on-surface-variant` subtitle pattern across `/gear`, `/training`, `/learn/nutrition`, `/competitions`, `/glossary`, `/records`
- **Scroll-reveal** — added `<ScrollReveal />` and `.reveal` classes to all major sections on `/gear`, `/training`, `/learn/nutrition`, `/competitions`
- **CTA sections** — standardised glass neon-border CTA section on `/glossary` (was an unstyled link block); `/competitions` bottom CTA now uses a full glass card with three links
- **Button classes** — `CompetitionsClient` updated from `btn-primary`/`btn-outline` → `fai-btn`/`fai-btn-ghost` to match all other public pages
- **Events empty state** — rearranged `/events` empty state: interest registration CTA ("Be First to Know") now appears above the fold, with a compact calendar-notice below; form anchor `#register-form` added
- **Records depth counter** — decorative animated `−73m` depth badge added to `/records` header with `depth-pulse` CSS animation (pulsing glow ring)
- **`/dive` audit** — confirmed consistent with immersive-experience pattern (no standard header needed)

---

## [2026-04-23] — Sprints 21–23: Gear Guide, Training Plans, Nutrition Guide

### Added
- **`/gear`** — Comprehensive freediving gear buyer's guide: 6 categories (Masks, Fins, Wetsuits, Dive Computers, Weight Systems, Safety Gear), 3 budget tiers per category with INR prices, buying tips, FAQ, FAQPage + ItemList JSON-LD
- **`/training`** — Structured training plans and drills library: 4-week beginner programme, CO₂ tolerance tables (beginner/intermediate/advanced), O₂ training tables, 6 dry drills (breathwork, Frenzel, yoga), safety checklist, HowTo + FAQPage JSON-LD
- **`/learn/nutrition`** — Pre-dive nutrition, hydration, and post-dive recovery guide for Indian freedivers: timing guide (3h/1h/30min windows), foods to avoid (6 categories with explanations), India-specific foods (8 entries), post-dive recovery protocol, FAQPage JSON-LD

### Changed
- **Sitemap** — Added `/gear`, `/training`, `/learn/nutrition` routes
- **Footer** — Added Training and Nutrition links
- **Mobile sidebar (Navbar)** — Added Gear Guide and Training links
- **`/courses`** — CTA section now cross-links to `/gear`
- **`/learn`** — CTA section now cross-links to `/gear` and `/learn/nutrition`
- **`/tools`** — Cross-link to `/training` added in the tools hub
- **`/safety`** — CTA section now cross-links to `/learn/nutrition`

---

## [2026-04-23] — Sprint 24: Content Cleanup + Events Admin

### Fixed
- **Marine Life page** restored — was accidentally overwritten with a redirect to /blog; now correctly renders `MarineLifeClient` with 24 species cards
- **Whale shark mentions removed** from 3 Supabase blog posts (`scuba-diving-vs-freediving-india`, `freediving-andaman-islands-india`, `aida-vs-molchanov-vs-padi-vs-ssi-freediving-india`) and Bhogwe location description

### Changed (Goa → Bhogwe across the site)
- **`/courses`** — Goa location card replaced with Bhogwe (Divers of Vingoria); FAQ answers updated
- **`/learn`** — Goa location and school recommendations replaced with Bhogwe / Konkan coast
- **`/locations`** — Bhogwe description no longer mentions whale sharks
- **`/locations/bhogwe`** — Course recommendation changed from "complete AIDA in Goa" to Andamans/Pondicherry

### Added
- **`/admin/events`** — Admin-only events management page: list all events with status badges, create/edit modal, delete with confirmation. Accessible to admin and president roles
- **Dashboard** — "Manage Events" card added to admin/president Overview section
- **Footer** — Added `/courses`, `/gear`, `/tools`, `/competitions`; links reordered by user journey

---

## [2026-04-23] — Sprints 18–20: Marine Life + Equalisation Guide + Competition Calendar

### Added (Sprint 18 — Marine Life Guide)
- **`/marine-life`** page: 24 species cards covering Indian freediving wildlife — turtles, rays, sharks, dolphins, cephalopods and more
- **Region filter tabs** (All / Andaman / Goa / Lakshadweep / Netrani / Pondicherry) — client-side, instant filtering
- **Depth range + best season badges** on every species card; rarity indicator (Common / Occasional / Rare)
- **Diver tips** per species — approach guidance, safety notes, photography tips
- **`MarineLifeClient`** component (client, split from server page to stay ≤500 lines)
- **ItemList + Thing JSON-LD** targeting "marine life freediving india" keyword cluster
- **Marine Life** added to desktop nav, mobile sidebar, and footer
- **Cross-link** "Full species guide →" added to every location's Marine Life section
- **Sitemap** updated with /marine-life

### Added (Sprint 19 — Equalisation Interactive Guide)
- **`/learn/equalisation`**: complete technique guide — Valsalva, Frenzel, Mouthfill, BTV
- **Technique comparison table**: depth limit, learning curve, ease, typical users — all 4 techniques
- **Technique detail cards** with how-to explanation and depth/limitation notes
- **5-Phase Frenzel learning programme** with timeline, daily drill descriptions, and progression milestones
- **"When NOT to Dive" warning section** — contraindications clearly listed
- **Interactive Troubleshooter**: decision-tree UI (client component) with 11 nodes covering all common failure modes
- **FAQPage + HowTo JSON-LD** for "valsalva vs frenzel", "how to equalize freediving" keyword cluster
- **`EqualisationClient`** component split from server page
- **Cross-link** added to /learn page CTA section
- **Sitemap** updated with /learn/equalisation

### Added (Sprint 20 — Competition Calendar + Results Archive)
- **`/competitions`** page: 6 upcoming 2026 events with date, location, disciplines, registration status badges
- **Past results archive**: National Championship podium data 2022–2025, filterable by year
- **Tab UI**: Upcoming / Past Results with year filter buttons on results tab
- **Register Interest CTA** linking to /events
- **SportsEvent + ItemList JSON-LD** for upcoming competitions — eligible for Google rich event results
- **`CompetitionsClient`** component (client, filter state)
- **Competitions** added to mobile sidebar and footer
- **Sitemap** updated with /competitions

---

## [2026-04-23] — Sprints 12–14: Static Blog + Courses + Tools

### Added (Sprint 12 — Static Blog Articles)
- **`lib/staticPosts.ts`**: 5 SEO-targeted static articles — Andaman Islands guide, Frenzel vs Valsalva equalization, AIDA 2 India, freediving vs scuba, top 5 fins for beginners
- **Blog index** always shows static articles (no Supabase required); Supabase CMS posts appear in a separate section beneath
- **Blog slug page**: resolves static posts first, then falls back to Supabase; `generateStaticParams` pre-renders all 5 articles as SSG; Article JSON-LD added
- **Sitemap**: 5 static blog post routes added

### Added (Sprint 13 — Freediving Courses Guide)
- **`/courses`** page: compare AIDA 1★–4★ and Molchanovs Wave 1–2 with prerequisites, skills covered, certification requirements, INR cost ranges, and best-for notes
- **Where to train** section: Andaman (premier), Goa (accessible), Pondicherry (beginner-friendly)
- **ItemList + FAQPage JSON-LD** for course comparison rich results
- **Courses** added to desktop nav and mobile sidebar; sitemap updated

### Added (Sprint 14 — Tools Hub + Depth Calculator)
- **`/tools`** index page: hub listing all tools with icons and descriptions
- **`/tools/depth-calculator`**: interactive client-side calculator — depth unit conversion (m/ft/msw), absolute pressure (ATM/bar/PSI), lung volume compression via Boyle's law, blood shift indicator, squeeze risk (low/moderate/high), reference table for key freediving depths (0–40m)
- **FAQPage JSON-LD** on depth calculator targeting "pressure at depth", "lung squeeze freediving" keywords
- **Navbar** 'Tools' link now points to /tools hub; mobile sidebar adds Tools hub + Depth Calculator
- **Sitemap** updated with /tools and /tools/depth-calculator routes

---

## [2026-04-23] — Sprints 10–11: Performance + UI Polish

### Added (Sprint 10 — Performance + Core Web Vitals)
- **OceanCanvas mobile optimisation**: reduced particle count from 20 000 → 4 000 on screens ≤768 px; pixel ratio capped at 1 on mobile; antialiasing disabled on mobile; bubble count halved
- **Dynamic code splitting**: `OceanCanvas` and `Events` loaded via `next/dynamic` to split Three.js from the main bundle
- **Viewport export**: explicit `Viewport` metadata object (`themeColor`, `device-width`, `initialScale`) added to root layout
- **DNS prefetch**: `dns-prefetch` hint for `fonts.googleapis.com` added to `<head>`
- **touch-action: manipulation** applied globally to `a`, `button`, `[role="button"]` — eliminates 300 ms tap delay on iOS
- **CLS fix**: `#hero` gets `min-height: 100svh` to reserve hero space before JS loads
- **Default OG image**: `og:image` metadata pointing to `/og-default.png` added to root layout

### Added (Sprint 11 — UI Polish)
- **ScrollReveal component** (`components/ScrollReveal.tsx`): lightweight client component that wires up the `.reveal` scroll trigger on pages that don't have `OceanCanvas`
- **Scroll-reveal on location pages**: all major sections (`/locations/[slug]`) now animate in with `.reveal` classes via `ScrollReveal`
- **ScrollReveal on `/records`**: milestones and table sections now animate on scroll
- **BackToTop button** (`components/BackToTop.tsx`): fixed cyan button appears after 400 px scroll on all pages; smooth scroll back to top
- **Footer redesign**: replaced placeholder `#` links with real routes — Learn, Locations, Events, Records, Glossary, Breathing Tables, Blog, Directory, Dive Safety; layout updated to `items-start` for multi-row wrapping
- **RecordsTable mobile stacked layout**: on `sm` breakpoints the table switches to a 2-column card (discipline + holder on the left, record value on the right), eliminating horizontal overflow
- **`fai-btn` CSS class**: primary action button class added to `globals.css` (used in location page CTAs)
- **`fai-btn-ghost` CSS class**: ghost variant added to `globals.css`

---

## [2026-04-22] — Sprints 7–9 + Bug Fixes

### Fixed
- **Profile page**: rewrote with 2-col layout — Basic Info + Personal Bests panel; 6-discipline PB inputs (STA/DYN/DNF/DYNB/CWT/CNF); instagram, certifications, bio fields; avatar initials; Supabase upsert
- **Leaderboard member UX**: replaced misleading "Submit a PB" text with "Update My Profile" CTA linking to /profile; info callout explains the curation model

### Added (Sprint 7 — Instructor Profile Pages)
- `/directory/[slug]` dynamic server page per instructor (slug derived from name)
- Per-instructor `generateMetadata` targeting "[name] freediving instructor" keywords
- `Person` JSON-LD schema on each instructor page
- Directory listing: instructor names now link to their profile; added Profile column
- Sitemap updated with dynamic instructor routes

### Added (Sprint 8 — Freediving Glossary)
- `/glossary` — 42+ terms: disciplines, physiology (LMC, BO, blood shift, MDR), techniques (Frenzel, mouthfill, Valsalva), equipment (bifins, monofin), training (CO₂/O₂ tables)
- `DefinedTermSet` + `DefinedTerm` JSON-LD schema for rich search results
- Alphabet jump bar with anchor links (`/glossary#frenzel`, etc.)
- Cross-linked related terms within each definition
- Glossary added to sitemap, desktop nav, mobile sidebar, and /learn CTA section

### Added (Sprint 9 — National Records Page)
- `/records` — full AIDA discipline table (8 disciplines × Men + Women)
- Discipline guide cards explaining each event
- Historical milestones timeline (2016–2023 breakthroughs)
- `SportsOrganization` + `ItemList` JSON-LD
- Cross-linked from homepage RecordsTable ("View Full Records Page" link), /disciplines, /community/leaderboard

---

## [2026-04-23] — Sprint 6: SEO Blog Content

### Added
- **5 high-quality SEO blog posts** added to `scripts/seed.sql` (ready to insert via Supabase SQL Editor):
  - "Freediving in Andaman Islands — The Complete Guide" — dive sites, seasons, courses, getting there (target: "freediving andaman")
  - "How to Equalise for Freediving — Frenzel vs Valsalva" — physiology, step-by-step Frenzel technique (target: "freediving equalization india")
  - "AIDA 2 Course India — What to Expect" — certification requirements, course structure, how to prepare (target: "aida 2 course india")
  - "Freediving vs Scuba Diving — Key Differences Explained" — equipment, experience, cost breakdown for India (target: "freediving vs scuba india")
  - "Top 5 Freediving Fins for Beginners in India" — Cressi, Mares, Salvimar, Beuchat, Picasso reviews with INR pricing (target: "freediving fins india")
- Each post: 700–900 words, `is_published: true`, idempotent `ON CONFLICT (slug) DO NOTHING` insert

---

## [2026-04-22] — Cron + Discord Pipeline Live

### Added
- Autonomous sprint cron firing every 3 hours (trig_016NRmcFyouka2ejw7pQUmgi)
- GitHub Action: Discord webhook on every CHANGELOG.md push
- SPRINTS.md: 11-sprint roadmap with token-limit resume support

## [2026-04-22] — Cron System: Discord Notifications Test

### Added
- GitHub Action: Discord webhook fires on every CHANGELOG.md push
- Autonomous sprint cron (`fai-autonomous-sprint`) running every 3 hours
- SPRINTS.md: 12-sprint roadmap with resume-on-token-limit support

---

## [2026-04-22] — Sprint 1–5: SEO Infrastructure + Feature Expansion

### Added
- **Structured Data (JSON-LD)** across all major pages:
  - `SportsOrganization` + `WebSite` schema on home page
  - `HowTo` + `FAQPage` on /learn
  - `FAQPage` on /safety
  - `ItemList` on /locations and /disciplines
- **Location sub-pages** — 5 rich content pages:
  - `/locations/andaman` — dive sites, season calendar, marine life, tips
  - `/locations/goa` — Grand Island, courses, conditions guide
  - `/locations/netrani` — whale shark season, Karnataka access
  - `/locations/lakshadweep` — permit guide, atoll rim diving
  - `/locations/pondicherry` — Auroville reef, Chennai-accessible
  - Each page: TouristAttraction JSON-LD, season heatmap, getting there, where to stay
- **CO₂/O₂ Breathing Table Generator** (`/tools/breathing-tables`)
  - Personalised 8-round training tables from user's PB input
  - Live countdown timer with HOLD / BREATHE phase display
  - FAQPage JSON-LD, safety warnings
- **Events page** (`/events`) with interest registration form
  - `events` and `event_registrations` Supabase tables (with RLS)
  - Structured registration: name, email, city, AIDA level
  - EventSeries JSON-LD
- **Leaderboard expansion** — 3 → 6 disciplines
  - Added: Dynamic Monofin (DYNB), Constant Weight (CWT), Constant Weight No Fins (CNF)

### Changed
- **Hero** — mobile-responsive text sizing, stacked CTAs, stats strip, quick-links grid
- **Navbar** — updated links: Learn, Locations, Events, Blog, Directory + Tools
- **Mobile sidebar** — secondary links: Disciplines, Safety, Breathing Tables, Leaderboard
- **FAQ on /learn** — expanded from 6 to 12 questions
- **Sitemap** — +7 new routes indexed

### Infrastructure
- `JsonLd` component added (`components/JsonLd.tsx`)
- `BreathingTables` interactive component
- `EventsRegistry` component with Supabase integration

 
 
