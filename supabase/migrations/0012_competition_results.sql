-- =============================================================================
-- Competition organiser: judging, results, protests, and the public reads.
-- Built 2026-12-09. See 0010 for the model and 0011 for setup.
--
-- Results go provisional -> posted (protest window opens, 15 min, 11.1) ->
-- final (window over and every protest decided). Points come from the
-- trigger in 0010; nothing here takes points from the caller.
--
-- Idempotent: applied by hand to production.
-- =============================================================================

CREATE OR REPLACE FUNCTION public.judge_result(
  p_session uuid, p_entry uuid, p_offset integer, p_rp numeric, p_dq text,
  p_turn integer, p_pull integer, p_grab integer, p_lanyard boolean, p_tag boolean, p_note text)
RETURNS public.competition_results
LANGUAGE plpgsql SECURITY DEFINER
SET search_path = public
AS $$
DECLARE s competition_sessions; v_row competition_results;
BEGIN
  SELECT * INTO s FROM competition_sessions WHERE id = p_session;
  PERFORM comp_require(s.competition_id, ARRAY['organiser','head_judge','judge','assistant_judge'], 'the jury');
  IF s.results_final_at IS NOT NULL THEN RAISE EXCEPTION 'results for this session are final'; END IF;
  IF s.publish_at IS NULL OR s.publish_at > now() THEN RAISE EXCEPTION 'the start list is not published yet'; END IF;
  IF NOT EXISTS (SELECT 1 FROM competition_starts WHERE session_id = p_session AND entry_id = p_entry) THEN
    RAISE EXCEPTION 'that athlete is not on the start list';
  END IF;
  IF p_dq IS NULL AND p_rp IS NULL THEN RAISE EXCEPTION 'enter the result, or a disqualification'; END IF;
  INSERT INTO competition_results (session_id, entry_id, start_offset_s, rp, dq, turn_n, pull_n, grab_n,
    lanyard, tag_delivered, judge_note, judged_by, judged_at)
  VALUES (p_session, p_entry, coalesce(p_offset, 0), p_rp, p_dq, coalesce(p_turn, 0), coalesce(p_pull, 0),
    coalesce(p_grab, 0), coalesce(p_lanyard, false), coalesce(p_tag, false), coalesce(p_note, ''), auth.uid(), now())
  ON CONFLICT (session_id, entry_id) DO UPDATE SET start_offset_s = EXCLUDED.start_offset_s, rp = EXCLUDED.rp,
    dq = EXCLUDED.dq, turn_n = EXCLUDED.turn_n, pull_n = EXCLUDED.pull_n, grab_n = EXCLUDED.grab_n,
    lanyard = EXCLUDED.lanyard, tag_delivered = EXCLUDED.tag_delivered, judge_note = EXCLUDED.judge_note,
    judged_by = EXCLUDED.judged_by, judged_at = now()
  RETURNING * INTO v_row;
  RETURN v_row;
END;
$$;

CREATE OR REPLACE FUNCTION public.post_comp_results(p_session uuid)
RETURNS void
LANGUAGE plpgsql SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  PERFORM comp_require(comp_of_session(p_session), ARRAY['organiser','head_judge'], 'an organiser or the head judge');
  IF NOT EXISTS (SELECT 1 FROM competition_results WHERE session_id = p_session) THEN
    RAISE EXCEPTION 'nobody has been judged yet';
  END IF;
  UPDATE competition_sessions SET results_posted_at = now()
  WHERE id = p_session AND results_posted_at IS NULL;
END;
$$;

CREATE OR REPLACE FUNCTION public.finalise_comp_results(p_session uuid)
RETURNS void
LANGUAGE plpgsql SECURITY DEFINER
SET search_path = public
AS $$
DECLARE s competition_sessions;
BEGIN
  SELECT * INTO s FROM competition_sessions WHERE id = p_session;
  PERFORM comp_require(s.competition_id, ARRAY['organiser','head_judge'], 'an organiser or the head judge');
  IF s.results_posted_at IS NULL THEN RAISE EXCEPTION 'post the results first'; END IF;
  IF now() < s.results_posted_at + interval '15 minutes' THEN
    RAISE EXCEPTION 'the protest window is open until %',
      to_char((s.results_posted_at + interval '15 minutes') AT TIME ZONE 'Asia/Kolkata', 'HH24:MI IST');
  END IF;
  IF EXISTS (SELECT 1 FROM competition_protests WHERE session_id = p_session AND decision IS NULL) THEN
    RAISE EXCEPTION 'decide every protest first';
  END IF;
  UPDATE competition_sessions SET results_final_at = now() WHERE id = p_session;
