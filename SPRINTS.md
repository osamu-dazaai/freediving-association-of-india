# FAI Website — Autonomous Sprint Tracker

> **Agent instructions:** Read this file at the start of every cron run.
> Pick the first PENDING sprint, execute all its tasks, mark them DONE,
> then commit + push, update CHANGELOG.md, and ping Discord.
> If you hit the token limit mid-sprint, commit whatever is done,
> note the last completed task in the "RESUME FROM" line, and push before exiting.

## RESUME FROM
_none — start from next PENDING sprint_

---

## Sprint Backlog

### ✅ Sprint 39 — Underwater Photography Guide (2026-04-24)
Guide to capturing stunning freediving photos and videos in Indian waters.

Tasks:
- [x] Create `app/learn/underwater-photography/page.tsx` — server component
- [x] Section 1: Gear guide — camera housings, action cams, strobes, lenses for freediving
- [x] Section 2: Camera settings — shutter speed, ISO, white balance, manual vs auto for underwater
- [x] Section 3: Technique — breath control while shooting, positioning, buoyancy for photos
- [x] Section 4: Composition tips — rule of thirds, light rays, silhouettes, wide angle techniques
- [x] Section 5: Post-processing — colour correction for underwater, removing blue cast, RAW vs JPEG
- [x] Section 6: India-specific opportunities — best locations and subjects per region
- [x] FAQPage + Article JSON-LD (8 questions)
- [x] Add to /learn page resources grid and sitemap
- [x] Cross-link from /locations

### ✅ Sprint 38 — Spearfishing in India Guide (2026-04-24)
Comprehensive guide to spearfishing regulations, ethics, and practice in Indian waters.

Tasks:
- [x] Create `app/learn/spearfishing/page.tsx` — server component
- [x] Section 1: Legal framework — Indian Wildlife Protection Act, state-by-state regulations, protected species list
- [x] Section 2: Ethical guidelines — sustainable practices, size limits, bag limits, no-take zones
- [x] Section 3: Gear overview — spearguns vs polespears, wetsuits, fins, gloves, float lines
- [x] Section 4: Technique — stalking, breath-hold depth, shot placement, fish handling
- [x] Section 5: Best locations in India — Andaman, Lakshadweep regulations, Bhogwe/Netrani notes
- [x] Section 6: Safety — never spearfish alone, buddy protocol, boat traffic awareness
- [x] Section 7: Target species (legal) — common edible fish in Indian waters with ID tips
- [x] FAQPage + Article JSON-LD (8 questions)
- [x] Add to /learn page resources grid and sitemap

### ✅ Sprint 37 — Ballast Weight & Wetsuit Guide (2026-04-24)
Interactive weight calculator and comprehensive wetsuit selection guide for Indian conditions.

Tasks:
- [x] Create `app/tools/weight-calculator/page.tsx` — server wrapper
- [x] Create `app/tools/weight-calculator/WeightCalculatorClient.tsx` — "use client" interactive tool
- [x] Inputs: body weight (kg), wetsuit thickness (mm), water type (salt/fresh/brackish), suit material (neoprene/Yamamoto), discipline (pool/open water)
- [x] Output: recommended ballast (kg) with explanation + safety margin note
- [x] Wetsuit guide section: temperature vs thickness chart for all Indian dive sites
- [x] Per-location water temperature reference (Andaman, Bhogwe, Netrani, Lakshadweep, Pondicherry)
- [x] Neoprene vs Yamamoto comparison card
- [x] FAQPage JSON-LD (6 questions)
- [x] Add to /tools hub and sitemap

### ✅ Sprint 36 — India Freediving Season Planner (2026-04-24)
Visual month-by-month season guide for every Indian freediving destination.

Tasks:
- [x] Create `app/plan/page.tsx` — server component
- [x] Month × Location grid (Jan–Dec vs Andaman / Bhogwe / Netrani / Lakshadweep / Pondicherry) — colour-coded Best / Good / Fair / Avoid cells
- [x] Per-location data: water temp range, visibility, crowd level, monsoon window
- [x] "Best Month" recommendation card per location with top pick + why
- [x] "When should I go?" decision helper — consolidated summary table + packing guide by season
- [x] FAQPage JSON-LD (8 questions about Indian freediving seasons)
- [x] Add /plan to sitemap + footer
- [x] Cross-link from /locations, /courses

