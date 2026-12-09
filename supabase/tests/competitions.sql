-- =============================================================================
-- Competition organiser (0010-0012): access and scoring checks.
--
-- Runs against a throwaway Postgres holding every migration, with Supabase's
-- auth pieces stubbed: roles anon / authenticated / service_role, an
-- auth.users(id, email, raw_user_meta_data) table, auth.uid() reading
-- request.jwt.claim.sub, and storage.buckets / storage.objects /
-- storage.foldername(). Any failure raises and stops the script.
-- Never run it against production: it creates users.
-- =============================================================================

CREATE OR REPLACE FUNCTION pg_temp.act_as(p_uid uuid) RETURNS void LANGUAGE plpgsql AS $$
BEGIN
  PERFORM set_config('request.jwt.claim.sub', coalesce(p_uid::text, ''), false);
  IF p_uid IS NULL THEN EXECUTE 'SET ROLE anon'; ELSE EXECUTE 'SET ROLE authenticated'; END IF;
END $$;

CREATE OR REPLACE FUNCTION pg_temp.must_fail(p_sql text, p_like text) RETURNS void LANGUAGE plpgsql AS $$
BEGIN
  BEGIN EXECUTE p_sql;
  EXCEPTION WHEN OTHERS THEN
    IF SQLERRM NOT ILIKE '%' || p_like || '%' THEN
      RAISE EXCEPTION 'expected "%" from [%], got "%"', p_like, p_sql, SQLERRM;
    END IF;
    RETURN;
  END;
  RAISE EXCEPTION 'expected failure "%" from [%]', p_like, p_sql;
END $$;

CREATE OR REPLACE FUNCTION pg_temp.eq(p_got anycompatible, p_want anycompatible, p_what text) RETURNS void LANGUAGE plpgsql AS $$
BEGIN
  IF p_got IS DISTINCT FROM p_want THEN RAISE EXCEPTION '%: got %, want %', p_what, p_got, p_want; END IF;
END $$;

-- ---------------------------------------------------------------- scoring
-- The worked examples in Chapter 10 and 4.2.16.2.
SELECT pg_temp.eq((comp_score('STA', 335, 304, 0, NULL, 0,0,0,false,false)).points, 54.6, 'STA 10.5.1');
SELECT pg_temp.eq((comp_score('DYN', 100, 89, 0, NULL, 0,0,0,false,false)).points, 39.0, 'DYN 10.5.2');
SELECT pg_temp.eq((comp_score('CWT', 50, 46.5, 0, NULL, 0,0,0,false,false)).points, 41, 'CWT 10.5.3');
SELECT pg_temp.eq((comp_score('CWT', 105, 103, 0, NULL, 0,0,0,false,false)).points, 100, 'CWT 4.2.16.2');
SELECT pg_temp.eq((comp_score('CWT', 100, 100, 0, NULL, 0,0,0,false,true)).card, 'white', 'clean depth');
SELECT pg_temp.eq((comp_score('CWT', 60, 70, 0, NULL, 0,0,0,false,true)).points, 60, 'depth capped at AP');
SELECT pg_temp.eq((comp_score('DYN', 100, 120.7, 0, NULL, 0,0,0,false,false)).points, 60.0, 'DYN past AP, floored');
SELECT pg_temp.eq((comp_score('DYN', 100, 100, 17, NULL, 1,0,0,false,false)).points, 43.0, 'late 7s (2) + turn (5)');
SELECT pg_temp.eq((comp_score('STA', 300, 300, -3, NULL, 0,0,0,false,false)).points, 59.0, 'early 3s = 1');
SELECT pg_temp.eq((comp_score('STA', 300, 300, 31, NULL, 0,0,0,false,false)).card, 'red', 'over 30 s late');
SELECT pg_temp.eq((comp_score('CWT', 30, 30, 25, NULL, 0,0,0,false,true)).card, 'white', 'depth: no late penalty');
SELECT pg_temp.eq((comp_score('DNF', 50, 10, 0, NULL, 3,0,0,false,false)).points, 0.0, 'never negative');
SELECT pg_temp.eq((comp_score('FIM', 40, 40, 0, NULL, 0,0,2,true,true)).points, 30, 'FIM: lanyard, no grab penalty');