END;
$$;

-- The athlete, or a jury member writing it down for them.
CREATE OR REPLACE FUNCTION public.file_comp_protest(p_session uuid, p_entry uuid, p_reason text)
RETURNS uuid
LANGUAGE plpgsql SECURITY DEFINER
SET search_path = public
AS $$
DECLARE s competition_sessions; v_id uuid;
BEGIN
  SELECT * INTO s FROM competition_sessions WHERE id = p_session;
  IF NOT (comp_owns_entry(p_entry)
          OR comp_has_role(s.competition_id, ARRAY['organiser','head_judge','judge','assistant_judge'])) THEN
    RAISE EXCEPTION 'only the athlete or the jury can file this protest' USING ERRCODE = '42501';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM competition_results WHERE session_id = p_session AND entry_id = p_entry) THEN
    RAISE EXCEPTION 'there is no result to protest yet';
  END IF;
  IF s.results_final_at IS NOT NULL
     OR (s.results_posted_at IS NOT NULL AND now() > s.results_posted_at + interval '15 minutes') THEN
    RAISE EXCEPTION 'the protest window has closed (15 minutes after results are posted)';
  END IF;
  INSERT INTO competition_protests (session_id, entry_id, filed_by, reason)
  VALUES (p_session, p_entry, auth.uid(), btrim(p_reason)) RETURNING id INTO v_id;
  RETURN v_id;
END;
$$;

-- The jury decides. If upheld, the judges correct the result with
-- judge_result() before the session is finalised.
CREATE OR REPLACE FUNCTION public.decide_comp_protest(p_protest uuid, p_decision text, p_note text, p_fee_paid boolean)
RETURNS void
LANGUAGE plpgsql SECURITY DEFINER
SET search_path = public
AS $$
DECLARE v_session uuid;
BEGIN
  SELECT session_id INTO v_session FROM competition_protests WHERE id = p_protest;
  PERFORM comp_require(comp_of_session(v_session), ARRAY['head_judge','judge'], 'the jury');
  IF (SELECT results_final_at FROM competition_sessions WHERE id = v_session) IS NOT NULL THEN
    RAISE EXCEPTION 'results for this session are final';
  END IF;
  UPDATE competition_protests SET decision = p_decision, decision_note = coalesce(p_note, ''),
    fee_paid = coalesce(p_fee_paid, false), decided_by = CASE WHEN p_decision IS NULL THEN NULL ELSE auth.uid() END,
    decided_at = CASE WHEN p_decision IS NULL THEN NULL ELSE now() END
  WHERE id = p_protest;
END;
$$;

-- -----------------------------------------------------------------------------
-- Public reads: need the exact slug, show only what is published.
-- -----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.comp_public(p_slug text)
RETURNS jsonb
LANGUAGE sql STABLE SECURITY DEFINER
SET search_path = public
AS $$
  SELECT jsonb_build_object(
    'id', c.id, 'slug', c.slug, 'title', c.title, 'venue', c.venue,
    'starts_on', c.starts_on, 'ends_on', c.ends_on, 'entries_open', c.entries_open,
    'start_order', c.start_order, 'depth_ap_margin', c.depth_ap_margin,
    'server_now', now(),
    'my_roles', coalesce((SELECT jsonb_agg(role) FROM competition_staff
                          WHERE competition_id = c.id AND user_id = auth.uid()), '[]'::jsonb),
    'is_site_admin', is_admin_or_president(),
    'sessions', coalesce((SELECT jsonb_agg(jsonb_build_object(
        'id', s.id, 'discipline', s.discipline, 'label', s.label, 'starts_at', s.starts_at,
        'ap_deadline', s.ap_deadline, 'lanes', s.lanes, 'ot_interval_seconds', s.ot_interval_seconds,
        'break_every_minutes', s.break_every_minutes, 'break_minutes', s.break_minutes,
        'published', s.publish_at IS NOT NULL AND s.publish_at <= now(),
        'publish_at', s.publish_at,
        'results_posted_at', s.results_posted_at, 'results_final_at', s.results_final_at)
        ORDER BY s.starts_at) FROM competition_sessions s WHERE s.competition_id = c.id), '[]'::jsonb))
  FROM competitions c WHERE c.slug = p_slug;
$$;

CREATE OR REPLACE FUNCTION public.comp_start_list(p_slug text)
RETURNS TABLE (session_id uuid, entry_id uuid, lane integer, ot timestamptz, name text, gender text,
               ap numeric, judged boolean)