### ✅ Sprint 35 — Mental Training & Visualization Guide (2026-04-24)
Dedicated `/learn/mental-training` page — the psychological side of freediving.

Tasks:
- [x] Create `app/learn/mental-training/page.tsx` — server component
- [x] Section 1: Why mental training matters in freediving (focus, relaxation, panic management)
- [x] Section 2: Pre-dive relaxation protocol — 6-step body-scan + breathing sequence
- [x] Section 3: Visualization techniques — descent script, turn script, ascent script
- [x] Section 4: Managing the urge to breathe — contractions explained, CO₂ tolerance mindset
- [x] Section 5: Dealing with equalization anxiety — fear cycle + reframing
- [x] Section 6: Competition & performance mindset — pre-dive routine, warm-up psychology
- [x] Section 7: Daily practices — dry training habits (meditation, yoga nidra, box breathing)
- [x] FAQPage JSON-LD (8 questions) + Article JSON-LD
- [x] Add /learn/mental-training to sitemap
- [x] Cross-link from /training and /learn page resources grid

### ✅ Sprint 34 — Breath-Hold Progress Tracker (2026-04-24)
localStorage tool to log static apnea sessions and chart breath-hold improvement over time.

Tasks:
- [x] Create `app/tools/breath-hold-tracker/page.tsx` — server wrapper
- [x] Create `app/tools/breath-hold-tracker/BreathHoldTrackerClient.tsx` — "use client"
- [x] Log form: date, hold duration (mm:ss), rest time before (minutes), notes
- [x] Session table: reverse-chron list with delete per row
- [x] Stats strip: personal best, session count, weekly average, improvement vs last 7 sessions
- [x] SVG sparkline chart of last 20 session durations (pure SVG, no chart lib)
- [x] localStorage persistence (key: `fai_breath_hold_v1`) + Export CSV button
- [x] Add Breath-Hold Tracker to /tools hub page and sitemap

### ✅ Sprint 33 — Certification Path Visual Guide (2026-04-24)
Visual guide through AIDA 1★→4★ and Molchanovs Wave 1–4 certification paths.

Tasks:
- [x] Create `app/learn/certification/page.tsx` — server component
- [x] AIDA path: 1★ → 4★ cards with prerequisites, skills taught, depth limit, INR cost range, duration
- [x] Molchanovs path: Wave 1 → Wave 4 cards with same structure
- [x] Comparison table: AIDA vs Molchanovs vs SSI — recognition, focus, availability in India
- [x] India-specific notes section: where to do each cert, best schools per level
- [x] FAQ section (8 questions) + FAQPage + HowTo JSON-LD
- [x] Add /learn/certification to sitemap
- [x] Cross-link from /learn page and /courses page

### ✅ Sprint 32 — Pre-Dive Safety Checklist Tool (2026-04-24)
Interactive, printable pre-dive safety checklist for freedivers.

Tasks:
- [x] Create `app/tools/safety-checklist/page.tsx` + `SafetyChecklistClient.tsx` — "use client"
- [x] 5 checklist categories: Buddy & Supervision, Conditions Assessment, Personal Readiness, Gear Check, Emergency Preparedness
- [x] 30+ checklist items with risk level badges (critical/important/recommended)
- [x] Progress indicator (x/total checked) with colour-coded readiness status
- [x] localStorage persistence — checklist state saved across sessions
- [x] Reset button per category + Reset All
- [x] Print-friendly layout (hidden controls in print CSS)
- [x] Add to /tools hub page and sitemap

### ✅ Sprint 31 — Site-wide FAQ Hub (2026-04-24)
Comprehensive /faq page aggregating all common questions about freediving in India.

Tasks:
- [x] Create `app/faq/page.tsx` — server component with 40+ FAQs across 6 categories
- [x] Categories: Getting Started, Courses & Certification, Safety, Gear, Locations, Training
- [x] Accordion-style answers with cross-links to relevant pages
- [x] FAQPage JSON-LD with all questions (Google rich result eligible)
- [x] Add /faq to footer, sitemap
- [x] Cross-link from homepage, /learn, /safety

