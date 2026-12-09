-- =============================================================================
-- Competition organiser: tables, access rules and scoring. Built 2026-12-09.
--
-- Runs an AIDA pool or depth competition end to end: sessions, staff, athlete
-- entries, sealed announced performances (APs), the start list with official
-- tops (OTs), judging, results and protests. Rule numbers cite the AIDA
-- Competition Rules and Regulations v17.1.
--
-- Not linked from anywhere on the site. Each competition is reached by its
-- slug, which ends in random characters, so it cannot be guessed or listed:
--   * Nobody anonymous can read these tables. The public pages (start list,
--     results, countdown board) go through comp_public(), comp_start_list()
--     and comp_results() in 0011, which need the exact slug and return only
--     what has been published.
--   * Signed-in users read only competitions they staff or have entered.
--   * Every write goes through a SECURITY DEFINER function in 0011 that checks
--     the caller's role in that competition. Tables grant SELECT only.
--
-- Staff roles are per competition, not site roles: being a judge here does
-- not change anyone's profiles.role. Site admins and the president can act
-- as organiser of any competition.
--
-- APs are secret until the start list is published (4.3.8): before that only
-- the athlete, the organisers, the jury, the chief of safety and the medic
-- can read them.
--
-- Idempotent: applied by hand to production.
-- =============================================================================

CREATE TABLE IF NOT EXISTS public.competitions (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug            text NOT NULL UNIQUE CHECK (slug ~ '^[a-z0-9-]{8,80}$'),
  title           text NOT NULL CHECK (length(btrim(title)) BETWEEN 3 AND 120),
  venue           text NOT NULL DEFAULT '' CHECK (length(venue) <= 200),
  starts_on       date NOT NULL,
  ends_on         date NOT NULL,
  -- How the start list is ordered (4.3.10: by announced performance or draw).
  start_order     text NOT NULL DEFAULT 'ap_asc' CHECK (start_order IN ('ap_asc', 'ap_desc', 'draw')),
  -- Depth APs: at most this many metres past a dive certified in the last
  -- three months (5.2.1; AIDA's ceiling is 5).
  depth_ap_margin numeric NOT NULL DEFAULT 5 CHECK (depth_ap_margin BETWEEN 0 AND 5),
  entries_open    boolean NOT NULL DEFAULT true,
  created_by      uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at      timestamptz NOT NULL DEFAULT now(),
  CHECK (ends_on >= starts_on)
);

CREATE TABLE IF NOT EXISTS public.competition_sessions (
  id                  uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  competition_id      uuid NOT NULL REFERENCES public.competitions(id) ON DELETE CASCADE,
  discipline          text NOT NULL CHECK (discipline IN ('STA','DYN','DYNB','DNF','CWT','CWTB','CNF','FIM')),
  label               text NOT NULL DEFAULT '' CHECK (length(label) <= 80),
  starts_at           timestamptz NOT NULL,
  ap_deadline         timestamptz NOT NULL,
  -- Seconds between one series of OTs and the next (4.2.10).
  ot_interval_seconds integer NOT NULL DEFAULT 300 CHECK (ot_interval_seconds BETWEEN 60 AND 3600),
  -- Pool lanes, or depth competition lines, used side by side.
  lanes               integer NOT NULL DEFAULT 1 CHECK (lanes BETWEEN 1 AND 20),
  -- A break at least every two hours (4.2.15).
  break_every_minutes integer NOT NULL DEFAULT 120 CHECK (break_every_minutes BETWEEN 30 AND 120),
  break_minutes       integer NOT NULL DEFAULT 15 CHECK (break_minutes BETWEEN 0 AND 120),
  -- The start list (and every AP in it) is public from this moment on.
  publish_at          timestamptz,
  results_posted_at   timestamptz,
  results_final_at    timestamptz,
  created_at          timestamptz NOT NULL DEFAULT now(),
  CHECK (ap_deadline <= starts_at)
);
CREATE INDEX IF NOT EXISTS competition_sessions_comp ON public.competition_sessions (competition_id, starts_at);

CREATE TABLE IF NOT EXISTS public.competition_staff (
  competition_id uuid NOT NULL REFERENCES public.competitions(id) ON DELETE CASCADE,
  user_id        uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role           text NOT NULL CHECK (role IN ('organiser','head_judge','judge','assistant_judge',
                                               'chief_safety','safety','medic','announcer')),
  PRIMARY KEY (competition_id, user_id, role)
);
CREATE INDEX IF NOT EXISTS competition_staff_user ON public.competition_staff (user_id);

-- An athlete in a competition. user_id is null for an athlete the organiser
-- entered by hand (no account), whose APs the organiser then relays.
CREATE TABLE IF NOT EXISTS public.competition_entries (
  id                  uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  competition_id      uuid NOT NULL REFERENCES public.competitions(id) ON DELETE CASCADE,
  user_id             uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  name                text NOT NULL CHECK (length(btrim(name)) BETWEEN 2 AND 100),
  gender              text CHECK (gender IN ('F', 'M')),
  status              text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'cleared', 'withdrawn')),
  -- Inspected by the organiser at registration (4.1.3). Ticks only: no
  -- medical documents are stored.
  check_age           boolean NOT NULL DEFAULT false,
  check_aida_member   boolean NOT NULL DEFAULT false,
  medical_valid_until date,
  check_comp_form     boolean NOT NULL DEFAULT false,
  check_medication    boolean NOT NULL DEFAULT false,
  organiser_note      text NOT NULL DEFAULT '' CHECK (length(organiser_note) <= 500),
  created_at          timestamptz NOT NULL DEFAULT now(),
  UNIQUE (competition_id, user_id)
);

