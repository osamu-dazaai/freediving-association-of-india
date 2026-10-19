-- Constraints the application relies on but which PostgREST introspection does
-- not expose (UNIQUE, CHECK and indexes are absent from the OpenAPI document).
--
-- These are INFERRED from how the code queries the tables, not read from
-- production. They are kept separate from 0001_schema.sql so the provenance of
-- every line stays obvious: 0001 is generated, 0002 is probe-verified, this
-- file is reasoned. If a `supabase db dump` of the hosted database ever becomes
-- available, prefer it over this file.

-- The app resolves /directory/[slug] and /blog/[slug] with .eq("slug", …).single(),
-- which is only correct if slug is unique.
alter table public.instructors add constraint instructors_slug_key unique (slug);
alter table public.posts       add constraint posts_slug_key       unique (slug);

-- cancel_by_token() looks a registration up by this token alone, so it has to
-- identify exactly one row.
alter table public.course_registrations
  add constraint course_registrations_cancel_token_key unique (cancel_token);
alter table public.course_waitlist
  add constraint course_waitlist_cancel_token_key unique (cancel_token);

-- One vote per member per poll (documented in AGENTS.md).
alter table public.poll_votes
  add constraint poll_votes_poll_id_voter_id_key unique (poll_id, voter_id);

-- Roles accepted by profiles.role. Taken from the values present in production
-- at audit time plus those listed in AGENTS.md. Note that 'instructor' occurs
-- in live data but is absent from the AGENTS.md list, so the documented set was
-- incomplete.
alter table public.profiles add constraint profiles_role_check check (
  role in (
    'member', 'leader', 'admin', 'president',
    'foundational_member', 'content_leader', 'instructor'
  )
);

alter table public.polls add constraint polls_type_check
  check (type in ('poll', 'election'));

-- Lookups the pages actually perform.
create index if not exists courses_instructor_id_idx on public.courses (instructor_id);
create index if not exists course_registrations_course_id_idx on public.course_registrations (course_id);
create index if not exists course_waitlist_course_id_idx on public.course_waitlist (course_id);
create index if not exists buddy_requests_recipient_idx on public.buddy_requests (recipient_id);
create index if not exists notifications_user_id_idx on public.notifications (user_id);
create index if not exists pb_history_user_id_idx on public.pb_history (user_id);
create index if not exists posts_published_idx on public.posts (is_published, created_at desc);