### ✅ Sprint 30 — Buddy Rescue & Emergency Response Guide (2026-04-23)
Definitive in-water rescue guide for Indian freedivers — LMC/BO identification, step-by-step rescue, CPR reference.

Tasks:
- [x] Create `app/learn/rescue/page.tsx` — sections: LMC vs BO identification table, 7-step in-water rescue procedure, CPR fundamentals, when to call ambulance, common scenarios
- [x] Add rescue-specific FAQPage JSON-LD
- [x] Cross-link from /safety page (add "Rescue Guide →" CTA)
- [x] Add /learn/rescue to sitemap
- [x] Add "Rescue Guide" card to /learn page resource grid

### ✅ Sprint 29 — Dive Log Tool (2026-04-23)
Client-side localStorage dive logger — members can track sessions, PBs, and dive history without a DB.

Tasks:
- [x] Create `app/tools/dive-log/page.tsx` + `app/tools/dive-log/DiveLogClient.tsx` — "use client" component
- [x] Add dive form: date, depth (m), duration (mm:ss), discipline, location, conditions, notes
- [x] Table view of all logged dives (reverse-chron), with delete per row
- [x] Stats strip: total dives, deepest dive, longest breath-hold, PB per discipline
- [x] Export to CSV button (client-side blob download)
- [x] Add Dive Log to /tools hub page and sitemap

### ✅ Sprint 28 — Freediving Physiology & Depth Zones Guide (2026-04-23)
Comprehensive `/learn/physiology` page — what happens to the body during a freedive, depth by depth.

Tasks:
- [x] Create `app/learn/physiology/page.tsx` — server component
- [x] Section 1: Mammalian Dive Reflex (bradycardia, peripheral vasoconstriction, spleen contraction)
- [x] Section 2: Blood Shift — plasma fills lung compression space at depth
- [x] Section 3: Lung Compression — Boyle's law, TLC → RV, squeeze risk zones
- [x] Section 4: Hypoxia & Blackout — O₂ depletion curve, LMC vs BO, warning signs
- [x] Section 5: Depth Zone Table — 0m → 100m, 10 zones, key physiology per zone
- [x] Section 6: Training adaptations — how the body improves with regular diving
- [x] FAQPage + Article JSON-LD
- [x] Add /learn/physiology to sitemap + /learn page "Resources" links

### ✅ Sprint 27 — Public Member Profiles + Community Discovery (2026-04-23)
Make the community visible and encourage connection.

Tasks:
- [x] Create `/members/[id]` public profile page — shows name, location, certifications, bio, discipline PBs, and a "Connect as buddy" button (auth-gated)
- [x] Leaderboard: link each entry name to their /members/[id] public profile
- [x] Find-a-Buddy page: show verified PB count badge on each buddy card (count from pb_history)
- [x] Community stats banner on /community/leaderboard — total members registered, total PBs logged, top discipline by entry count (aggregate query, read-only)
- [x] Add opt-in public profile toggle to /profile settings — "Make my profile publicly visible" stored in profiles table
- [x] Sitemap: add /members as a section reference (individual profiles excluded — auth-gated)

### ✅ Sprint 25 — UI Consistency Pass (2026-04-23)
Systematic visual and UX improvements across all pages to unify the look and feel.

Tasks:
- [x] Audit all public pages for header consistency — standardise the cyan supertitle + large h1 + subtitle pattern on /gear, /training, /learn/nutrition, /competitions, /disciplines, /glossary, /records, /safety, /schools
- [x] Add scroll-reveal animations (ScrollReveal component already exists) to /gear, /training, /learn/nutrition, /competitions — section-by-section entrance on scroll
- [x] Standardise CTA sections — every content page should end with a consistent "next step" CTA (e.g. Find an Instructor → /directory, or Start Learning → /learn) with consistent glass card + neon border styling
- [x] Audit and fix mobile layouts on /gear, /training, /learn/nutrition — test grid breakpoints, overflow, text scaling
- [x] Fix button class inconsistency — public pages use `fai-btn`; ensure no page mixes `btn-primary` and `fai-btn` in the same public context
- [x] Improve empty state styling on /events (currently shows "Calendar Being Finalised") — add an interest registration prompt above the fold instead of below
- [x] Add depth-counter animation (already on hero) as a subtle decorative element on /records page to reinforce brand identity
- [x] Audit /dive (Abyss) page — verify content, header, and CTAs are consistent with rest of site

