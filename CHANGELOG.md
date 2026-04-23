# Changelog — Freediving Association of India

All notable changes to freedivingindia.org.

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

 
 