-- ---------------------------------------------------------------- people
INSERT INTO auth.users (id, email, raw_user_meta_data) VALUES
  ('00000000-0000-0000-0000-0000000000a1', 'admin@t', '{"full_name":"Ada Admin"}'),
  ('00000000-0000-0000-0000-0000000000b1', 'org@t',   '{"full_name":"Olu Organiser"}'),
  ('00000000-0000-0000-0000-0000000000c1', 'judge@t', '{"full_name":"Jo Judge"}'),
  ('00000000-0000-0000-0000-0000000000d1', 'safe@t',  '{"full_name":"Sam Safety"}'),
  ('00000000-0000-0000-0000-0000000000e1', 'x@t',     '{"full_name":"Xia Athlete"}'),
  ('00000000-0000-0000-0000-0000000000e2', 'y@t',     '{"full_name":"Yan Athlete"}'),
  ('00000000-0000-0000-0000-0000000000f1', 'z@t',     '{"full_name":"Zed Outsider"}');
SET session_replication_role = replica;
UPDATE profiles SET role = 'admin' WHERE id = '00000000-0000-0000-0000-0000000000a1';
SET session_replication_role = origin;

CREATE TEMP TABLE ids (k text PRIMARY KEY, v text);
GRANT ALL ON ids TO anon, authenticated;

-- ---------------------------------------------------------------- setup
SELECT pg_temp.act_as('00000000-0000-0000-0000-0000000000f1');
SELECT pg_temp.must_fail($$SELECT create_competition('Sneaky Cup', '', '2027-01-10', '2027-01-10')$$, 'only an admin');

SELECT pg_temp.act_as('00000000-0000-0000-0000-0000000000a1');
INSERT INTO ids SELECT 'slug', create_competition('Test Cup 2027', 'Pool', '2027-01-10', '2027-01-11');
INSERT INTO ids SELECT 'comp', id::text FROM competitions;
SELECT pg_temp.eq((SELECT v FROM ids WHERE k='slug') ~ '^test-cup-2027-[0-9a-f]{10}$', true, 'slug has random tail');
SELECT set_comp_staff((SELECT v::uuid FROM ids WHERE k='comp'), '00000000-0000-0000-0000-0000000000b1', 'organiser', true);
SELECT set_comp_staff((SELECT v::uuid FROM ids WHERE k='comp'), '00000000-0000-0000-0000-0000000000c1', 'judge', true);
SELECT set_comp_staff((SELECT v::uuid FROM ids WHERE k='comp'), '00000000-0000-0000-0000-0000000000d1', 'safety', true);
SELECT pg_temp.must_fail($$SELECT set_comp_staff((SELECT v::uuid FROM ids WHERE k='comp'), '00000000-0000-0000-0000-0000000000d1', 'medic', true)$$, 'medic');

-- The organiser (a plain member on the site) runs it from here.
SELECT pg_temp.act_as('00000000-0000-0000-0000-0000000000b1');
-- AP deadline already passed is set later; open for now.
INSERT INTO ids SELECT 'sta', save_comp_session((SELECT v::uuid FROM ids WHERE k='comp'), NULL, 'STA', 'Static',
  now() + interval '2 days', now() + interval '1 day', 420, 2, 120, 15)::text;
INSERT INTO ids SELECT 'cwt', save_comp_session((SELECT v::uuid FROM ids WHERE k='comp'), NULL, 'CWT', 'Depth',
  now() + interval '3 days', now() + interval '2 days', 600, 1, 120, 15)::text;

