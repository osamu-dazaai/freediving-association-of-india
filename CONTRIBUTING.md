# Contributing to the FAI website

This is the site behind the Freediving Association of India. Patches are
welcome from people and from coding agents alike — the workflow below is the
same either way.

**Licence.** Code is [MIT](LICENSE); articles and guides are
[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). By opening a pull
request you agree your contribution is released under those terms. If you write
or substantially rewrite an article, add yourself as its `author` so the byline
credits you. Photographs and the FAI logo are not open — don't add photos you
didn't take, or don't have the photographer's permission to publish.

---

## Running it

You need Node 24 and npm. Clone your fork, then:

```bash
npm ci
```

There are two ways to run the site, and the first needs no credentials at all.

### 1. Without a backend (default)

```bash
npm run build
npm start          # http://localhost:3000
```

This is the normal way to work on anything that isn't database-backed:
layout, styling, the calculators under `/tools`, the guides under `/learn`,
copy, accessibility, performance.

`lib/supabaseClient.ts` builds its client lazily and exports
`isSupabaseConfigured`; every caller is expected to check it. So with no
environment set the site compiles, prerenders and serves — pages that would
show database content render their empty state, and login does nothing.

This is not a courtesy, it is enforced: CI builds the site with no credentials
on every pull request. If your change makes the build need a secret, CI fails.

### 2. With a local database

For work that touches data, auth or RLS, run a real Supabase stack locally.
You need Docker and the [Supabase CLI](https://supabase.com/docs/guides/local-development).

```bash
supabase start               # applies supabase/migrations/* then supabase/seed.sql
cp .env.local.example .env.local
# fill in the API URL and anon key that `supabase start` prints
npm run dev
```

You get Postgres, PostgREST, auth and Studio on your own machine, with the real
schema, the real policies and invented sample data.

**Never point a development checkout at the production project.** The live
database holds members' real names, emails and WhatsApp numbers. Maintainers do
not hand out production credentials, and you do not need them to contribute.

The local database is not an approximation. `supabase/migrations/0001_baseline.sql`
is generated from the production catalogue, so it carries the same tables,
defaults, constraints, functions, triggers, row-level security policies and
grants. If something is allowed or refused locally, it is allowed or refused in
production too, and course booking, the waitlist and the buddy system all work.

### Changing the database

Add a new numbered file under `supabase/migrations/` (for example
`0003_add_event_capacity.sql`) and explain *why* in a comment at its top.
Never edit `0001_baseline.sql` by hand. Write migrations so they can run twice
without failing (`create or replace`, `drop ... if exists`), because a
maintainer applies them to production by hand after merging.

Maintainers regenerate the baseline after applying a migration. This needs a
direct database connection, so only a maintainer can run it:

```bash
SUPABASE_DB_URL=postgresql://... node scripts/dump-schema.mjs \
  > supabase/migrations/0001_baseline.sql
```

---

## What CI checks

Every pull request, including from forks, runs `.github/workflows/ci.yml`:

| Step | Scope |
|------|-------|
| `tsc --noEmit` | Whole repo. Must be clean. |
| `eslint` | **Only the files your PR changes.** |
| `next build` | Whole repo, with no environment variables. |
| `npm test` | Boots the built site and runs `scripts/test-assets.mjs` against it. |

Lint is scoped to changed files on purpose. The repo carries pre-existing lint
errors in older pages — mostly React Compiler rules and unescaped entities — and
gating on all of them would paint every PR red for faults it did not introduce.
New and touched code must be clean; the backlog is burned down separately.
Please don't add blanket `eslint-disable` comments to get green.

Fork pull requests run with no access to repository secrets (the workflow uses
`pull_request`, never `pull_request_target`). Preview deployments are triggered
by a maintainer applying a label, not automatically.

---

## Working with an AI agent

Read **`AGENTS.md`** first, and point your agent at it — Claude Code, Codex,
Cursor and Copilot all pick it up automatically. It carries the rules that are
easy to get wrong here: the navbar is owner-approved and must not be reordered,
visual and layout changes need sign-off before they are written, the schema
lives in the migrations rather than in prose, and `isSupabaseConfigured` guards
every query.

Two things we ask specifically of agent-assisted work:

- **Say so in the PR description.** Not a judgement, just useful review context.
- **Run the checks before you open it.** An agent that pushes and lets CI find
  the type errors burns a maintainer's attention; one that runs `tsc`, lint and
  the build locally first is a genuine contributor.

A pull request is a pull request. It is reviewed on whether the change is
correct and wanted, not on who or what typed it.

---

## Pull requests

1. Fork, branch from `main`.
2. Keep it focused — one concern per PR. A drive-by refactor inside a bug fix
   is the fastest way to a slow review.
3. Say what you changed and why, and how you checked it.
4. No new runtime dependencies without discussing it in an issue first.
5. No design or copy changes beyond what the issue asks for.

Nobody pushes to `main`; everyone forks, including maintainers. Access widens
with a track record:

| | |
|---|---|
| **First PRs** | Fork and open a PR. A maintainer approves the CI run. |
| **After a few merged PRs** | Triage rights: label and close issues, still no push access. |
| **Sustained contribution** | Write access, at a maintainer's invitation. |

Ask in an issue if you want something to work on.

---

## Security

Do not open a public issue for a security problem — especially anything that
would expose member data. Use GitHub's **Report a vulnerability** button on the
Security tab, which reaches the maintainers privately, and give them a chance
to fix it first.

If you spot a row-level security policy that looks too permissive, that counts.
Say so privately.
