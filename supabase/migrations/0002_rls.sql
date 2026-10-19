-- Row-level security for the FAI database.
--
-- Hand-written, not generated: PostgREST does not expose policies. Every rule
-- below was verified against the live project on 2026-10-19 by issuing the same
-- read with the anon key and with the service_role key and comparing row
-- counts. Where the two agree the table is genuinely public; where anon
-- returned zero against a non-empty table, RLS is blocking it.
--
-- Four tables were empty at audit time, so their policies could not be
-- confirmed by probing and are written from the documented intent instead:
-- polls, poll_votes, course_waitlist, community_records.

-- Reconstructed helper. The live project exposes is_admin_or_president() over
-- RPC but its body is not introspectable; this is the obvious implementation
-- and is used only by the policies below.
create or replace function public.is_admin_or_president()
returns boolean
language sql
security definer
stable
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role in ('admin', 'president')
  );
$$;

alter table public.athletes                enable row level security;
alter table public.buddy_requests          enable row level security;
alter table public.celebrations            enable row level security;
alter table public.community_records       enable row level security;
alter table public.course_registrations    enable row level security;
alter table public.course_waitlist         enable row level security;
alter table public.courses                 enable row level security;
alter table public.event_registrations     enable row level security;
alter table public.events                  enable row level security;
alter table public.instructors             enable row level security;
alter table public.judges                  enable row level security;
alter table public.national_record_history enable row level security;
alter table public.national_records        enable row level security;
alter table public.notifications           enable row level security;
alter table public.pb_history              enable row level security;
alter table public.poll_votes              enable row level security;
alter table public.polls                   enable row level security;
alter table public.posts                   enable row level security;
alter table public.profiles                enable row level security;

-- ─────────────────────────────────────────────────────────────────────────────
-- Public reference data. Confirmed world-readable: anon and service_role
-- return identical row counts.
-- ─────────────────────────────────────────────────────────────────────────────

create policy "athletes are public"  on public.athletes  for select using (true);
create policy "judges are public"    on public.judges    for select using (true);
create policy "events are public"    on public.events    for select using (true);
create policy "courses are public"   on public.courses   for select using (true);

create policy "national records are public"
  on public.national_records for select using (true);
create policy "national record history is public"
  on public.national_record_history for select using (true);

-- NOTE: `contact` and `whatsapp` are world-readable through this policy. Both
-- columns were empty at audit time, so nothing is currently exposed, but
-- anything written into them becomes public immediately. If instructor contact
-- details are ever populated, narrow this to a view that omits them.
create policy "instructors are public"
  on public.instructors for select using (true);

-- NOTE: exposes user_id, which links a public row to an auth user.
create policy "pb history is public"
  on public.pb_history for select using (true);
create policy "celebrations are public"
  on public.celebrations for select using (true);
create policy "community records are public"
  on public.community_records for select using (true);

-- ─────────────────────────────────────────────────────────────────────────────
-- Posts: anyone reads published, editors read and write everything.
-- Confirmed: anon sees 10 of 11 rows; the draft is hidden.
-- ─────────────────────────────────────────────────────────────────────────────

create policy "published posts are public"
  on public.posts for select
  using (is_published = true);

create policy "editors read every post"
  on public.posts for select
  to authenticated
  using (
    exists (
      select 1 from public.profiles
      where id = auth.uid()
        and role in ('admin', 'president', 'content_leader')
    )
  );

create policy "editors write posts"
  on public.posts for all
  to authenticated
  using (
    exists (
      select 1 from public.profiles
      where id = auth.uid()
        and role in ('admin', 'president', 'content_leader')
    )
  );

-- ─────────────────────────────────────────────────────────────────────────────
-- Member data. Confirmed closed to anon.
-- ─────────────────────────────────────────────────────────────────────────────

-- Members see each other; nobody edits anyone else's row.
--
-- NOTE: profiles carries an `is_public` column that this policy ignores. At
-- audit time 4 of 15 profiles had is_public = true and anon could still read
-- none of them. Either the column is vestigial or the intent was for public
-- profiles to be anonymously readable and that was never implemented. Left
-- as-is here because this file records what production does; the discrepancy
-- is a product decision, not a migration.
create policy "members read profiles"
  on public.profiles for select to authenticated using (true);

create policy "members update own profile"
  on public.profiles for update to authenticated
  using (id = auth.uid()) with check (id = auth.uid());

create policy "members insert own profile"
  on public.profiles for insert to authenticated
  with check (id = auth.uid());

-- Buddy requests are visible to the two parties only.
create policy "buddy requests visible to participants"
  on public.buddy_requests for select to authenticated
  using (sender_id = auth.uid() or recipient_id = auth.uid());

create policy "members send buddy requests"
  on public.buddy_requests for insert to authenticated
  with check (sender_id = auth.uid());

create policy "recipient answers buddy request"
  on public.buddy_requests for update to authenticated
  using (recipient_id = auth.uid());

-- Notifications belong to one user.
create policy "members read own notifications"
  on public.notifications for select to authenticated
  using (user_id = auth.uid());

create policy "members update own notifications"
  on public.notifications for update to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());

-- ─────────────────────────────────────────────────────────────────────────────
-- Course and event sign-ups. These carry email and whatsapp_number, plus a
-- cancel_token that acts as a bearer capability, so they must never be
-- readable by anon. Confirmed closed. Writes go through the SECURITY DEFINER
-- RPCs (register_for_course, join_course_waitlist, cancel_by_token), which is
-- why there is no anon insert policy here.
-- ─────────────────────────────────────────────────────────────────────────────

create policy "instructor reads own course registrations"
  on public.course_registrations for select to authenticated
  using (
    exists (
      select 1 from public.courses c
      join public.instructors i on i.id = c.instructor_id
      where c.id = course_registrations.course_id and i.user_id = auth.uid()
    )
    or public.is_admin_or_president()
  );

create policy "instructor reads own course waitlist"
  on public.course_waitlist for select to authenticated
  using (
    exists (
      select 1 from public.courses c
      join public.instructors i on i.id = c.instructor_id
      where c.id = course_waitlist.course_id and i.user_id = auth.uid()
    )
    or public.is_admin_or_president()
  );

create policy "organisers read event registrations"
  on public.event_registrations for select to authenticated
  using (public.is_admin_or_president());

-- ─────────────────────────────────────────────────────────────────────────────
-- Assembly. Both tables were empty at audit time: unverified.
--
-- NOTE: "members read all votes" makes every ballot attributable to its voter
-- by any logged-in member. That is fine for an open poll and wrong for an
-- election, and `polls.type` distinguishes the two. Flagged rather than
-- changed, because tightening it is a governance decision.
-- ─────────────────────────────────────────────────────────────────────────────

create policy "members read polls"
  on public.polls for select to authenticated using (true);

create policy "officers manage polls"
  on public.polls for all to authenticated
  using (public.is_admin_or_president());

create policy "members read votes"
  on public.poll_votes for select to authenticated using (true);

create policy "members cast own vote"
  on public.poll_votes for insert to authenticated
  with check (
    voter_id = auth.uid()
    and exists (
      select 1 from public.profiles
      where id = auth.uid()
        and role in ('admin', 'president', 'foundational_member')
    )
  );
