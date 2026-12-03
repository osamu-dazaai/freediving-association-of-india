-- =============================================================================
-- Invite links for instructors as well as safeties. Built 2026-12-03.
--
-- 0004 made a safety-only invite table. This generalises it to one table with
-- a `kind`, so there is one landing page (/join/<kind>) and one way to make,
-- revoke and redeem a link. No safety link had been issued, so nothing in
-- circulation breaks.
--
-- Same rule as safeties: a shared link proves nothing on its own, so
-- redeeming it only files an application that an admin approves.
--
-- An instructor applicant gives their agency, location and WhatsApp. On
-- approval the admin either links them to their existing directory listing or
-- creates a new one from those details. Their role becomes `instructor`, unless
-- it is already something above member (an admin or the president who
-- teaches stays admin or president); the listing link alone is what lets them
-- manage their own courses.
-- =============================================================================

ALTER TABLE IF EXISTS public.safety_invites RENAME TO invites;
ALTER TABLE public.invites ADD COLUMN IF NOT EXISTS kind text NOT NULL DEFAULT 'safety';
ALTER TABLE public.invites ALTER COLUMN kind DROP DEFAULT;
ALTER TABLE public.invites DROP CONSTRAINT IF EXISTS invites_kind_check;
ALTER TABLE public.invites ADD CONSTRAINT invites_kind_check CHECK (kind IN ('safety', 'instructor'));

DROP POLICY IF EXISTS "safety invites: admin reads" ON public.invites;
DROP POLICY IF EXISTS "invites: admin reads" ON public.invites;
CREATE POLICY "invites: admin reads" ON public.invites
  FOR SELECT TO authenticated USING (is_admin_or_president());

DROP FUNCTION IF EXISTS public.create_safety_invite(integer);
DROP FUNCTION IF EXISTS public.revoke_safety_invites();
DROP FUNCTION IF EXISTS public.redeem_safety_invite(text);
DROP FUNCTION IF EXISTS public.safety_invite_status(text);