### ✅ Sprint 26 — Blog Experience Enhancement (2026-04-23)
Improve blog readability, discoverability, and time-on-page.

Tasks:
- [x] Add reading time estimate to each blog post card on /blog and at the top of each /blog/[slug] article
- [x] Add "Related Articles" section at the bottom of each blog post — 3 cards, matched by keyword overlap from post title/slug (static logic)
- [x] Blog index: add category filter tabs (All / Technique / Destinations / Gear / Training / Certification) — client-side filter on post title/tags
- [x] Add a sticky "Table of Contents" sidebar on long blog posts — auto-generated from ## headings in the markdown content
- [x] Add share buttons (copy link + WhatsApp) at the bottom of each blog post
- [x] Blog SEO: ensure all Supabase-stored posts have meta_description filled; show a warning badge in /admin/cms for posts missing meta description

### ✅ Sprint 27 — Public Member Profiles + Community Discovery (2026-04-23)
Make the community visible and encourage connection.

Tasks:
- [x] Create `/members/[id]` public profile page — shows name, location, certifications, bio, discipline PBs, and a "Connect as buddy" button (auth-gated)
- [x] Leaderboard: link each entry name to their /members/[id] public profile
- [x] Find-a-Buddy page: show verified PB count badge on each buddy card (count from pb_history)
- [x] Community stats banner on /community/leaderboard — total members registered, total PBs logged, top discipline by entry count (aggregate query, read-only)
- [x] Add opt-in public profile toggle to /profile settings — "Make my profile publicly visible" stored in profiles table
- [x] Sitemap: add /members as a section reference (individual profiles excluded — auth-gated)


### ✅ Sprint 24 — Content Cleanup + Events Admin (2026-04-23)
Blog content fixes, Goa→Bhogwe replacements across the site, events admin UI, marine-life page restore.

Tasks:
- [x] Blog: Remove all whale shark mentions (3 posts updated in Supabase)
- [x] Blog: Replace Goa promotions with Bhogwe across all posts
- [x] courses/page.tsx: Replace Goa location card with Bhogwe/Divers of Vingoria
- [x] courses/page.tsx: Replace Goa FAQ answers with Bhogwe
- [x] learn/page.tsx: Replace Goa destination/school mentions with Bhogwe
- [x] locations/page.tsx: Remove whale shark from Bhogwe description
- [x] locations/[slug]/page.tsx: Change "complete AIDA in Goa" → Andamans/Pondicherry
- [x] Build `/admin/events` page — list, create, edit, delete events (admin/president only)
- [x] Dashboard: Add "Manage Events" card for admin/president
- [x] marine-life/page.tsx: Restore from redirect→blog to proper page using MarineLifeClient
- [x] Footer: Add /courses, /gear, /tools, /competitions; reorder links

### ✅ Sprint 21 — Freediving Gear Guide (2026-04-23)
Comprehensive `/gear` page — the definitive India-focused buyer's guide to freediving equipment.

Tasks:
- [x] Create `app/gear/page.tsx` — sections: Masks, Fins, Wetsuits, Dive Computers, Weight Systems, Safety Gear
- [x] Budget tiers on each category: Beginner (<₹5k), Intermediate (₹5–20k), Advanced (₹20k+)
- [x] Top picks per tier with INR price ranges and brief notes
- [x] FAQ section: buying gear in India, customs, local shops
- [x] FAQPage + ItemList JSON-LD
- [x] Add /gear to footer, mobile sidebar, sitemap
- [x] Cross-link from /courses and /learn

