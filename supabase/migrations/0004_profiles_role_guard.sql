-- =============================================================================
-- Stop members promoting themselves.
--
-- The "write own row" policy on profiles covers every column, including
-- `role`, so any signed-in user could run
--   supabase.from("profiles").update({ role: "admin" }).eq("id", <own id>)
-- and get the admin portal plus every admin-gated RLS policy. Verified on prod
-- 2026-10-30 with a throwaway account (deleted afterwards); no existing account
-- had used it.
--
-- RLS cannot restrict a single column, so a trigger does it: only an admin or
-- president may change `role`, and a self-inserted row must be a plain member.
--
-- SECURITY INVOKER on purpose: current_user is then 'authenticated' / 'anon'
-- for API requests, but 'service_role' for scripts and the function owner for
-- SECURITY DEFINER callers (the signup trigger), which are left alone.
-- =============================================================================

CREATE OR REPLACE FUNCTION public.guard_profile_role()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  IF current_user NOT IN ('authenticated', 'anon') THEN
    RETURN NEW;
  END IF;

  IF TG_OP = 'UPDATE' AND NEW.role IS NOT DISTINCT FROM OLD.role THEN
    RETURN NEW;
  END IF;
  IF TG_OP = 'INSERT' AND coalesce(NEW.role, 'member') = 'member' THEN
    RETURN NEW;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() AND role IN ('admin', 'president')
  ) THEN
    RAISE EXCEPTION 'only an admin or president can change a role'
      USING ERRCODE = '42501';
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS profiles_role_guard ON public.profiles;
CREATE TRIGGER profiles_role_guard
  BEFORE INSERT OR UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.guard_profile_role();