-- ---------------------------------------------------------------- entries + APs
SELECT pg_temp.act_as('00000000-0000-0000-0000-0000000000e1');
INSERT INTO ids SELECT 'ex', enter_competition((SELECT v FROM ids WHERE k='slug'), 'Xia Athlete', 'F')::text;
SELECT submit_ap((SELECT v::uuid FROM ids WHERE k='sta'), (SELECT v::uuid FROM ids WHERE k='ex'), 300, 320, NULL);
SELECT pg_temp.must_fail($$SELECT submit_ap((SELECT v::uuid FROM ids WHERE k='cwt'), (SELECT v::uuid FROM ids WHERE k='ex'), 40, NULL, NULL)$$, 'last three months');
SELECT pg_temp.must_fail($$SELECT submit_ap((SELECT v::uuid FROM ids WHERE k='cwt'), (SELECT v::uuid FROM ids WHERE k='ex'), 40, NULL, 30)$$, 'at most 5');
SELECT submit_ap((SELECT v::uuid FROM ids WHERE k='cwt'), (SELECT v::uuid FROM ids WHERE k='ex'), 35, 38, 30);

SELECT pg_temp.act_as('00000000-0000-0000-0000-0000000000e2');
INSERT INTO ids SELECT 'ey', enter_competition((SELECT v FROM ids WHERE k='slug'), 'Yan Athlete', 'F')::text;
SELECT submit_ap((SELECT v::uuid FROM ids WHERE k='sta'), (SELECT v::uuid FROM ids WHERE k='ey'), 240, NULL, NULL);
-- Sealed: Yan sees only her own AP, and cannot write Xia's.
SELECT pg_temp.eq((SELECT count(*) FROM competition_aps), 1::bigint, 'athlete sees only own AP');
SELECT pg_temp.must_fail($$SELECT submit_ap((SELECT v::uuid FROM ids WHERE k='sta'), (SELECT v::uuid FROM ids WHERE k='ex'), 10, NULL, NULL)$$, 'not your entry');
SELECT pg_temp.must_fail($$INSERT INTO competition_aps (session_id, entry_id, ap) VALUES ((SELECT v::uuid FROM ids WHERE k='sta'), (SELECT v::uuid FROM ids WHERE k='ex'), 1)$$, 'permission denied');

-- A safety cannot read APs before publication; the judge can.
SELECT pg_temp.act_as('00000000-0000-0000-0000-0000000000d1');
SELECT pg_temp.eq((SELECT count(*) FROM competition_aps), 0::bigint, 'safety: APs sealed');
SELECT pg_temp.act_as('00000000-0000-0000-0000-0000000000c1');
SELECT pg_temp.eq((SELECT count(*) FROM competition_aps), 3::bigint, 'judge reads APs');

-- An outsider and anon see nothing in the tables.
SELECT pg_temp.act_as('00000000-0000-0000-0000-0000000000f1');
SELECT pg_temp.eq((SELECT count(*) FROM competitions), 0::bigint, 'outsider lists no competitions');
SELECT pg_temp.eq((SELECT count(*) FROM competition_entries), 0::bigint, 'outsider sees no entries');
SELECT pg_temp.act_as(NULL);
SELECT pg_temp.must_fail('SELECT count(*) FROM competitions', 'permission denied');
SELECT pg_temp.must_fail('SELECT count(*) FROM competition_aps', 'permission denied');
SELECT pg_temp.must_fail($$SELECT submit_ap(gen_random_uuid(), gen_random_uuid(), 1, NULL, NULL)$$, 'permission denied');
SELECT pg_temp.eq(comp_public('no-such-slug') IS NULL, true, 'unknown slug');
SELECT pg_temp.eq((SELECT count(*) FROM comp_start_list((SELECT v FROM ids WHERE k='slug'))), 0::bigint, 'nothing published yet');