### ✅ Sprint 22 — Training Plans & Drills Library (2026-04-23)
Dedicated `/training` page — structured programmes for beginner and intermediate freedivers.

Tasks:
- [x] Create `app/training/page.tsx` — sections: 4-Week Beginner Programme, CO₂ Tolerance Training, O₂ Training, Dry Drills
- [x] Phase/week breakdown with goals, activities, and progression milestones for each programme
- [x] Dry training drills section: diaphragm conditioning, yoga poses, stretches with descriptions
- [x] Safety checklist: rules to follow during every training session
- [x] HowTo + FAQPage JSON-LD
- [x] Add /training to footer, mobile sidebar, sitemap
- [x] Cross-link from /tools (breathing tables link to training page)

### ✅ Sprint 23 — Freediving Nutrition & Recovery Guide (2026-04-23)
Dedicated `/learn/nutrition` page — pre-dive nutrition, hydration, and recovery for Indian freedivers.

Tasks:
- [x] Create `app/learn/nutrition/page.tsx` — sections: Pre-Dive Nutrition, Foods to Avoid, Hydration, Post-Dive Recovery, Indian Meal Examples
- [x] Timing guide: what to eat 3h / 1h / 30min before diving
- [x] Foods that impair breath-hold (heavy carbs, alcohol, caffeine, dairy) with explanations
- [x] India-specific foods that work well (coconut water, banana, rice, etc.)
- [x] Post-dive recovery foods and electrolyte guidance
- [x] FAQPage JSON-LD
- [x] Add /learn/nutrition to sitemap
- [x] Cross-link from /learn page and /safety page

### ✅ Sprint 18 — Marine Life Guide (2026-04-23)
Comprehensive `/marine-life` page — the definitive guide to Indian underwater wildlife seen while freediving.

Tasks:
- [x] Create `app/marine-life/page.tsx` — 24 species cards (fish, rays, turtles, cephalopods) with name, depth range, region, season, description
- [x] Region filter tabs (All / Andaman / Goa / Lakshadweep / Netrani) — client-side filtering
- [x] "Best season to see" badge on each card
- [x] ItemList + Thing JSON-LD for each species
- [x] Add Marine Life to navbar (desktop + mobile) and footer
- [x] Sitemap updated with /marine-life
- [x] Cross-link from /locations/[slug] pages (relevant species listed per location)

### ✅ Sprint 19 — Equalisation Interactive Guide (2026-04-23)
Comprehensive `/learn/equalisation` page — the #1 beginner pain point in freediving.

Tasks:
- [x] Create `app/learn/equalisation/page.tsx` — covers Valsalva, Frenzel, Mouthfill, BTV techniques
- [x] Technique comparison table: ease, depth limit, learning curve, use case
- [x] Interactive troubleshooter accordion: "Can't equalize at X depth?" → cause + fix per symptom
- [x] 5-step Frenzel learning exercise guide with phase descriptions
- [x] Warning signs + when NOT to dive section
- [x] FAQPage + HowTo JSON-LD
- [x] Add to /learn page as a featured resource card
- [x] Sitemap updated with /learn/equalisation

### ✅ Sprint 20 — Competition Calendar + Results Archive (2026-04-23)
Dedicated `/competitions` page making FAI the go-to for Indian freediving competition info.

Tasks:
- [x] Create `app/competitions/page.tsx` — upcoming competitions (static data, 2026) with date, location, disciplines, registration status
- [x] Past results section: National Championships 2022–2025 with podium data (static)
- [x] Filter tabs: Upcoming / Past Results
- [x] Register interest CTA linking to /events
- [x] Event + ItemList JSON-LD for rich results
- [x] Add Competitions to navbar and footer
- [x] Sitemap updated with /competitions

---

## Sprint History

### ✅ Sprint 16 — Celebration Detail + Profile PB Timeline (2026-04-23)
Enhance the social layer: richer celebration UX and personal PB history on profile.

Tasks:
- [ ] Feed: show celebration sender avatars (stack up to 3 initials) under each PB entry
- [ ] Feed: "You celebrated this" label when sentByMe is true — swap to remove reaction UX
- [ ] Profile page: add a "My PB History" section below the form — reverse-chron list of own pb_history entries with discipline badge, value, and date
- [ ] Notification bell: clicking a `new_pb` notification navigates to /community/feed (router.push on click)
- [ ] /community/buddies: show buddy PB count on each accepted buddy card (count from pb_history)

