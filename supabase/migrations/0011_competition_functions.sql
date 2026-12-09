-- =============================================================================
-- Competition organiser: the functions every write goes through, and the
-- three public read functions. Built 2026-12-09. See 0010 for the model.
--
-- Roles used below (per competition, from competition_staff; site admins and
-- the president count as organiser everywhere):
--   organisers = organiser, head_judge
--   jury       = organiser, head_judge, judge, assistant_judge
--
-- Idempotent: applied by hand to production.
-- =============================================================================

CREATE OR REPLACE FUNCTION public.comp_require(p_comp uuid, p_roles text[], p_what text)
RETURNS void
LANGUAGE plpgsql STABLE SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF p_comp IS NULL OR NOT comp_has_role(p_comp, p_roles) THEN
    RAISE EXCEPTION 'only % can do that', p_what USING ERRCODE = '42501';
  END IF;
END;
$$;

-- -----------------------------------------------------------------------------
-- Setup (admins and the president create; organisers run)
-- -----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.create_competition(p_title text, p_venue text, p_starts_on date, p_ends_on date)
RETURNS text
LANGUAGE plpgsql SECURITY DEFINER
SET search_path = public
AS $$
DECLARE v_slug text; v_id uuid;
BEGIN
  IF NOT is_admin_or_president() THEN
    RAISE EXCEPTION 'only an admin or the president can create a competition' USING ERRCODE = '42501';
  END IF;
  -- Readable start, random end: the link cannot be guessed.
  v_slug := left(trim(both '-' from regexp_replace(lower(coalesce(p_title, '')), '[^a-z0-9]+', '-', 'g')), 50);
  v_slug := trim(both '-' from v_slug || '-' || substr(md5(gen_random_uuid()::text), 1, 10));
  INSERT INTO competitions (slug, title, venue, starts_on, ends_on, created_by)
  VALUES (v_slug, btrim(p_title), btrim(coalesce(p_venue, '')), p_starts_on, p_ends_on, auth.uid())
  RETURNING id INTO v_id;
  INSERT INTO competition_staff (competition_id, user_id, role) VALUES (v_id, auth.uid(), 'organiser');
  RETURN v_slug;
END;
$$;

CREATE OR REPLACE FUNCTION public.update_competition(
  p_comp uuid, p_title text, p_venue text, p_starts_on date, p_ends_on date,
  p_start_order text, p_depth_ap_margin numeric, p_entries_open boolean)
RETURNS void
LANGUAGE plpgsql SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  PERFORM comp_require(p_comp, ARRAY['organiser','head_judge'], 'an organiser');
  UPDATE competitions SET title = btrim(p_title), venue = btrim(coalesce(p_venue, '')),
    starts_on = p_starts_on, ends_on = p_ends_on, start_order = p_start_order,
    depth_ap_margin = p_depth_ap_margin, entries_open = p_entries_open
  WHERE id = p_comp;
END;
$$;

-- p_session null creates one. Timing cannot change once the start list is out.
CREATE OR REPLACE FUNCTION public.save_comp_session(
  p_comp uuid, p_session uuid, p_discipline text, p_label text, p_starts_at timestamptz,
  p_ap_deadline timestamptz, p_interval integer, p_lanes integer, p_break_every integer, p_break_minutes integer)