-- ---------------------------------------------------------------- clearing + start list
SELECT pg_temp.act_as('00000000-0000-0000-0000-0000000000b1');
SELECT pg_temp.must_fail($$SELECT update_comp_entry((SELECT v::uuid FROM ids WHERE k='ex'), 'Xia Athlete', 'F', 'cleared', true, true, NULL, true, true, '')$$, 'tick every check');
SELECT update_comp_entry((SELECT v::uuid FROM ids WHERE k='ex'), 'Xia Athlete', 'F', 'cleared', true, true, current_date + 100, true, true, '');
SELECT update_comp_entry((SELECT v::uuid FROM ids WHERE k='ey'), 'Yan Athlete', 'F', 'cleared', true, true, current_date + 100, true, true, '');
-- A third athlete with no account, entered and announced by the organiser.
INSERT INTO ids SELECT 'ew', add_comp_entry((SELECT v::uuid FROM ids WHERE k='comp'), 'Wen Walkin', 'M', NULL)::text;
SELECT update_comp_entry((SELECT v::uuid FROM ids WHERE k='ew'), 'Wen Walkin', 'M', 'cleared', true, true, current_date + 100, true, true, '');
SELECT submit_ap((SELECT v::uuid FROM ids WHERE k='sta'), (SELECT v::uuid FROM ids WHERE k='ew'), 360, NULL, NULL);

SELECT pg_temp.eq(generate_start_list((SELECT v::uuid FROM ids WHERE k='sta')), 3, 'three on the STA list');
-- ap_asc over 2 lanes: Yan 240 + Xia 300 in series 1, Wen 360 at +420 s.
SELECT pg_temp.eq((SELECT lane FROM competition_starts WHERE entry_id = (SELECT v::uuid FROM ids WHERE k='ey')), 1, 'lowest AP lane 1');
SELECT pg_temp.eq((SELECT ot - (SELECT starts_at FROM competition_sessions WHERE id = (SELECT v::uuid FROM ids WHERE k='sta'))
                   FROM competition_starts WHERE entry_id = (SELECT v::uuid FROM ids WHERE k='ew')), interval '420 seconds', 'series 2 OT');
SELECT publish_start_list((SELECT v::uuid FROM ids WHERE k='sta'), now());
SELECT pg_temp.must_fail($$SELECT submit_ap((SELECT v::uuid FROM ids WHERE k='sta'), (SELECT v::uuid FROM ids WHERE k='ew'), 1, NULL, NULL)$$, 'already published');

-- Now public, with the APs. The CWT session stays sealed.
SELECT pg_temp.act_as(NULL);
SELECT pg_temp.eq((SELECT count(*) FROM comp_start_list((SELECT v FROM ids WHERE k='slug'))), 3::bigint, 'anon sees published list');
SELECT pg_temp.eq((SELECT max(ap) FROM comp_start_list((SELECT v FROM ids WHERE k='slug'))), 360::numeric, 'with APs');
SELECT pg_temp.act_as('00000000-0000-0000-0000-0000000000d1');
SELECT pg_temp.eq((SELECT count(*) FROM competition_aps), 3::bigint, 'safety sees published APs only');

-- ---------------------------------------------------------------- judging, results, protest
SELECT pg_temp.must_fail($$SELECT judge_result((SELECT v::uuid FROM ids WHERE k='sta'), (SELECT v::uuid FROM ids WHERE k='ex'), 0, 300, NULL, 0,0,0,false,false,'')$$, 'only the jury');
SELECT pg_temp.act_as('00000000-0000-0000-0000-0000000000c1');
SELECT pg_temp.eq((judge_result((SELECT v::uuid FROM ids WHERE k='sta'), (SELECT v::uuid FROM ids WHERE k='ex'), 0, 310, NULL, 0,0,0,false,false,'')).points, 62.0, 'Xia 310 s');
SELECT pg_temp.eq((judge_result((SELECT v::uuid FROM ids WHERE k='sta'), (SELECT v::uuid FROM ids WHERE k='ey'), 0, NULL, 'DQSP', 0,0,0,false,false,'')).card, 'red', 'Yan DQSP');
SELECT judge_result((SELECT v::uuid FROM ids WHERE k='sta'), (SELECT v::uuid FROM ids WHERE k='ew'), 0, 360, NULL, 0,0,0,false,false,'');
SELECT pg_temp.must_fail($$SELECT post_comp_results((SELECT v::uuid FROM ids WHERE k='sta'))$$, 'organiser or the head judge');

