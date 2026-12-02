-- Instructor Course Booking + Waitlist
-- Ref: PRD 2026-07-18, project dypxiteqclbxdeyislec
--
-- Apply via Supabase MCP `apply_migration` (or Dashboard → SQL Editor).
-- Idempotent where practical (IF NOT EXISTS / DROP POLICY IF EXISTS).

-- =============================================================================
-- 1. Extend `profiles.role` to allow 'instructor'
-- =============================================================================
ALTER TABLE public.profiles
  DROP CONSTRAINT IF EXISTS profiles_role_check;
ALTER TABLE public.profiles
  ADD CONSTRAINT profiles_role_check
  CHECK (role = ANY (ARRAY[
    'member','leader','admin','president',
    'foundational_member','content_leader','instructor'
  ]));

-- =============================================================================
-- 2. Alter `instructors` — link to auth, add slug + whatsapp
-- =============================================================================
ALTER TABLE public.instructors
  ADD COLUMN IF NOT EXISTS user_id  uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS slug     text,
  ADD COLUMN IF NOT EXISTS whatsapp text;

-- Backfill slugs from name (idempotent; only sets NULL rows)
UPDATE public.instructors
SET slug = regexp_replace(
  regexp_replace(lower(name), '[^a-z0-9]+', '-', 'g'),
  '(^-|-$)', '', 'g'
)
WHERE slug IS NULL;

-- Handle any accidental collisions from backfill (append -2, -3, …)
WITH ranked AS (
  SELECT id, slug,
         row_number() OVER (PARTITION BY slug ORDER BY created_at NULLS LAST, id) AS rn
  FROM public.instructors
)
UPDATE public.instructors i
SET slug = ranked.slug || '-' || ranked.rn
FROM ranked
WHERE i.id = ranked.id AND ranked.rn > 1;

ALTER TABLE public.instructors
  ALTER COLUMN slug SET NOT NULL;
CREATE UNIQUE INDEX IF NOT EXISTS instructors_slug_key ON public.instructors(slug);