-- Units: seconds for STA, metres for everything else.
CREATE TABLE IF NOT EXISTS public.competition_aps (
  session_id  uuid NOT NULL REFERENCES public.competition_sessions(id) ON DELETE CASCADE,
  entry_id    uuid NOT NULL REFERENCES public.competition_entries(id) ON DELETE CASCADE,
  ap          numeric NOT NULL CHECK (ap > 0 AND ap < 10000),
  pb          numeric CHECK (pb > 0 AND pb < 10000),
  -- Depth only: the deepest dive the athlete certifies from the last three
  -- months, which caps the AP (5.2.1).
  recent_best numeric CHECK (recent_best > 0 AND recent_best < 400),
  updated_by  uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  updated_at  timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (session_id, entry_id)
);

CREATE TABLE IF NOT EXISTS public.competition_starts (
  session_id uuid NOT NULL REFERENCES public.competition_sessions(id) ON DELETE CASCADE,
  entry_id   uuid NOT NULL REFERENCES public.competition_entries(id) ON DELETE CASCADE,
  lane       integer NOT NULL CHECK (lane BETWEEN 1 AND 20),
  ot         timestamptz NOT NULL,
  PRIMARY KEY (session_id, entry_id)
);

CREATE TABLE IF NOT EXISTS public.competition_results (
  session_id     uuid NOT NULL REFERENCES public.competition_sessions(id) ON DELETE CASCADE,
  entry_id       uuid NOT NULL REFERENCES public.competition_entries(id) ON DELETE CASCADE,
  -- Seconds from OT to the airway going under; negative is an early start.
  start_offset_s integer NOT NULL DEFAULT 0 CHECK (start_offset_s BETWEEN -600 AND 600),
  rp             numeric CHECK (rp >= 0 AND rp < 10000),
  dq             text CHECK (dq IN ('DQSP','DQAIRWAYS','DQ LATE START','DQ BLACKOUT','DQOTHER','DNS')),
  turn_n         integer NOT NULL DEFAULT 0 CHECK (turn_n BETWEEN 0 AND 50),
  pull_n         integer NOT NULL DEFAULT 0 CHECK (pull_n BETWEEN 0 AND 50),
  grab_n         integer NOT NULL DEFAULT 0 CHECK (grab_n BETWEEN 0 AND 50),
  lanyard        boolean NOT NULL DEFAULT false,
  tag_delivered  boolean NOT NULL DEFAULT false,
  judge_note     text NOT NULL DEFAULT '' CHECK (length(judge_note) <= 500),
  -- Set by the trigger below from comp_score(); never by a client.
  points         numeric NOT NULL DEFAULT 0,
  card           text NOT NULL DEFAULT 'white' CHECK (card IN ('white', 'yellow', 'red')),
  penalties      text[] NOT NULL DEFAULT '{}',
  judged_by      uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  judged_at      timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (session_id, entry_id)
);