SELECT pg_temp.act_as(NULL);
SELECT pg_temp.eq((SELECT count(*) FROM comp_results((SELECT v FROM ids WHERE k='slug'))), 0::bigint, 'results hidden until posted');

SELECT pg_temp.act_as('00000000-0000-0000-0000-0000000000b1');
SELECT post_comp_results((SELECT v::uuid FROM ids WHERE k='sta'));

SELECT pg_temp.act_as('00000000-0000-0000-0000-0000000000e1');
SELECT pg_temp.must_fail($$SELECT file_comp_protest((SELECT v::uuid FROM ids WHERE k='sta'), (SELECT v::uuid FROM ids WHERE k='ey'), 'not mine to protest')$$, 'only the athlete');
SELECT pg_temp.act_as('00000000-0000-0000-0000-0000000000e2');
INSERT INTO ids SELECT 'protest', file_comp_protest((SELECT v::uuid FROM ids WHERE k='sta'), (SELECT v::uuid FROM ids WHERE k='ey'), 'I gave one OK sign, see video')::text;

SELECT pg_temp.act_as(NULL);
SELECT pg_temp.eq((SELECT place FROM comp_results((SELECT v FROM ids WHERE k='slug')) WHERE name = 'Xia Athlete'), 1::bigint, 'Xia first among women');
SELECT pg_temp.eq((SELECT protest_open FROM comp_results((SELECT v FROM ids WHERE k='slug')) WHERE name = 'Yan Athlete'), true, 'protest shown');

SELECT pg_temp.act_as('00000000-0000-0000-0000-0000000000b1');
SELECT pg_temp.must_fail($$SELECT finalise_comp_results((SELECT v::uuid FROM ids WHERE k='sta'))$$, 'protest window');
-- Organiser is not jury: cannot decide a protest.
SELECT pg_temp.must_fail($$SELECT decide_comp_protest((SELECT v::uuid FROM ids WHERE k='protest'), 'upheld', '', true)$$, 'the jury');
SELECT pg_temp.act_as('00000000-0000-0000-0000-0000000000c1');
SELECT decide_comp_protest((SELECT v::uuid FROM ids WHERE k='protest'), 'upheld', 'video shows one OK', true);
SELECT pg_temp.eq((judge_result((SELECT v::uuid FROM ids WHERE k='sta'), (SELECT v::uuid FROM ids WHERE k='ey'), 0, 250, NULL, 0,0,0,false,false,'')).card, 'white', 'corrected after protest');

-- Close the window by moving the posting time back (as the database owner).
RESET ROLE;
UPDATE competition_sessions SET results_posted_at = now() - interval '16 minutes' WHERE id = (SELECT v::uuid FROM ids WHERE k='sta');
SELECT pg_temp.act_as('00000000-0000-0000-0000-0000000000e2');
SELECT pg_temp.must_fail($$SELECT file_comp_protest((SELECT v::uuid FROM ids WHERE k='sta'), (SELECT v::uuid FROM ids WHERE k='ey'), 'too late now')$$, 'window has closed');
SELECT pg_temp.act_as('00000000-0000-0000-0000-0000000000b1');
SELECT finalise_comp_results((SELECT v::uuid FROM ids WHERE k='sta'));
SELECT pg_temp.act_as('00000000-0000-0000-0000-0000000000c1');
SELECT pg_temp.must_fail($$SELECT judge_result((SELECT v::uuid FROM ids WHERE k='sta'), (SELECT v::uuid FROM ids WHERE k='ex'), 0, 1, NULL, 0,0,0,false,false,'')$$, 'final');

SELECT pg_temp.act_as(NULL);
SELECT pg_temp.eq((SELECT bool_and(final) FROM comp_results((SELECT v FROM ids WHERE k='slug'))), true, 'final');
RESET ROLE;
DO $$ BEGIN RAISE NOTICE 'competitions: all checks passed'; END $$;
