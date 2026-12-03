-- =============================================================================
-- Safeties, and a shared invite link to join them. Built 2026-12-03 so the
-- safeties can be the electorate (and candidates) of the Head / VP of Safety
-- election.
--
-- "Safety" is a status next to the role, not a role: a person has one role,
-- and making the president a safety must not stop them being president.
--
-- The link is shared (one link for the safeties' group), so on its own it
-- proves nothing: it can be forwarded, and one person can sign up twice.
-- Redeeming it therefore only makes you *pending*. An admin approves each
-- person before they count, and only approved safeties are offered as voters.
--
-- Only an admin, or redeem_safety_invite() with a live token, can change
-- safety_status: a member cannot mark themselves approved through the
-- "write own row" policy (same reasoning as the role guard).
-- =============================================================================

ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS safety_status text
  CHECK (safety_status IN ('pending', 'approved'));

CREATE OR REPLACE FUNCTION public.guard_profile_safety()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  -- Scripts, the service role and SECURITY DEFINER functions are trusted.
  IF current_user NOT IN ('authenticated', 'anon') THEN RETURN NEW; END IF;
  IF TG_OP = 'UPDATE' AND NEW.safety_status IS NOT DISTINCT FROM OLD.safety_status THEN RETURN NEW; END IF;
  IF TG_OP = 'INSERT' AND NEW.safety_status IS NULL THEN RETURN NEW; END IF;
  IF NOT is_admin_or_president() THEN
    RAISE EXCEPTION 'only an admin can change safety status' USING ERRCODE = '42501';
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS profiles_safety_guard ON public.profiles;
CREATE TRIGGER profiles_safety_guard
  BEFORE INSERT OR UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.guard_profile_safety();

CREATE TABLE IF NOT EXISTS public.safety_invites (
  token      text PRIMARY KEY,
  created_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  expires_at timestamptz NOT NULL,
  revoked_at timestamptz,
  uses       integer NOT NULL DEFAULT 0
);
ALTER TABLE public.safety_invites ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "safety invites: admin reads" ON public.safety_invites;
CREATE POLICY "safety invites: admin reads" ON public.safety_invites
  FOR SELECT TO authenticated USING (is_admin_or_president());
REVOKE ALL ON public.safety_invites FROM PUBLIC, anon, authenticated;
GRANT SELECT ON public.safety_invites TO authenticated;

-- One live link at a time: making a new one revokes the old.
CREATE OR REPLACE FUNCTION public.create_safety_invite(p_days integer DEFAULT 14)
RETURNS text
LANGUAGE plpgsql SECURITY DEFINER
SET search_path = public
AS $$
DECLARE v_token text;
BEGIN
  IF NOT is_admin_or_president() THEN
    RAISE EXCEPTION 'only an admin can create an invite' USING ERRCODE = '42501';
  END IF;
  IF p_days IS NULL OR p_days < 1 OR p_days > 90 THEN RAISE EXCEPTION 'expiry must be 1 to 90 days'; END IF;
  UPDATE safety_invites SET revoked_at = now() WHERE revoked_at IS NULL;
  -- Two random UUIDs: 244 random bits, URL-safe.
  v_token := replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', '');
  INSERT INTO safety_invites (token, created_by, expires_at)
  VALUES (v_token, auth.uid(), now() + make_interval(days => p_days));
  RETURN v_token;
END;
$$;

CREATE OR REPLACE FUNCTION public.revoke_safety_invites()
RETURNS void
LANGUAGE plpgsql SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NOT is_admin_or_president() THEN
    RAISE EXCEPTION 'only an admin can revoke invites' USING ERRCODE = '42501';
  END IF;
  UPDATE safety_invites SET revoked_at = now() WHERE revoked_at IS NULL;
END;
$$;

-- For the landing page: says only whether the link works, nothing else.
CREATE OR REPLACE FUNCTION public.safety_invite_status(p_token text)
RETURNS text
LANGUAGE sql STABLE SECURITY DEFINER
SET search_path = public
AS $$
  SELECT CASE
    WHEN i.token IS NULL THEN 'invalid'
    WHEN i.revoked_at IS NOT NULL OR i.expires_at <= now() THEN 'expired'
    ELSE 'valid' END
  FROM (SELECT 1) one
  LEFT JOIN safety_invites i ON i.token = p_token;
$$;

-- Returns the caller's status afterwards: 'pending' or 'approved'.
CREATE OR REPLACE FUNCTION public.redeem_safety_invite(p_token text)
RETURNS text
LANGUAGE plpgsql SECURITY DEFINER
SET search_path = public
AS $$
DECLARE v_status text;
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'sign in first' USING ERRCODE = '42501'; END IF;
  IF safety_invite_status(p_token) <> 'valid' THEN
    RAISE EXCEPTION 'this invite link has expired or is not valid';
  END IF;
  SELECT safety_status INTO v_status FROM profiles WHERE id = auth.uid();
  IF v_status IS NULL THEN
    UPDATE profiles SET safety_status = 'pending' WHERE id = auth.uid();
    UPDATE safety_invites SET uses = uses + 1 WHERE token = p_token;
    v_status := 'pending';
  END IF;
  RETURN v_status;
END;
$$;

-- Approve ('approved'), or reject / remove (NULL).
CREATE OR REPLACE FUNCTION public.set_safety_status(p_user uuid, p_status text)
RETURNS void
LANGUAGE plpgsql SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NOT is_admin_or_president() THEN
    RAISE EXCEPTION 'only an admin can approve safeties' USING ERRCODE = '42501';
  END IF;
  IF p_status IS NOT NULL AND p_status <> 'approved' THEN RAISE EXCEPTION 'status must be approved or null'; END IF;
  UPDATE profiles SET safety_status = p_status WHERE id = p_user;
END;
$$;

-- public_profiles() gains is_safety (approved only) for the profile badge.
-- The return type changes, so it is dropped and recreated with its grants.
DROP FUNCTION IF EXISTS public.public_profiles();
CREATE FUNCTION public.public_profiles()
RETURNS TABLE (
  id uuid, full_name text, location text, bio text, certifications text,
  personal_bests jsonb, is_public boolean, looking_for_buddy boolean,
  avatar_url text, is_safety boolean
)
LANGUAGE sql STABLE SECURITY DEFINER
SET search_path = public
AS $$
  SELECT p.id, p.full_name, p.location, p.bio, p.certifications,
         p.personal_bests, p.is_public, p.looking_for_buddy, p.avatar_url,
         coalesce(p.safety_status = 'approved', false)
  FROM public.profiles p
  WHERE p.is_public
     OR (auth.uid() IS NOT NULL AND (
           p.looking_for_buddy
        OR p.id = auth.uid()
        OR EXISTS (SELECT 1 FROM public.buddy_requests b
                   WHERE (b.sender_id = auth.uid() AND b.recipient_id = p.id)
                      OR (b.recipient_id = auth.uid() AND b.sender_id = p.id))));
$$;

REVOKE EXECUTE ON FUNCTION public.guard_profile_safety() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION
  public.create_safety_invite(integer), public.revoke_safety_invites(),
  public.redeem_safety_invite(text), public.set_safety_status(uuid, text),
  public.safety_invite_status(text), public.public_profiles()
  FROM PUBLIC;
REVOKE EXECUTE ON FUNCTION
  public.create_safety_invite(integer), public.revoke_safety_invites(),
  public.redeem_safety_invite(text), public.set_safety_status(uuid, text)
  FROM anon;
GRANT EXECUTE ON FUNCTION
  public.create_safety_invite(integer), public.revoke_safety_invites(),
  public.redeem_safety_invite(text), public.set_safety_status(uuid, text)
  TO authenticated;
GRANT EXECUTE ON FUNCTION public.safety_invite_status(text), public.public_profiles()
  TO anon, authenticated;