CREATE TABLE IF NOT EXISTS public.instructor_applications (
  user_id    uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  agency     text NOT NULL CHECK (agency IN ('Molchanovs', 'AIDA', 'SSI', 'PADI')),
  location   text NOT NULL CHECK (length(btrim(location)) BETWEEN 1 AND 100),
  whatsapp   text NOT NULL CHECK (whatsapp ~ '^\+?[0-9 ()-]{7,20}$'),
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.instructor_applications ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "instructor applications: own row or admin" ON public.instructor_applications;
CREATE POLICY "instructor applications: own row or admin" ON public.instructor_applications
  FOR SELECT TO authenticated USING (user_id = auth.uid() OR is_admin_or_president());
REVOKE ALL ON public.instructor_applications FROM PUBLIC, anon, authenticated;
GRANT SELECT ON public.instructor_applications TO authenticated;

-- One live link per kind: making a new one revokes the old one of that kind.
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
  IF p_kind NOT IN ('safety', 'instructor') THEN RAISE EXCEPTION 'unknown invite kind'; END IF;
  IF p_days IS NULL OR p_days < 1 OR p_days > 90 THEN RAISE EXCEPTION 'expiry must be 1 to 90 days'; END IF;
  UPDATE invites SET revoked_at = now() WHERE kind = p_kind AND revoked_at IS NULL;
  v_token := replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', '');
  INSERT INTO invites (token, kind, created_by, expires_at)
  VALUES (v_token, p_kind, auth.uid(), now() + make_interval(days => p_days));
  RETURN v_token;
END;
$$;

CREATE OR REPLACE FUNCTION public.revoke_invites(p_kind text)
RETURNS void
LANGUAGE plpgsql SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NOT is_admin_or_president() THEN
    RAISE EXCEPTION 'only an admin can revoke invites' USING ERRCODE = '42501';
  END IF;
  UPDATE invites SET revoked_at = now() WHERE kind = p_kind AND revoked_at IS NULL;
END;
$$;

-- For the landing page: whether the link works, and for which kind. The kind
-- is in the URL anyway, so this reveals nothing new.
CREATE OR REPLACE FUNCTION public.invite_status(p_token text, p_kind text)
RETURNS text
LANGUAGE sql STABLE SECURITY DEFINER
SET search_path = public
AS $$
  SELECT CASE
    WHEN i.token IS NULL THEN 'invalid'
    WHEN i.revoked_at IS NOT NULL OR i.expires_at <= now() THEN 'expired'
    ELSE 'valid' END
  FROM (SELECT 1) one
  LEFT JOIN invites i ON i.token = p_token AND i.kind = p_kind;
$$;

-- Returns the caller's status afterwards: 'pending' or 'approved'.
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

-- Approve an instructor application: link an existing listing (p_listing) or
-- create one, then make them an instructor if they were a plain member.
CREATE OR REPLACE FUNCTION public.approve_instructor(p_user uuid, p_listing uuid DEFAULT NULL)
RETURNS uuid
LANGUAGE plpgsql SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_app  instructor_applications%ROWTYPE;
  v_name text;
  v_base text;
  v_slug text;
  v_n    integer := 2;
  v_id   uuid;
BEGIN
  IF NOT is_admin_or_president() THEN
    RAISE EXCEPTION 'only an admin can approve instructors' USING ERRCODE = '42501';
  END IF;
  SELECT * INTO v_app FROM instructor_applications WHERE user_id = p_user;
  IF NOT FOUND THEN RAISE EXCEPTION 'no application from this person'; END IF;
  IF EXISTS (SELECT 1 FROM instructors WHERE user_id = p_user) THEN
    RAISE EXCEPTION 'this person is already linked to a directory listing';
  END IF;

  IF p_listing IS NOT NULL THEN
    UPDATE instructors
       SET user_id = p_user,
           whatsapp = coalesce(nullif(btrim(whatsapp), ''), v_app.whatsapp)
     WHERE id = p_listing AND user_id IS NULL
    RETURNING id INTO v_id;
    IF v_id IS NULL THEN RAISE EXCEPTION 'that listing does not exist or belongs to someone else'; END IF;
  ELSE
    SELECT nullif(btrim(full_name), '') INTO v_name FROM profiles WHERE id = p_user;
    IF v_name IS NULL THEN RAISE EXCEPTION 'this person has no name on their profile yet'; END IF;
    v_base := coalesce(nullif(btrim(regexp_replace(lower(v_name), '[^a-z0-9]+', '-', 'g'), '-'), ''), 'instructor');
    v_slug := v_base;
    WHILE EXISTS (SELECT 1 FROM instructors WHERE slug = v_slug) LOOP
      v_slug := v_base || '-' || v_n;
      v_n := v_n + 1;
    END LOOP;
    INSERT INTO instructors (name, agency, location, whatsapp, slug, user_id)
    VALUES (v_name, v_app.agency, v_app.location, v_app.whatsapp, v_slug, p_user)
    RETURNING id INTO v_id;
  END IF;

  UPDATE profiles SET role = 'instructor' WHERE id = p_user AND role = 'member';
  DELETE FROM instructor_applications WHERE user_id = p_user;
  RETURN v_id;
END;
$$;

CREATE OR REPLACE FUNCTION public.reject_instructor(p_user uuid)
RETURNS void
LANGUAGE plpgsql SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NOT is_admin_or_president() THEN
    RAISE EXCEPTION 'only an admin can reject applications' USING ERRCODE = '42501';
  END IF;
  DELETE FROM instructor_applications WHERE user_id = p_user;
END;
$$;

REVOKE EXECUTE ON FUNCTION
  public.create_invite(text, integer), public.revoke_invites(text),
  public.invite_status(text, text), public.redeem_invite(text, text, jsonb),
  public.approve_instructor(uuid, uuid), public.reject_instructor(uuid)
  FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION
  public.create_invite(text, integer), public.revoke_invites(text),
  public.redeem_invite(text, text, jsonb),
  public.approve_instructor(uuid, uuid), public.reject_instructor(uuid)
  TO authenticated;
GRANT EXECUTE ON FUNCTION public.invite_status(text, text) TO anon, authenticated;