CREATE TABLE IF NOT EXISTS public.competition_protests (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id    uuid NOT NULL REFERENCES public.competition_sessions(id) ON DELETE CASCADE,
  entry_id      uuid NOT NULL REFERENCES public.competition_entries(id) ON DELETE CASCADE,
  filed_by      uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  reason        text NOT NULL CHECK (length(btrim(reason)) BETWEEN 5 AND 1000),
  filed_at      timestamptz NOT NULL DEFAULT now(),
  -- The fee (11.6) is paid in person; the jury records that it was.
  fee_paid      boolean NOT NULL DEFAULT false,
  decision      text CHECK (decision IN ('upheld', 'rejected')),
  decision_note text NOT NULL DEFAULT '' CHECK (length(decision_note) <= 1000),
  decided_by    uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  decided_at    timestamptz
);

-- -----------------------------------------------------------------------------
-- Role helpers
-- -----------------------------------------------------------------------------

-- True if the caller holds any of p_roles in the competition, or is a site
-- admin / president (who may act as organiser anywhere).
CREATE OR REPLACE FUNCTION public.comp_has_role(p_comp uuid, p_roles text[])
RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER
SET search_path = public
AS $$
  SELECT is_admin_or_president() OR EXISTS (
    SELECT 1 FROM competition_staff
    WHERE competition_id = p_comp AND user_id = auth.uid() AND role = ANY (p_roles));
$$;

CREATE OR REPLACE FUNCTION public.comp_is_staff(p_comp uuid)
RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER
SET search_path = public
AS $$
  SELECT comp_has_role(p_comp, ARRAY['organiser','head_judge','judge','assistant_judge',
                                     'chief_safety','safety','medic','announcer']);
$$;

CREATE OR REPLACE FUNCTION public.comp_of_session(p_session uuid)
RETURNS uuid
LANGUAGE sql STABLE SECURITY DEFINER
SET search_path = public
AS $$ SELECT competition_id FROM competition_sessions WHERE id = p_session; $$;

CREATE OR REPLACE FUNCTION public.comp_owns_entry(p_entry uuid)
RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER
SET search_path = public
AS $$ SELECT EXISTS (SELECT 1 FROM competition_entries WHERE id = p_entry AND user_id = auth.uid()); $$;

-- -----------------------------------------------------------------------------
-- Scoring (4.1.22 points, Chapter 10 penalties). The only place points are
-- worked out; lib/competition.ts only formats what this returns.
-- -----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.comp_score(
  p_discipline text, p_ap numeric, p_rp numeric, p_offset integer, p_dq text,
  p_turn integer, p_pull integer, p_grab integer, p_lanyard boolean, p_tag boolean,
  OUT points numeric, OUT card text, OUT penalties text[])
LANGUAGE plpgsql IMMUTABLE
AS $$
DECLARE
  v_kind text := CASE WHEN p_discipline = 'STA' THEN 'static'
                      WHEN p_discipline IN ('DYN','DYNB','DNF') THEN 'dynamic'
                      ELSE 'depth' END;
  v_r numeric; v_base numeric; v_pen numeric := 0;