RETURNS uuid
LANGUAGE plpgsql SECURITY DEFINER
SET search_path = public
AS $$
DECLARE v_id uuid := p_session; v_pub timestamptz;
BEGIN
  PERFORM comp_require(p_comp, ARRAY['organiser','head_judge'], 'an organiser');
  IF v_id IS NULL THEN
    INSERT INTO competition_sessions (competition_id, discipline, label, starts_at, ap_deadline,
      ot_interval_seconds, lanes, break_every_minutes, break_minutes)
    VALUES (p_comp, p_discipline, btrim(coalesce(p_label, '')), p_starts_at, p_ap_deadline,
      p_interval, p_lanes, p_break_every, p_break_minutes)
    RETURNING id INTO v_id;
  ELSE
    SELECT publish_at INTO v_pub FROM competition_sessions WHERE id = v_id AND competition_id = p_comp;
    IF NOT FOUND THEN RAISE EXCEPTION 'no such session'; END IF;
    IF v_pub IS NOT NULL THEN RAISE EXCEPTION 'unpublish the start list before changing the session'; END IF;
    UPDATE competition_sessions SET discipline = p_discipline, label = btrim(coalesce(p_label, '')),
      starts_at = p_starts_at, ap_deadline = p_ap_deadline, ot_interval_seconds = p_interval,
      lanes = p_lanes, break_every_minutes = p_break_every, break_minutes = p_break_minutes
    WHERE id = v_id;
  END IF;
  RETURN v_id;
END;
$$;

CREATE OR REPLACE FUNCTION public.delete_comp_session(p_session uuid)
RETURNS void
LANGUAGE plpgsql SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  PERFORM comp_require(comp_of_session(p_session), ARRAY['organiser','head_judge'], 'an organiser');
  IF EXISTS (SELECT 1 FROM competition_results WHERE session_id = p_session) THEN
    RAISE EXCEPTION 'this session already has results';
  END IF;
  DELETE FROM competition_sessions WHERE id = p_session;
END;
$$;

-- People an organiser can add as staff or athletes: name search over members.
CREATE OR REPLACE FUNCTION public.comp_find_people(p_comp uuid, p_query text)
RETURNS TABLE (id uuid, full_name text, is_judge boolean, is_safety boolean)
LANGUAGE plpgsql STABLE SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  PERFORM comp_require(p_comp, ARRAY['organiser','head_judge'], 'an organiser');
  IF length(btrim(coalesce(p_query, ''))) < 2 THEN RETURN; END IF;
  RETURN QUERY
    SELECT p.id, p.full_name,
           EXISTS (SELECT 1 FROM judges j WHERE j.user_id = p.id),
           p.safety_status = 'approved'
    FROM profiles p
    WHERE p.full_name ILIKE '%' || btrim(p_query) || '%'
    ORDER BY p.full_name LIMIT 15;
END;
$$;

-- Staff list with names (profiles are otherwise closed).
CREATE OR REPLACE FUNCTION public.comp_staff_list(p_comp uuid)
RETURNS TABLE (user_id uuid, full_name text, role text)
LANGUAGE plpgsql STABLE SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NOT comp_is_staff(p_comp) THEN RAISE EXCEPTION 'staff only' USING ERRCODE = '42501'; END IF;
  RETURN QUERY SELECT s.user_id, coalesce(p.full_name, 'Member'), s.role
    FROM competition_staff s LEFT JOIN profiles p ON p.id = s.user_id
    WHERE s.competition_id = p_comp ORDER BY s.role, p.full_name;
END;
$$;

CREATE OR REPLACE FUNCTION public.set_comp_staff(p_comp uuid, p_user uuid, p_role text, p_on boolean)
RETURNS void
LANGUAGE plpgsql SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  PERFORM comp_require(p_comp, ARRAY['organiser','head_judge'], 'an organiser');
  IF p_on THEN
    -- The event medic may not also compete, judge or be a safety (3.3.9).
    IF p_role = 'medic' AND EXISTS (SELECT 1 FROM competition_staff WHERE competition_id = p_comp
         AND user_id = p_user AND role IN ('head_judge','judge','assistant_judge','chief_safety','safety')) THEN
      RAISE EXCEPTION 'the event medic cannot also be a judge or safety';
    END IF;
    IF p_role IN ('head_judge','judge','assistant_judge','chief_safety','safety') AND EXISTS (
         SELECT 1 FROM competition_staff WHERE competition_id = p_comp AND user_id = p_user AND role = 'medic') THEN
      RAISE EXCEPTION 'the event medic cannot also be a judge or safety';
    END IF;
    IF p_role = 'medic' AND EXISTS (SELECT 1 FROM competition_entries WHERE competition_id = p_comp
         AND user_id = p_user AND status <> 'withdrawn') THEN
      RAISE EXCEPTION 'an athlete cannot be the event medic';
    END IF;
    INSERT INTO competition_staff (competition_id, user_id, role) VALUES (p_comp, p_user, p_role)
    ON CONFLICT DO NOTHING;
  ELSE
    IF p_role = 'organiser' AND p_user = auth.uid() AND NOT is_admin_or_president() THEN
      RAISE EXCEPTION 'you cannot remove yourself as organiser';
    END IF;
    DELETE FROM competition_staff WHERE competition_id = p_comp AND user_id = p_user AND role = p_role;
  END IF;
