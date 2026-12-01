-- =============================================================================
-- RLS hardening before the repo goes public (FW-10). Decided 2026-12-01.
--
-- 1. profiles: the "auth read buddy profiles" policy returned whole rows —
--    email and role included — of everyone looking for a buddy, to any signed-in
--    user. The base table is now readable only by its owner and by admins.
--    Other people's profiles are read through public_profiles(), which returns
--    safe columns only, and honours is_public (the old policy ignored it, so
--    /members/<id> never loaded for anyone).
-- 2. buddy requests: the counterpart's email comes from my_buddy_requests(),
--    and only once the request is accepted — what the page already intended.
-- 3. poll_votes: any member could read every ballot, which is wrong for
--    elections. Members now read only their own vote; totals come from
--    poll_tally(), which carries no voter ids.
-- 4. notifications: anyone, even signed out, could insert a notification for
--    any user. Now only a signed-in user, naming themselves as the actor, to
--    one of their accepted buddies.
-- 5. Functions: trigger and event-trigger functions are no longer callable
--    over the REST API; instructor RPCs need a signed-in caller; the two
--    functions without a fixed search_path get one.
-- 6. instructors: five duplicate policies dropped; behaviour unchanged.
--
-- Deliberately unchanged:
-- - instructors.contact / whatsapp stay world-readable. They are the point of
--   a public instructor directory.
-- - pb_history.user_id and celebrations.sender_id stay public. They are opaque
--   UUIDs, already the /members/<id> URL, and the leaderboard links on them.
-- - event_registrations accepts anonymous inserts: it is the public sign-up
--   form, and nobody but admins can read it back.
-- =============================================================================

-- 1. profiles ---------------------------------------------------------------
DROP POLICY IF EXISTS "auth read buddy profiles" ON public.profiles;

CREATE OR REPLACE FUNCTION public.public_profiles()
RETURNS TABLE (
  id uuid, full_name text, location text, bio text, certifications text,
  personal_bests jsonb, is_public boolean, looking_for_buddy boolean,
  avatar_url text
)
LANGUAGE sql STABLE SECURITY DEFINER
SET search_path = public
AS $$
  SELECT p.id, p.full_name, p.location, p.bio, p.certifications,
         p.personal_bests, p.is_public, p.looking_for_buddy, p.avatar_url
  FROM public.profiles p
  WHERE p.is_public
     OR (auth.uid() IS NOT NULL AND (
           p.looking_for_buddy
        OR p.id = auth.uid()
        OR EXISTS (SELECT 1 FROM public.buddy_requests b
                   WHERE (b.sender_id = auth.uid() AND b.recipient_id = p.id)
                      OR (b.recipient_id = auth.uid() AND b.sender_id = p.id))));
$$;

CREATE OR REPLACE FUNCTION public.member_count()
RETURNS integer
LANGUAGE sql STABLE SECURITY DEFINER
SET search_path = public
AS $$ SELECT count(*)::int FROM public.profiles $$;

-- 2. buddy requests -------------------------------------------------------
CREATE OR REPLACE FUNCTION public.my_buddy_requests()
RETURNS TABLE (
  id uuid, sender_id uuid, recipient_id uuid, status text, created_at timestamptz,
  sender_name text, sender_location text, sender_email text,
  recipient_name text, recipient_email text
)
LANGUAGE sql STABLE SECURITY DEFINER
SET search_path = public
AS $$
  SELECT b.id, b.sender_id, b.recipient_id, b.status, b.created_at,
         s.full_name, s.location,
         CASE WHEN b.status = 'accepted' THEN s.email END,
         r.full_name,
         CASE WHEN b.status = 'accepted' THEN r.email END
  FROM public.buddy_requests b
  JOIN public.profiles s ON s.id = b.sender_id
  JOIN public.profiles r ON r.id = b.recipient_id
  WHERE auth.uid() IN (b.sender_id, b.recipient_id)
  ORDER BY b.created_at DESC;
$$;

-- 3. poll_votes -------------------------------------------------------------
DROP POLICY IF EXISTS votes_read ON public.poll_votes;
DROP POLICY IF EXISTS votes_read_own ON public.poll_votes;
CREATE POLICY votes_read_own ON public.poll_votes
  FOR SELECT TO authenticated USING (voter_id = auth.uid());

CREATE OR REPLACE FUNCTION public.poll_tally()
RETURNS TABLE (poll_id uuid, choice text, votes bigint)
LANGUAGE sql STABLE SECURITY DEFINER
SET search_path = public
AS $$
  SELECT v.poll_id, v.choice, count(*)
  FROM public.poll_votes v
  WHERE auth.uid() IS NOT NULL
  GROUP BY v.poll_id, v.choice;
$$;

-- 4. notifications ----------------------------------------------------------
DROP POLICY IF EXISTS "notifications: auth inserts" ON public.notifications;
DROP POLICY IF EXISTS "notifications: buddy inserts" ON public.notifications;
CREATE POLICY "notifications: buddy inserts" ON public.notifications
  FOR INSERT TO authenticated
  WITH CHECK (
    payload->>'actor_id' = auth.uid()::text
    AND EXISTS (
      SELECT 1 FROM public.buddy_requests b
      WHERE b.status = 'accepted'
        AND ((b.sender_id = auth.uid() AND b.recipient_id = notifications.user_id)
          OR (b.recipient_id = auth.uid() AND b.sender_id = notifications.user_id))));

-- 5. functions --------------------------------------------------------------
ALTER FUNCTION public.sync_profile_email() SET search_path = public;
ALTER FUNCTION public.set_updated_at() SET search_path = public;

REVOKE EXECUTE ON FUNCTION
  public.handle_new_user(), public.sync_profile_email(), public.rls_auto_enable(),
  public.set_updated_at(), public.enforce_course_capacity_by_type(),
  public.guard_profile_role(), public.recompute_course_status(uuid)
  FROM PUBLIC, anon, authenticated;

REVOKE EXECUTE ON FUNCTION
  public.instructor_cancel_registration(uuid), public.instructor_promote_waitlist(uuid),
  public.my_buddy_requests(), public.poll_tally()
  FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION
  public.instructor_cancel_registration(uuid), public.instructor_promote_waitlist(uuid),
  public.my_buddy_requests(), public.poll_tally()
  TO authenticated;

REVOKE EXECUTE ON FUNCTION public.public_profiles(), public.member_count() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.public_profiles(), public.member_count() TO anon, authenticated;

-- 6. instructors: one policy per purpose ------------------------------------
DROP POLICY IF EXISTS "anyone reads instructors" ON public.instructors;
DROP POLICY IF EXISTS "public read instructors" ON public.instructors;
DROP POLICY IF EXISTS "admin deletes instructors" ON public.instructors;
DROP POLICY IF EXISTS "admin updates instructors" ON public.instructors;
DROP POLICY IF EXISTS "admin writes instructors" ON public.instructors;