-- =============================================================================
-- 3. `courses`
-- =============================================================================
CREATE TABLE IF NOT EXISTS public.courses (
  id            uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  instructor_id uuid        NOT NULL REFERENCES public.instructors(id) ON DELETE CASCADE,
  type          text        NOT NULL CHECK (type IN ('depth','pool')),
  title         text        NOT NULL,
  description   text,
  location      text        NOT NULL,
  start_date    date        NOT NULL,
  end_date      date        NOT NULL CHECK (end_date >= start_date),
  max_students  int         NOT NULL,
  status        text        NOT NULL DEFAULT 'open'
                            CHECK (status IN ('open','full','cancelled','completed')),
  created_at    timestamptz NOT NULL DEFAULT now(),
  updated_at    timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS courses_instructor_start_idx
  ON public.courses(instructor_id, start_date);

-- Server-side capacity by type (never trust client input for max_students)
CREATE OR REPLACE FUNCTION public.enforce_course_capacity_by_type()
RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  NEW.max_students := CASE NEW.type WHEN 'depth' THEN 4 WHEN 'pool' THEN 6 END;
  NEW.updated_at   := now();
  RETURN NEW;
END $$;

DROP TRIGGER IF EXISTS courses_set_capacity ON public.courses;
CREATE TRIGGER courses_set_capacity
  BEFORE INSERT OR UPDATE ON public.courses
  FOR EACH ROW EXECUTE FUNCTION public.enforce_course_capacity_by_type();

-- =============================================================================
-- 4. `course_registrations`
-- =============================================================================
CREATE TABLE IF NOT EXISTS public.course_registrations (
  id              uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  course_id       uuid        NOT NULL REFERENCES public.courses(id) ON DELETE CASCADE,
  student_name    text        NOT NULL,
  whatsapp_number text        NOT NULL,
  email           text        NOT NULL,
  cancel_token    uuid        NOT NULL DEFAULT gen_random_uuid(),
  status          text        NOT NULL DEFAULT 'confirmed'
                              CHECK (status IN ('confirmed','cancelled')),
  created_at      timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS course_registrations_course_status_idx
  ON public.course_registrations(course_id, status);
-- Only one active confirmed reg per WhatsApp per course
CREATE UNIQUE INDEX IF NOT EXISTS course_registrations_uniq_active
  ON public.course_registrations(course_id, whatsapp_number)
  WHERE status = 'confirmed';

-- =============================================================================
-- 5. `course_waitlist` (max 3 per course, enforced in RPC)
-- =============================================================================
CREATE TABLE IF NOT EXISTS public.course_waitlist (
  id              uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  course_id       uuid        NOT NULL REFERENCES public.courses(id) ON DELETE CASCADE,
  student_name    text        NOT NULL,
  whatsapp_number text        NOT NULL,
  email           text        NOT NULL,
  cancel_token    uuid        NOT NULL DEFAULT gen_random_uuid(),
  position        int         NOT NULL,
  created_at      timestamptz NOT NULL DEFAULT now(),
  UNIQUE (course_id, whatsapp_number),
  UNIQUE (course_id, position),
  CHECK (position BETWEEN 1 AND 3)
);
CREATE INDEX IF NOT EXISTS course_waitlist_course_pos_idx
  ON public.course_waitlist(course_id, position);

-- =============================================================================
-- 6. Course status maintenance (open ↔ full) driven by registration changes
-- =============================================================================
CREATE OR REPLACE FUNCTION public.recompute_course_status(p_course_id uuid)
RETURNS void LANGUAGE plpgsql AS $$
DECLARE
  v_max  int;
  v_curr text;
  v_cnt  int;
BEGIN
  SELECT max_students, status INTO v_max, v_curr
    FROM public.courses WHERE id = p_course_id FOR UPDATE;
  IF v_curr IN ('cancelled','completed') THEN RETURN; END IF;

  SELECT count(*) INTO v_cnt
    FROM public.course_registrations
    WHERE course_id = p_course_id AND status = 'confirmed';

  UPDATE public.courses
     SET status = CASE WHEN v_cnt >= v_max THEN 'full' ELSE 'open' END,
         updated_at = now()
   WHERE id = p_course_id;
END $$;

-- =============================================================================
-- 7. RPCs (security definer — bypass RLS, enforce their own rules)
-- =============================================================================

-- 7a. Student registers for a course
CREATE OR REPLACE FUNCTION public.register_for_course(
  p_course_id       uuid,
  p_student_name    text,
  p_whatsapp_number text,
  p_email           text
) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_course     public.courses%ROWTYPE;
  v_conf_count int;
  v_reg_id     uuid;
  v_token      uuid;
  v_norm_wa    text;
BEGIN
  -- Normalize WhatsApp: strip spaces/dashes/parens, keep leading +
  v_norm_wa := regexp_replace(trim(p_whatsapp_number), '[^0-9+]', '', 'g');
  IF v_norm_wa !~ '^\+?[0-9]{8,15}$' THEN
    RAISE EXCEPTION 'invalid_whatsapp' USING ERRCODE = 'P0001';
  END IF;
  IF p_email !~* '^[^@\s]+@[^@\s]+\.[^@\s]+$' THEN
    RAISE EXCEPTION 'invalid_email' USING ERRCODE = 'P0001';
  END IF;
  IF length(trim(p_student_name)) < 2 THEN
    RAISE EXCEPTION 'invalid_name' USING ERRCODE = 'P0001';
  END IF;

  SELECT * INTO v_course FROM public.courses WHERE id = p_course_id FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'course_not_found' USING ERRCODE = 'P0001';
  END IF;
  IF v_course.status IN ('cancelled','completed') THEN
    RAISE EXCEPTION 'course_closed' USING ERRCODE = 'P0001';
  END IF;

  -- Duplicate guard (active confirmed reg)
  IF EXISTS (
    SELECT 1 FROM public.course_registrations
     WHERE course_id = p_course_id
       AND whatsapp_number = v_norm_wa
       AND status = 'confirmed'
  ) THEN
    RAISE EXCEPTION 'already_registered' USING ERRCODE = 'P0001';
  END IF;

  SELECT count(*) INTO v_conf_count
    FROM public.course_registrations
   WHERE course_id = p_course_id AND status = 'confirmed';

  IF v_conf_count >= v_course.max_students THEN
    RAISE EXCEPTION 'course_full' USING ERRCODE = 'P0001';
  END IF;

  INSERT INTO public.course_registrations
    (course_id, student_name, whatsapp_number, email)
  VALUES
    (p_course_id, trim(p_student_name), v_norm_wa, lower(trim(p_email)))
  RETURNING id, cancel_token INTO v_reg_id, v_token;

  PERFORM public.recompute_course_status(p_course_id);

  -- Notify instructor (best-effort; ignore if notifications table missing)
  BEGIN
    INSERT INTO public.notifications (user_id, type, payload)
    SELECT i.user_id,
           'course_registration',
           jsonb_build_object(
             'course_id',       v_course.id,
             'course_title',    v_course.title,
             'student_name',    trim(p_student_name),
             'whatsapp_number', v_norm_wa,
             'email',           lower(trim(p_email))
           )
      FROM public.instructors i
     WHERE i.id = v_course.instructor_id AND i.user_id IS NOT NULL;
  EXCEPTION WHEN undefined_table THEN NULL;
  END;

  RETURN jsonb_build_object(
    'registration_id', v_reg_id,
    'cancel_token',    v_token,
    'status',          'confirmed'
  );
END $$;

REVOKE ALL ON FUNCTION public.register_for_course(uuid,text,text,text) FROM public;
GRANT EXECUTE ON FUNCTION public.register_for_course(uuid,text,text,text) TO anon, authenticated;

-- 7b. Student joins waitlist
CREATE OR REPLACE FUNCTION public.join_course_waitlist(
  p_course_id       uuid,
  p_student_name    text,
  p_whatsapp_number text,
  p_email           text
) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_course    public.courses%ROWTYPE;
  v_wait_cnt  int;
  v_next_pos  int;
  v_wl_id     uuid;
  v_token     uuid;
  v_norm_wa   text;
BEGIN
  v_norm_wa := regexp_replace(trim(p_whatsapp_number), '[^0-9+]', '', 'g');
  IF v_norm_wa !~ '^\+?[0-9]{8,15}$' THEN
    RAISE EXCEPTION 'invalid_whatsapp' USING ERRCODE = 'P0001';
  END IF;
  IF p_email !~* '^[^@\s]+@[^@\s]+\.[^@\s]+$' THEN
    RAISE EXCEPTION 'invalid_email' USING ERRCODE = 'P0001';
  END IF;
  IF length(trim(p_student_name)) < 2 THEN
    RAISE EXCEPTION 'invalid_name' USING ERRCODE = 'P0001';
  END IF;

  SELECT * INTO v_course FROM public.courses WHERE id = p_course_id FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'course_not_found' USING ERRCODE = 'P0001';
  END IF;
  IF v_course.status IN ('cancelled','completed') THEN
    RAISE EXCEPTION 'course_closed' USING ERRCODE = 'P0001';
  END IF;

  -- Only waitlist a full course
  IF v_course.status <> 'full' THEN
    RAISE EXCEPTION 'course_has_spots' USING ERRCODE = 'P0001';
  END IF;

  IF EXISTS (
    SELECT 1 FROM public.course_waitlist
     WHERE course_id = p_course_id AND whatsapp_number = v_norm_wa
  ) THEN
    RAISE EXCEPTION 'already_waitlisted' USING ERRCODE = 'P0001';
  END IF;

  -- Also block if already confirmed
  IF EXISTS (
    SELECT 1 FROM public.course_registrations
     WHERE course_id = p_course_id
       AND whatsapp_number = v_norm_wa
       AND status = 'confirmed'
  ) THEN
    RAISE EXCEPTION 'already_registered' USING ERRCODE = 'P0001';
  END IF;

  SELECT count(*), coalesce(max(position),0)+1
    INTO v_wait_cnt, v_next_pos
    FROM public.course_waitlist WHERE course_id = p_course_id;

  IF v_wait_cnt >= 3 THEN
    RAISE EXCEPTION 'waitlist_full' USING ERRCODE = 'P0001';
  END IF;

  INSERT INTO public.course_waitlist
    (course_id, student_name, whatsapp_number, email, position)
  VALUES
    (p_course_id, trim(p_student_name), v_norm_wa, lower(trim(p_email)), v_next_pos)
  RETURNING id, cancel_token INTO v_wl_id, v_token;

  BEGIN
    INSERT INTO public.notifications (user_id, type, payload)
    SELECT i.user_id,
           'course_waitlist_join',
           jsonb_build_object(
             'course_id',       v_course.id,
             'course_title',    v_course.title,
             'student_name',    trim(p_student_name),
             'whatsapp_number', v_norm_wa,
             'email',           lower(trim(p_email)),
             'position',        v_next_pos
           )
      FROM public.instructors i
     WHERE i.id = v_course.instructor_id AND i.user_id IS NOT NULL;
  EXCEPTION WHEN undefined_table THEN NULL;
  END;

  RETURN jsonb_build_object(
    'waitlist_id',  v_wl_id,
    'cancel_token', v_token,
    'position',     v_next_pos
  );
END $$;

REVOKE ALL ON FUNCTION public.join_course_waitlist(uuid,text,text,text) FROM public;
GRANT EXECUTE ON FUNCTION public.join_course_waitlist(uuid,text,text,text) TO anon, authenticated;

-- 7c. Student self-cancel (registration OR waitlist) via token
CREATE OR REPLACE FUNCTION public.cancel_by_token(p_token uuid)
RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_reg_id    uuid;
  v_course_id uuid;
  v_wl_id     uuid;
BEGIN
  UPDATE public.course_registrations
     SET status = 'cancelled'
   WHERE cancel_token = p_token AND status = 'confirmed'
   RETURNING id, course_id INTO v_reg_id, v_course_id;

  IF v_reg_id IS NOT NULL THEN
    PERFORM public.recompute_course_status(v_course_id);
    RETURN jsonb_build_object('cancelled','registration');
  END IF;

  DELETE FROM public.course_waitlist
   WHERE cancel_token = p_token
   RETURNING id, course_id INTO v_wl_id, v_course_id;

  IF v_wl_id IS NOT NULL THEN
    -- Compact positions for the affected course
    WITH ordered AS (
      SELECT id, row_number() OVER (ORDER BY position) AS new_pos
        FROM public.course_waitlist WHERE course_id = v_course_id
    )
    UPDATE public.course_waitlist w
       SET position = ordered.new_pos
      FROM ordered
     WHERE w.id = ordered.id;
    RETURN jsonb_build_object('cancelled','waitlist');
  END IF;

  RAISE EXCEPTION 'token_not_found' USING ERRCODE = 'P0001';
END $$;

REVOKE ALL ON FUNCTION public.cancel_by_token(uuid) FROM public;
GRANT EXECUTE ON FUNCTION public.cancel_by_token(uuid) TO anon, authenticated;

-- 7d. Instructor cancels a student's registration (frees the spot)
CREATE OR REPLACE FUNCTION public.instructor_cancel_registration(p_registration_id uuid)
RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_reg       public.course_registrations%ROWTYPE;
  v_course    public.courses%ROWTYPE;
  v_caller    uuid := auth.uid();
  v_role      text;
BEGIN
  IF v_caller IS NULL THEN
    RAISE EXCEPTION 'not_authenticated' USING ERRCODE = 'P0001';
  END IF;

  SELECT * INTO v_reg FROM public.course_registrations WHERE id = p_registration_id FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'registration_not_found' USING ERRCODE = 'P0001';
  END IF;

  SELECT * INTO v_course FROM public.courses WHERE id = v_reg.course_id;
  SELECT role INTO v_role FROM public.profiles WHERE id = v_caller;

  IF NOT (
    v_role IN ('admin','president')
    OR EXISTS (
      SELECT 1 FROM public.instructors
       WHERE id = v_course.instructor_id AND user_id = v_caller
    )
  ) THEN
    RAISE EXCEPTION 'not_authorized' USING ERRCODE = 'P0001';
  END IF;

  UPDATE public.course_registrations
     SET status = 'cancelled'
   WHERE id = p_registration_id AND status = 'confirmed';

  PERFORM public.recompute_course_status(v_reg.course_id);
  RETURN jsonb_build_object('cancelled', p_registration_id);
END $$;

REVOKE ALL ON FUNCTION public.instructor_cancel_registration(uuid) FROM public;
GRANT EXECUTE ON FUNCTION public.instructor_cancel_registration(uuid) TO authenticated;

-- 7e. Instructor promotes a waitlist entry to confirmed registration
CREATE OR REPLACE FUNCTION public.instructor_promote_waitlist(p_waitlist_id uuid)
RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_wl        public.course_waitlist%ROWTYPE;
  v_course    public.courses%ROWTYPE;
  v_caller    uuid := auth.uid();
  v_role      text;
  v_conf_cnt  int;
  v_new_reg   uuid;
  v_new_tok   uuid;
BEGIN
  IF v_caller IS NULL THEN
    RAISE EXCEPTION 'not_authenticated' USING ERRCODE = 'P0001';
  END IF;

  SELECT * INTO v_wl FROM public.course_waitlist WHERE id = p_waitlist_id FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'waitlist_not_found' USING ERRCODE = 'P0001';
  END IF;

  SELECT * INTO v_course FROM public.courses WHERE id = v_wl.course_id FOR UPDATE;
  SELECT role INTO v_role FROM public.profiles WHERE id = v_caller;

  IF NOT (
    v_role IN ('admin','president')
    OR EXISTS (
      SELECT 1 FROM public.instructors
       WHERE id = v_course.instructor_id AND user_id = v_caller
    )
  ) THEN
    RAISE EXCEPTION 'not_authorized' USING ERRCODE = 'P0001';
  END IF;

  IF v_course.status IN ('cancelled','completed') THEN
    RAISE EXCEPTION 'course_closed' USING ERRCODE = 'P0001';
  END IF;

  SELECT count(*) INTO v_conf_cnt
    FROM public.course_registrations
   WHERE course_id = v_course.id AND status = 'confirmed';
  IF v_conf_cnt >= v_course.max_students THEN
    RAISE EXCEPTION 'course_full' USING ERRCODE = 'P0001';
  END IF;

  INSERT INTO public.course_registrations
    (course_id, student_name, whatsapp_number, email)
  VALUES
    (v_wl.course_id, v_wl.student_name, v_wl.whatsapp_number, v_wl.email)
  RETURNING id, cancel_token INTO v_new_reg, v_new_tok;

  DELETE FROM public.course_waitlist WHERE id = p_waitlist_id;

  -- Compact remaining positions
  WITH ordered AS (
    SELECT id, row_number() OVER (ORDER BY position) AS new_pos
      FROM public.course_waitlist WHERE course_id = v_wl.course_id
  )
  UPDATE public.course_waitlist w
     SET position = ordered.new_pos
    FROM ordered
   WHERE w.id = ordered.id;

  PERFORM public.recompute_course_status(v_wl.course_id);

  RETURN jsonb_build_object(
    'registration_id', v_new_reg,
    'cancel_token',    v_new_tok
  );
END $$;

REVOKE ALL ON FUNCTION public.instructor_promote_waitlist(uuid) FROM public;
GRANT EXECUTE ON FUNCTION public.instructor_promote_waitlist(uuid) TO authenticated;

-- =============================================================================
-- 8. RLS policies
-- =============================================================================

-- instructors: public read already assumed (existing behavior). Update policies for writes.
ALTER TABLE public.instructors ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Public read instructors"    ON public.instructors;
DROP POLICY IF EXISTS "Instructor self-update"     ON public.instructors;
DROP POLICY IF EXISTS "Admin write instructors"    ON public.instructors;

CREATE POLICY "Public read instructors" ON public.instructors
  FOR SELECT USING (true);

CREATE POLICY "Instructor self-update" ON public.instructors
  FOR UPDATE
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Admin write instructors" ON public.instructors
  FOR ALL
  USING (EXISTS (SELECT 1 FROM public.profiles
                  WHERE id = auth.uid() AND role IN ('admin','president')))
  WITH CHECK (EXISTS (SELECT 1 FROM public.profiles
                       WHERE id = auth.uid() AND role IN ('admin','president')));

-- courses: public read; instructor-owner or admin writes
ALTER TABLE public.courses ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Public read courses"       ON public.courses;
DROP POLICY IF EXISTS "Instructor manages own"    ON public.courses;
DROP POLICY IF EXISTS "Admin manages courses"     ON public.courses;

CREATE POLICY "Public read courses" ON public.courses
  FOR SELECT USING (true);

CREATE POLICY "Instructor manages own" ON public.courses
  FOR ALL
  USING (EXISTS (SELECT 1 FROM public.instructors
                  WHERE id = courses.instructor_id AND user_id = auth.uid()))
  WITH CHECK (EXISTS (SELECT 1 FROM public.instructors
                       WHERE id = courses.instructor_id AND user_id = auth.uid()));

CREATE POLICY "Admin manages courses" ON public.courses
  FOR ALL
  USING (EXISTS (SELECT 1 FROM public.profiles
                  WHERE id = auth.uid() AND role IN ('admin','president')))
  WITH CHECK (EXISTS (SELECT 1 FROM public.profiles
                       WHERE id = auth.uid() AND role IN ('admin','president')));

-- course_registrations: no public read/write. RPC (security definer) is the only write path.
-- Instructor/admin can SELECT their own roster.
ALTER TABLE public.course_registrations ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Instructor read roster"    ON public.course_registrations;
DROP POLICY IF EXISTS "Admin read roster"         ON public.course_registrations;

CREATE POLICY "Instructor read roster" ON public.course_registrations
  FOR SELECT
  USING (EXISTS (
    SELECT 1 FROM public.courses c
      JOIN public.instructors i ON i.id = c.instructor_id
     WHERE c.id = course_registrations.course_id AND i.user_id = auth.uid()
  ));

CREATE POLICY "Admin read roster" ON public.course_registrations
  FOR SELECT
  USING (EXISTS (SELECT 1 FROM public.profiles
                  WHERE id = auth.uid() AND role IN ('admin','president')));

-- course_waitlist: same shape as registrations
ALTER TABLE public.course_waitlist ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Instructor read waitlist"  ON public.course_waitlist;
DROP POLICY IF EXISTS "Admin read waitlist"       ON public.course_waitlist;

CREATE POLICY "Instructor read waitlist" ON public.course_waitlist
  FOR SELECT
  USING (EXISTS (
    SELECT 1 FROM public.courses c
      JOIN public.instructors i ON i.id = c.instructor_id
     WHERE c.id = course_waitlist.course_id AND i.user_id = auth.uid()
  ));

CREATE POLICY "Admin read waitlist" ON public.course_waitlist
  FOR SELECT
  USING (EXISTS (SELECT 1 FROM public.profiles
                  WHERE id = auth.uid() AND role IN ('admin','president')));

-- =============================================================================
-- 9. Public read-only view of waitlist counts (so public page can show "N of 3 waiting"
--     without exposing PII)
-- =============================================================================
CREATE OR REPLACE VIEW public.course_waitlist_counts AS
  SELECT course_id, count(*)::int AS waiting
    FROM public.course_waitlist
   GROUP BY course_id;
GRANT SELECT ON public.course_waitlist_counts TO anon, authenticated;

-- =============================================================================
-- 10. Also a public read-only view of confirmed registration counts per course
-- =============================================================================
CREATE OR REPLACE VIEW public.course_registration_counts AS
  SELECT course_id, count(*)::int AS confirmed
    FROM public.course_registrations
   WHERE status = 'confirmed'
   GROUP BY course_id;
GRANT SELECT ON public.course_registration_counts TO anon, authenticated;
