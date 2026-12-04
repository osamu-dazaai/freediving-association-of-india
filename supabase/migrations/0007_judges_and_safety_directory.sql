-- =============================================================================
-- Judge invite link, and a public safety directory. Built 2026-12-04.
--
-- Judges join the way instructors do (0005): a shared /join/judge link files
-- an application (level + location) that an admin approves, because a shared
-- link can be forwarded. Approval links the person to an unclaimed listing in
-- `judges` (the directory's Judges tab, which already holds hand-entered
-- judges) or creates one. "Judge" is not a role: the person keeps theirs.
--
-- safety_directory() lists approved safeties — name and location only —
-- for the directory's Safeties tab. The safety join page says so before
-- anyone redeems the link, so approval is what publishes them.
--
-- Idempotent: applied by hand to production.
-- =============================================================================

ALTER TABLE public.judges ADD COLUMN IF NOT EXISTS user_id uuid
  REFERENCES auth.users(id) ON DELETE SET NULL;
CREATE UNIQUE INDEX IF NOT EXISTS judges_user_id_key ON public.judges (user_id);

CREATE TABLE IF NOT EXISTS public.judge_applications (
  user_id    uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  level      text NOT NULL CHECK (level IN ('AIDA National Judge', 'AIDA International Judge')),
  location   text NOT NULL CHECK (length(btrim(location)) BETWEEN 1 AND 100),
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.judge_applications ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "judge applications: own row or admin" ON public.judge_applications;
CREATE POLICY "judge applications: own row or admin" ON public.judge_applications
  FOR SELECT TO authenticated USING (user_id = auth.uid() OR is_admin_or_president());
REVOKE ALL ON public.judge_applications FROM PUBLIC, anon, authenticated;
GRANT SELECT ON public.judge_applications TO authenticated;

ALTER TABLE public.invites DROP CONSTRAINT IF EXISTS invites_kind_check;
ALTER TABLE public.invites ADD CONSTRAINT invites_kind_check
  CHECK (kind IN ('safety', 'instructor', 'judge'));

CREATE OR REPLACE FUNCTION public.create_invite(p_kind text, p_days integer DEFAULT 14)
RETURNS text
LANGUAGE plpgsql SECURITY DEFINER
SET search_path = public
AS $$
DECLARE v_token text;
BEGIN
  IF NOT is_admin_or_president() THEN
    RAISE EXCEPTION 'only an admin can create an invite' USING ERRCODE = '42501';
  END IF;
  IF p_kind NOT IN ('safety', 'instructor', 'judge') THEN RAISE EXCEPTION 'unknown invite kind'; END IF;
  IF p_days IS NULL OR p_days < 1 OR p_days > 90 THEN RAISE EXCEPTION 'expiry must be 1 to 90 days'; END IF;
  UPDATE invites SET revoked_at = now() WHERE kind = p_kind AND revoked_at IS NULL;
  v_token := replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', '');
  INSERT INTO invites (token, kind, created_by, expires_at)
  VALUES (v_token, p_kind, auth.uid(), now() + make_interval(days => p_days));
  RETURN v_token;
END;
$$;

CREATE OR REPLACE FUNCTION public.redeem_invite(p_token text, p_kind text, p_details jsonb DEFAULT '{}'::jsonb)
RETURNS text
LANGUAGE plpgsql SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_status text;
  v_new boolean := false;
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'sign in first' USING ERRCODE = '42501'; END IF;
  IF invite_status(p_token, p_kind) <> 'valid' THEN
    RAISE EXCEPTION 'this invite link has expired or is not valid';
  END IF;

  IF p_kind = 'safety' THEN
    SELECT safety_status INTO v_status FROM profiles WHERE id = auth.uid();
    IF v_status IS NULL THEN
      UPDATE profiles SET safety_status = 'pending' WHERE id = auth.uid();
      v_status := 'pending';
      v_new := true;
    END IF;
  ELSIF p_kind = 'judge' THEN
    IF EXISTS (SELECT 1 FROM judges WHERE user_id = auth.uid()) THEN
      v_status := 'approved';
    ELSE
      INSERT INTO judge_applications (user_id, level, location)
      VALUES (auth.uid(), p_details->>'level', btrim(p_details->>'location'))
      ON CONFLICT (user_id) DO UPDATE
        SET level = EXCLUDED.level, location = EXCLUDED.location
      RETURNING (xmax = 0) INTO v_new;
      v_status := 'pending';
    END IF;
  ELSE
    IF EXISTS (SELECT 1 FROM instructors WHERE user_id = auth.uid()) THEN
      v_status := 'approved';
    ELSE
      INSERT INTO instructor_applications (user_id, agency, location, whatsapp)
      VALUES (auth.uid(), p_details->>'agency', btrim(p_details->>'location'), btrim(p_details->>'whatsapp'))
      ON CONFLICT (user_id) DO UPDATE
        SET agency = EXCLUDED.agency, location = EXCLUDED.location, whatsapp = EXCLUDED.whatsapp
      RETURNING (xmax = 0) INTO v_new;
      v_status := 'pending';
    END IF;
  END IF;

  IF v_new THEN UPDATE invites SET uses = uses + 1 WHERE token = p_token; END IF;
  RETURN v_status;
END;
$$;

-- Link an existing unclaimed listing (p_listing) or create one.
CREATE OR REPLACE FUNCTION public.approve_judge(p_user uuid, p_listing uuid DEFAULT NULL)
RETURNS uuid
LANGUAGE plpgsql SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_app  judge_applications%ROWTYPE;
  v_name text;
  v_id   uuid;
BEGIN
  IF NOT is_admin_or_president() THEN
    RAISE EXCEPTION 'only an admin can approve judges' USING ERRCODE = '42501';
  END IF;
  SELECT * INTO v_app FROM judge_applications WHERE user_id = p_user;
  IF NOT FOUND THEN RAISE EXCEPTION 'no application from this person'; END IF;
  IF EXISTS (SELECT 1 FROM judges WHERE user_id = p_user) THEN
    RAISE EXCEPTION 'this person is already linked to a directory listing';
  END IF;

  IF p_listing IS NOT NULL THEN
    UPDATE judges SET user_id = p_user
     WHERE id = p_listing AND user_id IS NULL
    RETURNING id INTO v_id;
    IF v_id IS NULL THEN RAISE EXCEPTION 'that listing does not exist or belongs to someone else'; END IF;
  ELSE
    SELECT nullif(btrim(full_name), '') INTO v_name FROM profiles WHERE id = p_user;
    IF v_name IS NULL THEN RAISE EXCEPTION 'this person has no name on their profile yet'; END IF;
    IF EXISTS (SELECT 1 FROM judges WHERE lower(name) = lower(v_name)) THEN
      RAISE EXCEPTION 'a judge called % is already listed: link that listing instead', v_name;
    END IF;
    INSERT INTO judges (name, level, location, user_id)
    VALUES (v_name, v_app.level, v_app.location, p_user)
    RETURNING id INTO v_id;
  END IF;

  DELETE FROM judge_applications WHERE user_id = p_user;
  RETURN v_id;
END;
$$;

CREATE OR REPLACE FUNCTION public.reject_judge(p_user uuid)
RETURNS void
LANGUAGE plpgsql SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NOT is_admin_or_president() THEN
    RAISE EXCEPTION 'only an admin can reject applications' USING ERRCODE = '42501';
  END IF;
  DELETE FROM judge_applications WHERE user_id = p_user;
END;
$$;

-- Approved safeties, for the public directory. Nothing beyond what the
-- directory shows: no email, role, bio or personal bests.
CREATE OR REPLACE FUNCTION public.safety_directory()
RETURNS TABLE (id uuid, full_name text, location text)
LANGUAGE sql STABLE SECURITY DEFINER
SET search_path = public
AS $$
  SELECT p.id, p.full_name, p.location
  FROM public.profiles p
  WHERE p.safety_status = 'approved' AND nullif(btrim(p.full_name), '') IS NOT NULL
  ORDER BY p.full_name;
$$;

-- public_profiles() gains is_judge for the profile badge. The return type
-- changes, so it is dropped and recreated with its grants.
DROP FUNCTION IF EXISTS public.public_profiles();
CREATE FUNCTION public.public_profiles()
RETURNS TABLE (
  id uuid, full_name text, location text, bio text, certifications text,
  personal_bests jsonb, is_public boolean, looking_for_buddy boolean,
  avatar_url text, is_safety boolean, is_judge boolean
)
LANGUAGE sql STABLE SECURITY DEFINER
SET search_path = public
AS $$
  SELECT p.id, p.full_name, p.location, p.bio, p.certifications,
         p.personal_bests, p.is_public, p.looking_for_buddy, p.avatar_url,
         coalesce(p.safety_status = 'approved', false),
         EXISTS (SELECT 1 FROM public.judges j WHERE j.user_id = p.id AND j.active)
  FROM public.profiles p
  WHERE p.is_public
     OR (auth.uid() IS NOT NULL AND (
           p.looking_for_buddy
        OR p.id = auth.uid()
        OR EXISTS (SELECT 1 FROM public.buddy_requests b
                   WHERE (b.sender_id = auth.uid() AND b.recipient_id = p.id)
                      OR (b.recipient_id = auth.uid() AND b.sender_id = p.id))));
$$;

REVOKE EXECUTE ON FUNCTION
  public.create_invite(text, integer), public.redeem_invite(text, text, jsonb),
  public.approve_judge(uuid, uuid), public.reject_judge(uuid),
  public.safety_directory(), public.public_profiles()
  FROM PUBLIC;
REVOKE EXECUTE ON FUNCTION
  public.create_invite(text, integer), public.redeem_invite(text, text, jsonb),
  public.approve_judge(uuid, uuid), public.reject_judge(uuid)
  FROM anon;
GRANT EXECUTE ON FUNCTION
  public.create_invite(text, integer), public.redeem_invite(text, text, jsonb),
  public.approve_judge(uuid, uuid), public.reject_judge(uuid)
  TO authenticated;
GRANT EXECUTE ON FUNCTION public.safety_directory(), public.public_profiles() TO anon, authenticated;