BEGIN
  penalties := '{}';
  -- 4.1.12.3: more than 30 s after OT is a disqualification.
  IF p_dq IS NULL AND p_offset > 30 THEN p_dq := 'DQ LATE START'; END IF;
  IF p_dq IS NOT NULL OR p_rp IS NULL THEN
    points := 0; card := 'red'; penalties := ARRAY[coalesce(p_dq, 'DQOTHER')]; RETURN;
  END IF;

  IF p_offset < 0 THEN                                  -- 10.3
    v_pen := v_pen + ceil(-p_offset / 5.0); penalties := penalties || 'EARLY START'::text;
  ELSIF v_kind <> 'depth' AND p_offset > 10 THEN        -- 10.4, pool only
    v_pen := v_pen + ceil((p_offset - 10) / 5.0); penalties := penalties || 'LATE START'::text;
  END IF;

  IF v_kind = 'static' THEN                             -- 0.2 per second
    v_r := floor(p_rp); v_base := v_r * 0.2;
    IF v_r < p_ap THEN v_pen := v_pen + (p_ap - v_r) * 0.2; penalties := penalties || 'UNDER AP'::text; END IF;
  ELSIF v_kind = 'dynamic' THEN                         -- 0.5 per metre
    v_r := floor(p_rp); v_base := v_r * 0.5;
    IF v_r < p_ap THEN v_pen := v_pen + (p_ap - v_r) * 0.5; penalties := penalties || 'UNDER AP'::text; END IF;
    IF p_turn > 0 THEN v_pen := v_pen + 5 * p_turn; penalties := penalties || 'TURN'::text; END IF;   -- 10.6
    IF p_pull > 0 THEN v_pen := v_pen + 5 * p_pull; penalties := penalties || 'PULL'::text; END IF;   -- 10.7
  ELSE                                                  -- 1 per metre, never past the AP
    v_r := CASE WHEN p_tag THEN p_ap ELSE least(floor(p_rp), p_ap) END; v_base := v_r;
    IF v_r < p_ap THEN v_pen := v_pen + (p_ap - v_r); penalties := penalties || 'UNDER AP'::text; END IF; -- 10.5.3
    IF NOT p_tag THEN v_pen := v_pen + 1; penalties := penalties || 'TAG'::text; END IF;               -- 10.9
    IF p_lanyard THEN v_pen := v_pen + 10; penalties := penalties || 'LANYARD'::text; END IF;          -- 10.8
    IF p_grab > 0 AND p_discipline <> 'FIM' THEN                                                        -- 10.10
      v_pen := v_pen + 5 * p_grab; penalties := penalties || 'GRAB'::text;
    END IF;
  END IF;

  points := greatest(v_base - v_pen, 0);                -- 10.1: never negative
  card := CASE WHEN v_pen > 0 THEN 'yellow' ELSE 'white' END;
END;
$$;

CREATE OR REPLACE FUNCTION public.competition_results_score()
RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER
SET search_path = public
AS $$
DECLARE v_disc text; v_ap numeric; s record;
BEGIN
  SELECT discipline INTO v_disc FROM competition_sessions WHERE id = NEW.session_id;
  SELECT ap INTO v_ap FROM competition_aps WHERE session_id = NEW.session_id AND entry_id = NEW.entry_id;
  IF v_ap IS NULL THEN RAISE EXCEPTION 'this athlete has no announced performance in this session'; END IF;
  s := comp_score(v_disc, v_ap, NEW.rp, NEW.start_offset_s, NEW.dq,
                  NEW.turn_n, NEW.pull_n, NEW.grab_n, NEW.lanyard, NEW.tag_delivered);
  NEW.points := s.points; NEW.card := s.card; NEW.penalties := s.penalties;
  RETURN NEW;
END;
$$;
DROP TRIGGER IF EXISTS competition_results_score ON public.competition_results;
CREATE TRIGGER competition_results_score BEFORE INSERT OR UPDATE ON public.competition_results
  FOR EACH ROW EXECUTE FUNCTION competition_results_score();

