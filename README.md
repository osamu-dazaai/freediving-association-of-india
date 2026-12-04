# Freediving Association of India — Website

Official website for the Freediving Association of India (FAI), built with Next.js 16 App Router and Supabase. Live at **[freedivingindia.org](https://freedivingindia.org)**.

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 16.2 (App Router, TypeScript) |
| Styling | Tailwind CSS v4 + custom CSS variables |
| Database & Auth | Supabase (PostgreSQL + Row-Level Security) |
| 3D / Canvas | Three.js (homepage particle ocean) |
| Markdown | react-markdown + remark-gfm |
| Deployment | `next build` + `next start` (any Node host) |

---

## Project Structure

```
fai-website/
├── app/                        # Next.js App Router pages
│   ├── page.tsx                # Homepage
│   ├── layout.tsx              # Root layout (fonts, metadata, navbar)
│   ├── globals.css             # Design tokens, Tailwind config
│   ├── sitemap.ts              # Dynamic sitemap for SEO
│   ├── admin/
│   │   ├── cms/                # Blog CMS dashboard + editor
│   │   │   ├── page.tsx        # Post list
│   │   │   └── write/[id]/     # Create / edit post
│   │   └── ai-import/          # Paste AI-generated article → publish
│   ├── assembly/               # Polls & elections page
│   ├── blog/                   # Public blog listing + post pages
│   ├── community/
│   │   ├── leaderboard/        # National depth records
│   │   └── buddies/            # Find-a-buddy directory
│   ├── dashboard/              # Member portal (role-gated cards)
│   ├── directory/              # Athletes & judges directory
│   ├── disciplines/            # Freediving discipline explanations
│   ├── dive/                   # Abyss depth visualisation
│   ├── learn/                  # Learning resources
│   ├── locations/              # Indian dive sites
│   ├── login/ & signup/        # Auth pages
│   └── schools/                # Affiliated schools
├── components/                 # Shared React components
│   ├── Navbar.tsx
│   ├── Footer.tsx
│   ├── Hero.tsx
│   ├── OceanCanvas.tsx         # Three.js particle system
│   ├── TeamGrid.tsx            # Founders + foundational members
│   ├── CommunityLeaderboard.tsx
│   ├── RecordsTable.tsx
│   └── ...
├── context/
│   └── AuthContext.tsx         # Supabase auth + role provider
├── lib/
│   └── supabaseClient.ts       # Supabase client (env-gated)
├── public/                     # Static assets (images, robots.txt)
├── .env.local.example          # Required environment variables
├── AGENTS.md                   # AI agent contribution guide
└── next.config.ts
```

---

## Local Setup

### 1. Clone & install

```bash
git clone https://github.com/osamu-dazaai/freediving-association-of-india.git
cd freediving-association-of-india
npm install
```

### 2. Environment variables

Copy the example file and fill in your Supabase project credentials:

```bash
cp .env.local.example .env.local
```

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
```

Get these from your [Supabase project settings → API](https://supabase.com/dashboard).

### 3. Database

The app expects the following tables in Supabase:

| Table | Purpose |
|-------|---------|
| `profiles` | User profiles with `role` column |
| `posts` | Blog posts (title, slug, content, is_published) |
| `polls` | Assembly polls & elections |
| `poll_votes` | Per-user votes (unique per poll) |
| `records` | Community depth records |
| `athletes` | Athlete directory |
| `judges` | Judges directory |
| `buddies` | Find-a-buddy listings |

Row-Level Security is enabled on all tables. See `AGENTS.md` for the full schema.

### 4. Run

```bash
# Development (hot reload)
npm run dev

# Production build + serve (http://localhost:3000)
npm run build
npm start
```

---

## Roles & Permissions

Roles are stored in `profiles.role` and assigned manually via Supabase.

| Role | CMS | Publish | AI Import | Assembly (vote) | Assembly (create) |
|------|:---:|:-------:|:---------:|:---------------:|:-----------------:|
| member | ❌ | ❌ | ❌ | ❌ | ❌ |
| leader | ❌ | ❌ | ❌ | ❌ | ❌ |
| foundational_member | ❌ | ❌ | ❌ | ✅ | ❌ |
| content_leader | ✅ | ❌ | Draft only | ❌ | ❌ |
| president | ✅ | ✅ | ✅ | ✅ | ✅ |
| admin | ✅ | ✅ | ✅ | ✅ | ✅ |

All roles can view the leaderboard, find-a-buddy, and poll results after a poll closes.

---

## Contributing

1. Fork the repo and create a feature branch (`git checkout -b feat/your-feature`)
2. Make changes — follow existing file/component conventions
3. Test locally with `npm run dev`
4. Run `npm run build` before submitting — fix any type errors
5. Open a pull request with a clear description of what changed and why

### Design conventions

- Colors: `#00F0FF` (cyan accent), `#060e1b` (dark background), `#a3abbd` (muted text)
- Fonts: `font-headline` (display), `font-body` (body text), `font-label` (labels/caps)
- Components use inline `style` for one-off values; Tailwind for layout/spacing
- **Always ask before making visual or design changes** — even as part of a bug fix

### Code conventions

- TypeScript strict — no `any`
- App Router only — no Pages Router patterns
- Supabase calls go through `lib/supabaseClient.ts`; always check `isSupabaseConfigured` before querying
- Auth state comes from `useAuth()` hook — never read Supabase session directly in components

---

## Deployment

It's a standard Next.js app: `npm run build`, then `npm start` (`next start`) behind
any HTTPS reverse proxy. After a code change, rebuild and restart. The visibility
tool reads `VIZ_HOME` and `VIZ_API` from the environment and is simply empty
without them.

---

## Licence

- **Code** — [MIT](LICENSE). Use it, fork it, run your own federation's site on it.
- **Articles and guides** (the blog, `/learn` and the other written pages) —
  [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Share and adapt
  them with credit to the author named in the article's byline, or to the
  Freediving Association of India where none is named.
- **Not covered by either:** the FAI name and logo, and photographs, which
  belong to their photographers. Ask before reusing them.

Contributions are accepted under the same terms: code you submit is MIT, and
writing you submit is CC BY 4.0 with you credited as its author.