END;
$$;

-- -----------------------------------------------------------------------------
-- Entries
-- -----------------------------------------------------------------------------
-- An athlete enters from the competition link. Pending until the organiser
-- has inspected their documents (4.1.3).
CREATE OR REPLACE FUNCTION public.enter_competition(p_slug text, p_name text, p_gender text)
RETURNS uuid
LANGUAGE plpgsql SECURITY DEFINER
SET search_path = public
AS $$
DECLARE c competitions; v_id uuid;
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'sign in first' USING ERRCODE = '42501'; END IF;
  SELECT * INTO c FROM competitions WHERE slug = p_slug;
  IF NOT FOUND THEN RAISE EXCEPTION 'no such competition'; END IF;
  SELECT id INTO v_id FROM competition_entries WHERE competition_id = c.id AND user_id = auth.uid();
  IF v_id IS NOT NULL THEN RETURN v_id; END IF;
  IF NOT c.entries_open THEN RAISE EXCEPTION 'entries are closed'; END IF;
  IF EXISTS (SELECT 1 FROM competition_staff WHERE competition_id = c.id AND user_id = auth.uid() AND role = 'medic') THEN
    RAISE EXCEPTION 'the event medic cannot compete';
  END IF;
  INSERT INTO competition_entries (competition_id, user_id, name, gender)
  VALUES (c.id, auth.uid(), btrim(p_name), p_gender) RETURNING id INTO v_id;
  RETURN v_id;
END;
$$;

-- An organiser adds an athlete, with or without an account.
CREATE OR REPLACE FUNCTION public.add_comp_entry(p_comp uuid, p_name text, p_gender text, p_user uuid)
RETURNS uuid
LANGUAGE plpgsql SECURITY DEFINER
SET search_path = public
AS $$
DECLARE v_id uuid;
BEGIN
  PERFORM comp_require(p_comp, ARRAY['organiser','head_judge'], 'an organiser');
  INSERT INTO competition_entries (competition_id, user_id, name, gender)
  VALUES (p_comp, p_user, btrim(p_name), p_gender) RETURNING id INTO v_id;
  RETURN v_id;
END;
$$;

CREATE OR REPLACE FUNCTION public.update_comp_entry(
  p_entry uuid, p_name text, p_gender text, p_status text, p_check_age boolean, p_check_aida boolean,
  p_medical_until date, p_check_form boolean, p_check_medication boolean, p_note text)
RETURNS void
LANGUAGE plpgsql SECURITY DEFINER
SET search_path = public
AS $$
DECLARE v_comp uuid;
BEGIN
  SELECT competition_id INTO v_comp FROM competition_entries WHERE id = p_entry;
  PERFORM comp_require(v_comp, ARRAY['organiser','head_judge'], 'an organiser');
  IF p_status = 'cleared' AND NOT (p_check_age AND p_check_aida AND p_check_form AND p_check_medication
       AND p_medical_until IS NOT NULL AND p_medical_until >= current_date) THEN
    RAISE EXCEPTION 'tick every check, with a medical certificate still in date, before clearing an athlete';
  END IF;
  UPDATE competition_entries SET name = btrim(p_name), gender = p_gender, status = p_status,
    check_age = p_check_age, check_aida_member = p_check_aida, medical_valid_until = p_medical_until,
    check_comp_form = p_check_form, check_medication = p_check_medication,
    organiser_note = coalesce(p_note, '')
  WHERE id = p_entry;
