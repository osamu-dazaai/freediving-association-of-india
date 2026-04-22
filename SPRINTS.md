# FAI Website — Autonomous Sprint Tracker

> **Agent instructions:** Read this file at the start of every cron run.
> Pick the first PENDING sprint, execute all its tasks, mark them DONE,
> then commit + push, update CHANGELOG.md, and ping Discord.
> If you hit the token limit mid-sprint, commit whatever is done,
> note the last completed task in the "RESUME FROM" line, and push before exiting.

## RESUME FROM
_none — start from next PENDING sprint_

---

## Sprint History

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

## 🔲 Sprint 6 — SEO Blog Content (PENDING)
Write 5 high-quality SEO blog posts targeting top Indian freediving keywords.
Each post: 600-900 words, proper metadata, published via Supabase admin insert.

Tasks:
- [ ] "Freediving in Andaman Islands — The Complete Guide" (target: "freediving andaman")
- [ ] "How to Equalise for Freediving — Frenzel vs Valsalva" (target: "freediving equalization india")
- [ ] "AIDA 2 Course India — What to Expect" (target: "aida 2 course india")
- [ ] "Freediving vs Scuba Diving — Key Differences" (target: "freediving vs scuba india")
- [ ] "Top 5 Freediving Fins for Beginners in India" (target: "freediving fins india")

## 🔲 Sprint 7 — Instructor + School Profile Pages (PENDING)
Dynamic `/directory/[slug]` pages for each instructor.

Tasks:
- [ ] Create /directory/[slug] dynamic page with instructor bio, certs, location, contact
- [ ] Add slug field to instructors table (Supabase migration)
- [ ] Update directory listing to link to individual profiles
- [ ] Generate SEO metadata per instructor (target: "[name] freediving instructor")
- [ ] Add InstructorProfile JSON-LD (Person schema)

## 🔲 Sprint 8 — Freediving Glossary (PENDING)
/glossary page targeting long-tail definition keywords.

Tasks:
- [ ] Create /glossary/page.tsx with 40+ terms (static data)
- [ ] Each term: name, short def, long explanation, related terms
- [ ] DefinedTermSet + DefinedTerm JSON-LD
- [ ] Anchor links for each term (glossary#frenzel)
- [ ] Add glossary to sitemap and navbar
- [ ] Cross-link glossary terms from /learn, /disciplines, /safety

## 🔲 Sprint 9 — National Records Page (PENDING)
Dedicated /records page replacing the homepage RecordsTable section.

Tasks:
- [ ] Create /records/page.tsx with full AIDA discipline table (M + W for all 8 disciplines)
- [ ] Add historical records section (past champions)
- [ ] SportsEvent + SportsOrganization JSON-LD
- [ ] Cross-link from home, disciplines, leaderboard
- [ ] Add to sitemap

## 🔲 Sprint 10 — Performance + Core Web Vitals (PENDING)
Optimize for Google PageSpeed and Core Web Vitals.

Tasks:
- [ ] Audit with Lighthouse, identify top issues
- [ ] Lazy-load below-fold components
- [ ] Add font-display:swap and preload hints
- [ ] Optimize OceanCanvas for mobile (reduce particle count on small screens)
- [ ] Add meta viewport and touch-action improvements
- [ ] Check and fix any CLS issues on mobile hero

## 🔲 Sprint 11 — Certification Verifier Tool (PENDING)
A unique tool: enter a diver's cert number, verify their AIDA level.

Tasks:
- [ ] Create /tools/verify-cert page
- [ ] Form: cert number + name lookup
- [ ] Supabase table: certified_members (cert_number, name, level, issued_date, instructor)
- [ ] Admin panel entry point to add certified members
- [ ] JSON-LD for the tool page

## 🔲 Sprint 12 — UI Polish + Dark Mode Enhancements (PENDING)
Visual upgrades across the site.

Tasks:
- [ ] Add scroll-reveal animations to location sub-pages
- [ ] Improve RecordsTable mobile layout (horizontal scroll → stacked cards)
- [ ] Add "Back to top" button on long pages
- [ ] Improve Footer with links to all new pages
- [ ] Add og:image placeholder generator for blog posts
