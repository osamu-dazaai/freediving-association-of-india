# Contributing to the FAI website

This is the site behind the Freediving Association of India. Patches are
welcome from people and from coding agents alike — the workflow below is the
same either way.

> **Licensing is not settled yet.** Until a `LICENSE` file lands, this repository
> is all-rights-reserved and contributions cannot be accepted. If you are
> reading this and there is still no `LICENSE`, open an issue rather than a pull
> request.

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
npm start          # http://localhost:8888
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

#### What the local stack is missing

`supabase/migrations/0001_schema.sql` is generated from live introspection,
which exposes tables, columns, types, primary keys and foreign keys — but not
function bodies. These RPCs exist in production and are **not** reproduced
locally:

```
cancel_by_token            instructor_cancel_registration   recompute_course_status
course_counts              instructor_promote_waitlist      register_for_course
course_counts_bulk         is_admin_or_president            rls_auto_enable
join_course_waitlist
```

`is_admin_or_president()` is reimplemented in `0002_rls.sql` because the
policies need it. The rest are not, so the course registration and waitlist
flows will not work against a local database. Everything else will. Closing
this gap needs a `supabase db dump` from the hosted project, which only a
maintainer can run.

### Regenerating the schema

Maintainers only — it needs the service-role key:

```bash
SUPABASE_SERVICE_ROLE_KEY=... NEXT_PUBLIC_SUPABASE_URL=... \
  node scripts/dump-schema.mjs > supabase/migrations/0001_schema.sql
```

Do not hand-edit `0001_schema.sql`. Hand-maintained schema drifts from
production silently, which is exactly what generating it avoids.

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
would expose member data. Report it privately to the maintainers and give them
a chance to fix it first.

If you spot a row-level security policy that looks too permissive, that counts.
Say so privately.