END;
$$;

-- -----------------------------------------------------------------------------
-- Announced performances
-- -----------------------------------------------------------------------------
-- The athlete until the deadline; an organiser any time before publication
-- (relaying a captain's AP, or a late entry they choose to accept).
-- p_ap null withdraws the AP.
CREATE OR REPLACE FUNCTION public.submit_ap(p_session uuid, p_entry uuid, p_ap numeric, p_pb numeric, p_recent_best numeric)
RETURNS void
LANGUAGE plpgsql SECURITY DEFINER
SET search_path = public
AS $$
DECLARE s competition_sessions; e competition_entries; v_org boolean; v_margin numeric;
BEGIN
  SELECT * INTO s FROM competition_sessions WHERE id = p_session;
  SELECT * INTO e FROM competition_entries WHERE id = p_entry;
  IF s.id IS NULL OR e.id IS NULL OR e.competition_id <> s.competition_id THEN RAISE EXCEPTION 'no such entry'; END IF;
  v_org := comp_has_role(s.competition_id, ARRAY['organiser','head_judge']);
  IF NOT v_org THEN
    IF e.user_id IS DISTINCT FROM auth.uid() THEN RAISE EXCEPTION 'not your entry' USING ERRCODE = '42501'; END IF;
    IF now() >= s.ap_deadline THEN RAISE EXCEPTION 'the AP deadline has passed; ask the organiser'; END IF;
  END IF;
  IF s.publish_at IS NOT NULL THEN RAISE EXCEPTION 'the start list is already published'; END IF;
  IF e.status = 'withdrawn' THEN RAISE EXCEPTION 'this entry is withdrawn'; END IF;

  IF p_ap IS NULL THEN
    DELETE FROM competition_aps WHERE session_id = p_session AND entry_id = p_entry;
    DELETE FROM competition_starts WHERE session_id = p_session AND entry_id = p_entry;
    RETURN;
  END IF;
  IF s.discipline = 'STA' AND p_ap <> floor(p_ap) THEN RAISE EXCEPTION 'a static AP is whole seconds'; END IF;
  IF s.discipline IN ('DYN','DYNB','DNF','CWT','CWTB','CNF','FIM') AND p_ap <> floor(p_ap) THEN
    RAISE EXCEPTION 'an AP is whole metres';
  END IF;
  IF s.discipline IN ('CWT','CWTB','CNF','FIM') THEN
    -- 5.2.1: at most depth_ap_margin past a dive certified from the last 3 months.
    SELECT depth_ap_margin INTO v_margin FROM competitions WHERE id = s.competition_id;
    IF p_recent_best IS NULL AND NOT v_org THEN
      RAISE EXCEPTION 'give your deepest dive in this discipline from the last three months';
    END IF;
    IF p_recent_best IS NOT NULL AND p_ap > p_recent_best + v_margin AND NOT v_org THEN
      RAISE EXCEPTION 'the AP can be at most % m past your recent best (% m)', v_margin, p_recent_best;
    END IF;
  END IF;
  INSERT INTO competition_aps (session_id, entry_id, ap, pb, recent_best, updated_by, updated_at)
  VALUES (p_session, p_entry, p_ap, p_pb, p_recent_best, auth.uid(), now())
  ON CONFLICT (session_id, entry_id) DO UPDATE SET ap = EXCLUDED.ap, pb = EXCLUDED.pb,
    recent_best = EXCLUDED.recent_best, updated_by = EXCLUDED.updated_by, updated_at = now();
END;
$$;

-- -----------------------------------------------------------------------------
-- Start list
-- -----------------------------------------------------------------------------
-- Cleared athletes with an AP, ordered by the competition's rule, filled
-- across the lanes one series at a time, with a break whenever the next
-- series would run past break_every_minutes since the last one (4.2.15).
CREATE OR REPLACE FUNCTION public.generate_start_list(p_session uuid)
RETURNS integer
LANGUAGE plpgsql SECURITY DEFINER
SET search_path = public
AS $$
DECLARE s competition_sessions; v_order text; r record;
        v_i integer := 0; v_t timestamptz; v_run integer := 0;
BEGIN
  SELECT * INTO s FROM competition_sessions WHERE id = p_session;
  PERFORM comp_require(s.competition_id, ARRAY['organiser','head_judge'], 'an organiser');
  IF s.publish_at IS NOT NULL THEN RAISE EXCEPTION 'unpublish the start list first'; END IF;
  SELECT start_order INTO v_order FROM competitions WHERE id = s.competition_id;
  DELETE FROM competition_starts WHERE session_id = p_session;
  v_t := s.starts_at;
  FOR r IN
    SELECT a.entry_id FROM competition_aps a JOIN competition_entries e ON e.id = a.entry_id
    WHERE a.session_id = p_session AND e.status = 'cleared'
    ORDER BY CASE WHEN v_order = 'ap_asc'  THEN a.ap END ASC,
             CASE WHEN v_order = 'ap_desc' THEN a.ap END DESC,
             CASE WHEN v_order = 'draw'    THEN random() END,
             e.name
  LOOP
    IF v_i > 0 AND v_i % s.lanes = 0 THEN          -- next series
      v_t := v_t + make_interval(secs => s.ot_interval_seconds);
      v_run := v_run + s.ot_interval_seconds;
      IF v_run + s.ot_interval_seconds > s.break_every_minutes * 60 THEN
        v_t := v_t + make_interval(mins => s.break_minutes); v_run := 0;
      END IF;
    END IF;
    INSERT INTO competition_starts (session_id, entry_id, lane, ot)
    VALUES (p_session, r.entry_id, (v_i % s.lanes) + 1, v_t);
    v_i := v_i + 1;
  END LOOP;
  RETURN v_i;
END;
$$;

CREATE OR REPLACE FUNCTION public.set_comp_start(p_session uuid, p_entry uuid, p_lane integer, p_ot timestamptz)
RETURNS void
LANGUAGE plpgsql SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  PERFORM comp_require(comp_of_session(p_session), ARRAY['organiser','head_judge'], 'an organiser');
  IF (SELECT publish_at FROM competition_sessions WHERE id = p_session) IS NOT NULL THEN
    RAISE EXCEPTION 'unpublish the start list first';
  END IF;
  UPDATE competition_starts SET lane = p_lane, ot = p_ot WHERE session_id = p_session AND entry_id = p_entry;
  IF NOT FOUND THEN RAISE EXCEPTION 'that athlete is not on the start list'; END IF;
END;
$$;

-- p_at null unpublishes (only while nobody has been judged). A future p_at
-- schedules publication: the public functions show it from that moment.
CREATE OR REPLACE FUNCTION public.publish_start_list(p_session uuid, p_at timestamptz)
RETURNS void
LANGUAGE plpgsql SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  PERFORM comp_require(comp_of_session(p_session), ARRAY['organiser','head_judge'], 'an organiser');
  IF p_at IS NULL THEN
    IF EXISTS (SELECT 1 FROM competition_results WHERE session_id = p_session) THEN
      RAISE EXCEPTION 'judging has started; the start list cannot be withdrawn';
    END IF;
  ELSIF NOT EXISTS (SELECT 1 FROM competition_starts WHERE session_id = p_session) THEN
    RAISE EXCEPTION 'generate the start list first';
  END IF;
  UPDATE competition_sessions SET publish_at = p_at WHERE id = p_session;
END;
$$;