-- -----------------------------------------------------------------------------
-- Row-level security: SELECT only. Writes go through 0011's functions.
-- -----------------------------------------------------------------------------
ALTER TABLE public.competitions         ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.competition_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.competition_staff    ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.competition_entries  ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.competition_aps      ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.competition_starts   ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.competition_results  ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.competition_protests ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "competitions: staff or entrant" ON public.competitions;
CREATE POLICY "competitions: staff or entrant" ON public.competitions FOR SELECT TO authenticated
  USING (comp_is_staff(id) OR EXISTS (
    SELECT 1 FROM competition_entries e WHERE e.competition_id = competitions.id AND e.user_id = auth.uid()));

DROP POLICY IF EXISTS "sessions: staff or entrant" ON public.competition_sessions;
CREATE POLICY "sessions: staff or entrant" ON public.competition_sessions FOR SELECT TO authenticated
  USING (comp_is_staff(competition_id) OR EXISTS (
    SELECT 1 FROM competition_entries e WHERE e.competition_id = competition_sessions.competition_id AND e.user_id = auth.uid()));

DROP POLICY IF EXISTS "staff: staff" ON public.competition_staff;
CREATE POLICY "staff: staff" ON public.competition_staff FOR SELECT TO authenticated
  USING (comp_is_staff(competition_id));

DROP POLICY IF EXISTS "entries: staff or own" ON public.competition_entries;
CREATE POLICY "entries: staff or own" ON public.competition_entries FOR SELECT TO authenticated
  USING (user_id = auth.uid() OR comp_is_staff(competition_id));

-- Sealed until publication (4.3.8): the athlete, organisers, jury, chief of
-- safety and medic before; every staff member after.
DROP POLICY IF EXISTS "aps: sealed until published" ON public.competition_aps;
CREATE POLICY "aps: sealed until published" ON public.competition_aps FOR SELECT TO authenticated
  USING (comp_owns_entry(entry_id)
    OR comp_has_role(comp_of_session(session_id),
         ARRAY['organiser','head_judge','judge','assistant_judge','chief_safety','medic'])
    OR (comp_is_staff(comp_of_session(session_id)) AND EXISTS (
         SELECT 1 FROM competition_sessions s WHERE s.id = session_id AND s.publish_at <= now())));

DROP POLICY IF EXISTS "starts: staff or own" ON public.competition_starts;
CREATE POLICY "starts: staff or own" ON public.competition_starts FOR SELECT TO authenticated
  USING (comp_owns_entry(entry_id) OR comp_is_staff(comp_of_session(session_id)));

DROP POLICY IF EXISTS "results: staff or own" ON public.competition_results;
CREATE POLICY "results: staff or own" ON public.competition_results FOR SELECT TO authenticated
  USING (comp_owns_entry(entry_id) OR comp_is_staff(comp_of_session(session_id)));

DROP POLICY IF EXISTS "protests: jury or own" ON public.competition_protests;
CREATE POLICY "protests: jury or own" ON public.competition_protests FOR SELECT TO authenticated
  USING (comp_owns_entry(entry_id)
    OR comp_has_role(comp_of_session(session_id), ARRAY['organiser','head_judge','judge']));

REVOKE ALL ON public.competitions, public.competition_sessions, public.competition_staff,
  public.competition_entries, public.competition_aps, public.competition_starts,
  public.competition_results, public.competition_protests FROM PUBLIC, anon, authenticated;
GRANT SELECT ON public.competitions, public.competition_sessions, public.competition_staff,
  public.competition_entries, public.competition_aps, public.competition_starts,
  public.competition_results, public.competition_protests TO authenticated;
GRANT ALL ON public.competitions, public.competition_sessions, public.competition_staff,
  public.competition_entries, public.competition_aps, public.competition_starts,
  public.competition_results, public.competition_protests TO service_role;

REVOKE EXECUTE ON FUNCTION public.comp_has_role(uuid, text[]), public.comp_is_staff(uuid),
  public.comp_of_session(uuid), public.comp_owns_entry(uuid),
  public.comp_score(text, numeric, numeric, integer, text, integer, integer, integer, boolean, boolean),
  public.competition_results_score() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.comp_has_role(uuid, text[]), public.comp_is_staff(uuid),
  public.comp_of_session(uuid), public.comp_owns_entry(uuid) TO authenticated;