LANGUAGE sql STABLE SECURITY DEFINER
SET search_path = public
AS $$
  SELECT st.session_id, st.entry_id, st.lane, st.ot, e.name, e.gender, a.ap,
         EXISTS (SELECT 1 FROM competition_results r WHERE r.session_id = st.session_id AND r.entry_id = st.entry_id)
  FROM competitions c
  JOIN competition_sessions s ON s.competition_id = c.id AND s.publish_at <= now()
  JOIN competition_starts st ON st.session_id = s.id
  JOIN competition_entries e ON e.id = st.entry_id
  JOIN competition_aps a ON a.session_id = st.session_id AND a.entry_id = st.entry_id
  WHERE c.slug = p_slug
  ORDER BY s.starts_at, st.ot, st.lane;
$$;

-- Ranked per session and gender: points, then the smallest gap between AP
-- and RP (4.2.16.2), with Olympic placing for what is still tied (4.2.16.1).
CREATE OR REPLACE FUNCTION public.comp_results(p_slug text)
RETURNS TABLE (session_id uuid, entry_id uuid, name text, gender text, ap numeric, rp numeric,
               points numeric, card text, penalties text[], place bigint, final boolean, protest_open boolean)
LANGUAGE sql STABLE SECURITY DEFINER
SET search_path = public
AS $$
  SELECT r.session_id, r.entry_id, e.name, e.gender, a.ap, r.rp, r.points, r.card, r.penalties,
         rank() OVER (PARTITION BY r.session_id, e.gender
                      ORDER BY r.points DESC, abs(a.ap - coalesce(r.rp, 0)) ASC),
         s.results_final_at IS NOT NULL,
         EXISTS (SELECT 1 FROM competition_protests p
                 WHERE p.session_id = r.session_id AND p.entry_id = r.entry_id AND p.decision IS NULL)
  FROM competitions c
  JOIN competition_sessions s ON s.competition_id = c.id AND s.results_posted_at IS NOT NULL
  JOIN competition_results r ON r.session_id = s.id
  JOIN competition_entries e ON e.id = r.entry_id
  JOIN competition_aps a ON a.session_id = r.session_id AND a.entry_id = r.entry_id
  WHERE c.slug = p_slug
  ORDER BY s.starts_at, e.gender, 10;
$$;

-- -----------------------------------------------------------------------------
-- Grants. Supabase grants EXECUTE on new functions to anon by default, so
-- every function is revoked first and then granted to whom it is meant for.
-- -----------------------------------------------------------------------------
DO $$
DECLARE f text;
BEGIN
  FOREACH f IN ARRAY ARRAY[
    'comp_require(uuid, text[], text)',
    'create_competition(text, text, date, date)',
    'update_competition(uuid, text, text, date, date, text, numeric, boolean)',
    'save_comp_session(uuid, uuid, text, text, timestamptz, timestamptz, integer, integer, integer, integer)',
    'delete_comp_session(uuid)',
    'comp_find_people(uuid, text)',
    'comp_staff_list(uuid)',
    'set_comp_staff(uuid, uuid, text, boolean)',
    'enter_competition(text, text, text)',
    'add_comp_entry(uuid, text, text, uuid)',
    'update_comp_entry(uuid, text, text, text, boolean, boolean, date, boolean, boolean, text)',
    'submit_ap(uuid, uuid, numeric, numeric, numeric)',
    'generate_start_list(uuid)',
    'set_comp_start(uuid, uuid, integer, timestamptz)',
    'publish_start_list(uuid, timestamptz)',
    'judge_result(uuid, uuid, integer, numeric, text, integer, integer, integer, boolean, boolean, text)',
    'post_comp_results(uuid)',
    'finalise_comp_results(uuid)',
    'file_comp_protest(uuid, uuid, text)',
    'decide_comp_protest(uuid, text, text, boolean)']
  LOOP
    EXECUTE format('REVOKE EXECUTE ON FUNCTION public.%s FROM PUBLIC, anon', f);
    EXECUTE format('GRANT EXECUTE ON FUNCTION public.%s TO authenticated', f);
  END LOOP;
  FOREACH f IN ARRAY ARRAY['comp_public(text)', 'comp_start_list(text)', 'comp_results(text)'] LOOP
    EXECUTE format('REVOKE EXECUTE ON FUNCTION public.%s FROM PUBLIC', f);
    EXECUTE format('GRANT EXECUTE ON FUNCTION public.%s TO anon, authenticated', f);
  END LOOP;
END;
$$;
