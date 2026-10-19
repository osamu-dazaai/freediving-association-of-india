-- Sample data for local development.
--
-- Entirely invented. No row here is copied from production: the live database
-- holds real members' names, emails and WhatsApp numbers, and none of that
-- belongs in a public repository. Names below are fictional.
--
-- Loaded automatically by `supabase start` / `supabase db reset`.

insert into public.profiles (id, full_name, display_name, role, location, bio, looking_for_buddy, is_public, email, certifications)
values
  ('11111111-1111-4111-8111-111111111111', 'Asha Menon',    'asha',   'admin',   'Kochi, Kerala',       'Runs the local pool sessions.', true,  true,  'asha@example.test',  'AIDA 4'),
  ('22222222-2222-4222-8222-222222222222', 'Devan Rao',     'devan',  'member',  'Varkala, Kerala',     'Weekend depth diver.',          true,  true,  'devan@example.test', 'AIDA 3'),
  ('33333333-3333-4333-8333-333333333333', 'Priya Sundar',  'priya',  'member',  'Mumbai, Maharashtra', 'Static apnea enthusiast.',      false, false, 'priya@example.test', 'AIDA 2'),
  ('44444444-4444-4444-8444-444444444444', 'Kabir Shah',    'kabir',  'instructor', 'Goa',              'Teaches beginner courses.',     false, true,  'kabir@example.test', 'AIDA Instructor');

insert into public.instructors (id, name, agency, location, slug, bio)
values
  ('a1111111-1111-4111-8111-111111111111', 'Kabir Shah',   'AIDA',  'Goa',              'kabir-shah',   'Beginner and intermediate courses on the Goa coast.'),
  ('a2222222-2222-4222-8222-222222222222', 'Leela Varma',  'SSI',   'Pondicherry',      'leela-varma',  'Pool and open-water sessions year round.'),
  ('a3333333-3333-4333-8333-333333333333', 'Noor Siddiqui','PADI',  'Netrani, Karnataka','noor-siddiqui','Depth coaching and safety courses.');

insert into public.courses (id, instructor_id, type, title, description, location, start_date, end_date, max_students, status)
values
  ('c1111111-1111-4111-8111-111111111111', 'a1111111-1111-4111-8111-111111111111', 'AIDA 2', 'AIDA 2 Freediver',      'Four-day entry course.',       'Goa',               '2026-11-10', '2026-11-13', 6, 'open'),
  ('c2222222-2222-4222-8222-222222222222', 'a2222222-2222-4222-8222-222222222222', 'AIDA 3', 'AIDA 3 Advanced',       'Depth progression course.',    'Pondicherry',       '2026-12-01', '2026-12-05', 4, 'open'),
  ('c3333333-3333-4333-8333-333333333333', 'a3333333-3333-4333-8333-333333333333', 'AIDA 1', 'Discover Freediving',   'One-day introduction.',        'Netrani, Karnataka','2026-11-22', '2026-11-22', 8, 'full');

insert into public.events (id, title, date, location, status, description, link)
values
  ('e1111111-1111-4111-8111-111111111111', 'FAI National Pool Competition', '2026-12-14', 'Bengaluru', 'upcoming', 'Static and dynamic apnea.', 'https://example.test/pool-comp'),
  ('e2222222-2222-4222-8222-222222222222', 'Varkala Depth Camp',            '2026-11-29', 'Varkala',   'upcoming', 'Open-water training weekend.', null);

insert into public.national_records (id, discipline, gender, result, result_value, result_unit, holders, aida_ids, achieved_on, event, manual_override)
values
  ('d1111111-1111-4111-8111-111111111111', 'CWT', 'male',   '73 m',  73,  'm', array['Devan Rao'],    array[]::uuid[], '2026-03-12', 'Depth Nationals', false),
  ('d2222222-2222-4222-8222-222222222222', 'CWT', 'female', '61 m',  61,  'm', array['Asha Menon'],   array[]::uuid[], '2026-03-12', 'Depth Nationals', false),
  ('d3333333-3333-4333-8333-333333333333', 'STA', 'female', '5:42',  342, 's', array['Priya Sundar'], array[]::uuid[], '2026-02-01', 'Pool Nationals',  false);

insert into public.athletes (id, name, nationality, disciplines, best_depth, bio, active, personal_bests, source, gender)
values
  ('b1111111-1111-4111-8111-111111111111', 'Devan Rao',    'IND', array['CWT','FIM'], '73 m', 'National CWT record holder.', true, '{"CWT":"73 m"}'::jsonb, 'seed', 'male'),
  ('b2222222-2222-4222-8222-222222222222', 'Asha Menon',   'IND', array['CWT'],       '61 m', 'National CWT record holder.', true, '{"CWT":"61 m"}'::jsonb, 'seed', 'female');

insert into public.judges (id, name, level, location, bio, active)
values
  ('f1111111-1111-4111-8111-111111111111', 'Ravi Pillai', 'AIDA B', 'Kochi', 'Judges pool competitions.', true);

insert into public.posts (id, title, slug, meta_description, content, is_published, status, author_id)
values
  ('91111111-1111-4111-8111-111111111111', 'Equalisation for Beginners', 'equalisation-for-beginners', 'A practical guide to Frenzel.', E'## Start on land\n\nFrenzel is learned dry before it is learned deep.\n', true,  'published', '11111111-1111-4111-8111-111111111111'),
  ('92222222-2222-4222-8222-222222222222', 'Draft: Monsoon Diving',      'draft-monsoon-diving',      'Unpublished.',                  E'Notes in progress.\n',                                                        false, 'draft',     '11111111-1111-4111-8111-111111111111');

insert into public.pb_history (id, user_id, display_name, discipline, value, unit)
values
  ('81111111-1111-4111-8111-111111111111', '22222222-2222-4222-8222-222222222222', 'devan', 'CWT', '73', 'm'),
  ('82222222-2222-4222-8222-222222222222', '33333333-3333-4333-8333-333333333333', 'priya', 'STA', '342', 's');

insert into public.celebrations (id, sender_id, pb_history_id, emoji)
values
  ('71111111-1111-4111-8111-111111111111', '11111111-1111-4111-8111-111111111111', '81111111-1111-4111-8111-111111111111', '🎉');

insert into public.community_records (id, user_id, display_name, discipline, result)
values
  ('61111111-1111-4111-8111-111111111111', '22222222-2222-4222-8222-222222222222', 'devan', 'CWT', '73 m');

insert into public.buddy_requests (id, sender_id, recipient_id, status)
values
  ('51111111-1111-4111-8111-111111111111', '22222222-2222-4222-8222-222222222222', '11111111-1111-4111-8111-111111111111', 'pending');

insert into public.notifications (id, user_id, type, payload, read)
values
  ('41111111-1111-4111-8111-111111111111', '11111111-1111-4111-8111-111111111111', 'buddy_request', '{"from":"devan"}'::jsonb, false);

insert into public.polls (id, title, description, type, options, ends_at, created_by)
values
  ('31111111-1111-4111-8111-111111111111', 'Next competition venue', 'Where should the 2027 pool nationals run?', 'poll', array['Bengaluru','Chennai','Pune'], '2026-12-31T00:00:00Z', '11111111-1111-4111-8111-111111111111');