### ✅ Sprint 17 — Dashboard Community Widget + Real-time Feed (2026-04-23)
Bring community into the dashboard and add live updates.

Tasks:
- [ ] Dashboard: add a "Buddy Feed" widget — shows last 5 buddy PBs inline (same card design as feed, no celebrations here, just PB + name)
- [ ] Dashboard: add notification count badge on the "Notifications" or "Feed" quick-link
- [ ] Feed: Supabase Realtime subscription on `pb_history` — new entries from buddies appear live without page refresh
- [ ] Feed: "Celebrate All" button at the top — sends 🎂 to all un-celebrated buddy PBs from today in one tap
- [ ] Sitemap: add /community/feed to sitemap (auth-gated but still good for sitemap)

### ✅ Sprint 1 — Structured Data + FAQ Expansion (2026-04-22)
- Added `JsonLd` component
- Organization + WebSite schema on home page
- HowTo + FAQPage schema on /learn (FAQ expanded 6 → 12 questions)
- FAQPage schema on /safety
- ItemList schema on /locations and /disciplines

### ✅ Sprint 2 — Location Sub-pages (2026-04-22)
- /locations/andaman, /goa, /netrani, /lakshadweep, /pondicherry created
- Each: hero stats, dive sites, season calendar, marine life, getting there, tips, TouristAttraction JSON-LD
- Locations index page links to each sub-page
- Sitemap updated

### ✅ Sprint 3 — CO₂/O₂ Breathing Table Generator (2026-04-22)
- /tools/breathing-tables — interactive, client-side
- CO₂ table (constant hold, shrinking recovery) + O₂ table (constant recovery, growing hold)
- Live countdown timer with HOLD/BREATHE phases
- FAQPage JSON-LD + safety warning

### ✅ Sprint 4 — Leaderboard + Event Registration (2026-04-22)
- Leaderboard: 3 → 6 disciplines (added DYNB, CWT, CNF)
- /events page with EventsRegistry component
- Interest registration form (name, email, city, AIDA level)
- events + event_registrations tables in Supabase with RLS

### ✅ Sprint 5 — Mobile + Navigation (2026-04-22)
- Hero: responsive text sizing, stacked mobile CTAs, stats strip, quick-links
- Navbar: updated links (Learn, Locations, Events, Blog, Directory, Tools)
- Mobile sidebar: secondary links added

---

### ✅ Sprint 6 — SEO Blog Content (2026-04-23)
Write 5 high-quality SEO blog posts targeting top Indian freediving keywords.
Each post: 600-900 words, proper metadata, added to scripts/seed.sql for Supabase admin insert.

Tasks:
- [x] "Freediving in Andaman Islands — The Complete Guide" (target: "freediving andaman")
- [x] "How to Equalise for Freediving — Frenzel vs Valsalva" (target: "freediving equalization india")
- [x] "AIDA 2 Course India — What to Expect" (target: "aida 2 course india")
- [x] "Freediving vs Scuba Diving — Key Differences" (target: "freediving vs scuba india")
- [x] "Top 5 Freediving Fins for Beginners in India" (target: "freediving fins india")

### ✅ Sprint 7 — Instructor + School Profile Pages (2026-04-22)
Dynamic `/directory/[slug]` pages for each instructor.

Tasks:
- [x] Create /directory/[slug] dynamic page with instructor bio, certs, location, contact
- [x] Slug derived from instructor name (no DB migration needed)
- [x] Update directory listing to link to individual profiles + added Profile column
- [x] Generate SEO metadata per instructor (target: "[name] freediving instructor")
- [x] Add InstructorProfile JSON-LD (Person schema)
- [x] Sitemap updated with dynamic instructor routes

### ✅ Sprint 8 — Freediving Glossary (2026-04-22)
/glossary page targeting long-tail definition keywords.

Tasks:
- [x] Create /glossary/page.tsx with 42+ terms (static data)
- [x] Each term: name, short def, long explanation, related terms
- [x] DefinedTermSet + DefinedTerm JSON-LD
- [x] Anchor links for each term (glossary#frenzel)
- [x] Added to sitemap and navbar (desktop + mobile)
- [x] Cross-link from /learn CTA section

### ✅ Sprint 9 — National Records Page (2026-04-22)
Dedicated /records page replacing the homepage RecordsTable section.

Tasks:
- [x] Create /records/page.tsx with full AIDA discipline table (M + W for all 8 disciplines)
- [x] Add historical milestones section
- [x] SportsOrganization + ItemList JSON-LD
- [x] Cross-link from home (RecordsTable "View all" link), disciplines, leaderboard callout
- [x] Add to sitemap

### ✅ Sprint 10 — Performance + Core Web Vitals (2026-04-23)
Optimize for Google PageSpeed and Core Web Vitals.

Tasks:
- [x] Audit with Lighthouse, identify top issues
- [x] Lazy-load below-fold components (OceanCanvas, Events via next/dynamic)
- [x] Add font-display:swap and preload hints (dns-prefetch added, swap already set)
- [x] Optimize OceanCanvas for mobile (4k particles on mobile vs 20k desktop; pixelRatio 1 on mobile; fewer bubbles)
- [x] Add meta viewport and touch-action improvements (Viewport export, touch-action:manipulation on all interactive elements)
- [x] Check and fix any CLS issues on mobile hero (min-height: 100svh on #hero)

### ✅ Sprint 12 — Static Blog Articles (2026-04-23)
Add 5 hardcoded SEO articles so the blog has live, indexable content without requiring Supabase.

Tasks:
- [x] Create lib/staticPosts.ts with 5 SEO-targeted articles (Andaman guide, equalisation, AIDA 2, freediving vs scuba, fins for beginners)
- [x] Update blog/page.tsx to always render static posts; Supabase CMS posts in a second "From the Community" section
- [x] Update blog/[slug]/page.tsx: resolve static posts first then Supabase; add generateStaticParams for SSG + Article JSON-LD
- [x] Sitemap updated with all 5 static blog post routes

### ✅ Sprint 13 — Freediving Courses Guide (2026-04-23)
Comprehensive /courses page covering AIDA 1★–4★ and Molchanovs Wave 1–2.

Tasks:
- [x] Create /courses/page.tsx with course cards: prerequisites, skills, cert requirements, cost ranges (INR), best-for
- [x] Where to train in India section (Andaman, Goa, Pondicherry)
- [x] ItemList + FAQPage JSON-LD for course comparison SEO
- [x] Courses added to desktop navbar and mobile sidebar
- [x] Sitemap updated with /courses route

### ✅ Sprint 14 — Tools Hub + Depth & Pressure Calculator (2026-04-23)
Tools index page and interactive depth/pressure calculator.

Tasks:
- [x] Create /tools/page.tsx — hub listing all tools with icons
- [x] Create /tools/depth-calculator — depth unit converter (m/ft/msw), pressure (ATM/bar/PSI), lung volume compression (Boyle's law), blood shift indicator, squeeze risk, reference table
- [x] FAQPage JSON-LD on depth calculator for "pressure at depth" keywords
- [x] Navbar 'Tools' link updated to /tools hub; mobile sidebar adds Tools + Depth Calculator
- [x] Sitemap updated with /tools and /tools/depth-calculator

### ✅ Sprint 11 — UI Polish + Dark Mode Enhancements (2026-04-23)
Visual upgrades across the site.

Tasks:
- [x] Add scroll-reveal animations to location sub-pages (ScrollReveal client component + reveal classes on all sections)
- [x] Improve RecordsTable mobile layout (stacked card: discipline + holder left, record right)
- [x] Add "Back to top" button on long pages (BackToTop component in root layout, shows after 400px scroll)
- [x] Improve Footer with links to all new pages (Learn, Locations, Events, Records, Glossary, Breathing Tables, Blog, Directory, Safety)
- [x] Add og:image default metadata to layout (og-default.png reference + fai-btn CSS class added)
