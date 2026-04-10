-- Run this in Supabase Dashboard → SQL Editor
-- https://supabase.com/dashboard/project/dypxiteqclbxdeyislec/editor

-- ── 1. Create events table ────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.events (
  id          uuid        DEFAULT gen_random_uuid() PRIMARY KEY,
  title       text        NOT NULL,
  date        text        NOT NULL,
  location    text        NOT NULL DEFAULT '',
  status      text        NOT NULL DEFAULT 'Upcoming',
  description text        NOT NULL DEFAULT '',
  link        text,
  created_at  timestamptz DEFAULT now()
);
ALTER TABLE public.events ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Public read events" ON public.events;
CREATE POLICY "Public read events" ON public.events FOR SELECT USING (true);

-- ── 2. Seed instructors ───────────────────────────────────────────────────────
INSERT INTO public.instructors (name, agency, location, contact, bio)
VALUES
  (
    'Archana Sankaranarayanan',
    'AIDA',
    'Chennai, Tamil Nadu',
    'freedivingassociation.org',
    'Founder & President of FAI (est. 2026). AIDA International Judge, Molchanovs Brand Ambassador, and India''s most decorated female freediver with 11+ national records. Teaches advanced technique and competition preparation.'
  ),
  (
    'Shubham Pandey',
    'SSI',
    'Havelock Island, Andaman',
    'instagram.com/unobreath',
    'SSI Freediving Instructor and national record holder (FIM 50m, co-holder). Based at ScubaLov on Havelock Island. Specialises in depth training in the Andaman''s clear open water.'
  ),
  (
    'Akshay Thatte',
    'AIDA',
    'India',
    '',
    'AIDA International Judge and national record holder in STA (05:16) and DYN (128m). One of India''s first certified freediving judges and a leading figure in pool discipline training.'
  ),
  (
    'DIVEIndia Freediving',
    'PADI',
    'Havelock Island, Andaman',
    'diveindia.com',
    'PADI 5-Star dive centre offering structured PADI Freediver courses on Havelock Island. Pool sessions combined with open-water training in the Andaman Sea.'
  ),
  (
    'Ocean School Andaman',
    'PADI',
    'Havelock Island, Andaman',
    'oceanschoolandaman.com',
    'PADI Dive Centre on Havelock offering PADI Freediver certification and equipment rental in the Andaman Islands.'
  )
ON CONFLICT (name) DO UPDATE SET
  agency   = EXCLUDED.agency,
  location = EXCLUDED.location,
  contact  = EXCLUDED.contact,
  bio      = EXCLUDED.bio;

-- ── 3. Seed blog posts ────────────────────────────────────────────────────────
-- Run this section to populate The Depth Log with starter articles.
-- Posts use RLS (only admins can insert via app), so run via SQL Editor.

INSERT INTO public.posts (title, slug, meta_description, content, is_published)
VALUES
  (
    'The Mammalian Dive Reflex: How Your Body Is Built for the Ocean',
    'mammalian-dive-reflex',
    'When you submerge your face in cold water, your heart rate drops, blood vessels constrict, and your spleen contracts. This is the mammalian dive reflex — and it is why humans can hold their breath far longer underwater than on land.',
    E'When you submerge your face in cold water, your heart rate drops, blood vessels constrict, and your spleen contracts. This is the mammalian dive reflex — and it is why humans can hold their breath far longer underwater than on land.\n\nThe dive reflex is not a skill you can train directly. It is a hardwired physiological response shared by all mammals, including humans. But understanding it — and knowing how to work with it — is fundamental to freediving.\n\nWhat Happens When You Dive\n\nThe moment your face touches water, three things happen almost simultaneously:\n\n1. Bradycardia — your heart rate slows. In trained freedivers, heart rate can drop from 60–80 bpm at rest to as low as 20–30 bpm at depth. This dramatically reduces oxygen consumption by the heart.\n\n2. Peripheral vasoconstriction — blood vessels in your limbs constrict, rerouting blood to your core organs, heart, and brain. Your hands and feet receive less circulation; your vital organs are protected.\n\n3. Blood shift — as you descend below 30–40 metres, the increasing pressure would collapse your lungs if your body did not compensate. Instead, blood plasma floods the lung tissue, maintaining lung volume and preventing squeeze. This is unique to diving mammals.\n\nIn addition, the spleen contracts and releases a surge of red blood cells into circulation, boosting the oxygen-carrying capacity of your blood by up to 10% within seconds of submersion.\n\nWhy Cold Water Amplifies the Effect\n\nFacial temperature matters enormously. Cold water on the forehead and around the eyes triggers the reflex most powerfully — specifically the trigeminal nerve, which sends a direct signal to the brainstem. This is why even splashing cold water on your face can lower your heart rate, and why freedivers are advised to pre-cool with a wet mask before a competition dive.\n\nTraining the Response\n\nWhile you cannot consciously trigger the dive reflex, you can train conditions that amplify it:\n\n— Regular breath-hold training builds CO2 tolerance and teaches your body to sustain a relaxed state despite hypoxic stress.\n— Static apnea in water consistently exposes the reflex to repeated activation, gradually lowering resting heart rate in trained athletes.\n— Cold exposure — cold showers, facial cold water immersion — may amplify the vagal response over time.\n\nThe ocean did not shape us for the surface. The dive reflex is the evidence that our bodies remember the deep.',
    true
  ),
  (
    'How to Start Breath-Hold Training at Home',
    'breath-hold-training-at-home',
    'You do not need a pool to improve your freediving. A structured dry training routine — breathwork, CO2 tables, and apnea walks — can dramatically increase your performance in the water.',
    E'You do not need a pool to improve your freediving. A structured dry training routine — breathwork, CO2 tables, and apnea walks — can dramatically increase your performance in the water. Here is how to build one.\n\nThe Foundation: Diaphragmatic Breathing\n\nBefore every session, spend 5 minutes practising diaphragmatic breathing. Lie flat on your back, inhale slowly for 4 seconds (belly rises, chest stays still), exhale through pursed lips for 6–8 seconds. Repeat 10–15 cycles.\n\nThis activates the parasympathetic nervous system, lowers resting heart rate, and prepares the body for a breath-hold attempt.\n\nCO2 Tolerance Tables\n\nCO2 tables build your tolerance to the uncomfortable sensation of breathlessness. The basic structure: fixed recovery period, increasing hold time across sets.\n\nExample: 8 rounds of 2-minute rest / 1:30 hold, building to 2:00 hold across the session. Start conservatively. Never do static apnea training alone, even dry.\n\nApnea Walks\n\nAn apnea walk is a dry breath-hold performed while walking slowly. Take a full breath, walk at a steady pace counting steps, stop before urgent distress. Start with 30–40 steps and build over weeks to 80–100+.\n\nBuilding a Weekly Routine\n\n— Monday: 10 min diaphragmatic breathing + 15 min CO2 table\n— Wednesday: Apnea walk session (4–6 attempts, full recovery between)\n— Friday: 10 min pranayama + 15 min CO2 table\n— Weekend: Pool or open water session if available\n\nConsistency over 8–12 weeks produces measurable increases in static time and open-water comfort.',
    true
  ),
  (
    'Freediving in India: The Scene, the Community, and Where It''s Headed',
    'freediving-india-scene-community',
    'India''s freediving community is growing fast. From a handful of practitioners a decade ago to national records, AIDA affiliation, and a thriving Andaman scene — here is where Indian freediving stands today.',
    E'India''s freediving community is growing fast. From a handful of practitioners a decade ago to national records, AIDA affiliation, and a thriving Andaman scene — here is where Indian freediving stands today.\n\nA Decade of Growth\n\nTen years ago, freediving in India was essentially invisible. A few adventurous scuba divers were quietly exploring breath-hold techniques, mostly self-taught, mostly outside any formal structure. There were no certification courses offered regularly, no national records being tracked, no governing body.\n\nThat has changed entirely.\n\nToday India has certified AIDA instructors, a national governing body (FAI), athletes setting and breaking national records in multiple disciplines, and a growing pool of recreational freedivers who discovered the sport through yoga, spearfishing, or underwater photography.\n\nThe Andaman Effect\n\nThe Andaman Islands were the catalyst. Havelock Island, with its extraordinary visibility and warm water, became a natural laboratory for freediving. A handful of dive schools began offering basic freediving courses alongside their scuba operations, and freedivers visiting from Southeast Asia brought new techniques and culture with them.\n\nNational Records and AIDA Recognition\n\nThe Freediving Association of India was established to formalise what the community had already built organically. FAI''s AIDA affiliation means Indian athletes can now compete internationally under an official national flag, and national records are verified against AIDA standards.\n\nCurrent national record holders — Archana Thiagarajan for women, Bux Khurana for men in depth disciplines — represent the tip of a pyramid that is growing at its base.\n\nWhere It''s Headed\n\nThe trajectory is clear. Freediving is growing in every major Indian city as yoga practitioners and swimmers discover that breath training transfers directly to the water. The next phase will likely involve dedicated freediving pools in urban centres, more frequent national competitions, and eventually Indian athletes qualifying for AIDA world championships in multiple disciplines.',
    true
  )
ON CONFLICT (slug) DO NOTHING;

-- ── 4. Judges table ──────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.judges (
  id         uuid        DEFAULT gen_random_uuid() PRIMARY KEY,
  name       text        NOT NULL UNIQUE,
  level      text        NOT NULL DEFAULT 'AIDA National Judge',
  location   text        NOT NULL DEFAULT 'India',
  bio        text        NOT NULL DEFAULT '',
  active     boolean     NOT NULL DEFAULT true,
  created_at timestamptz DEFAULT now()
);
ALTER TABLE public.judges ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Public read judges" ON public.judges;
CREATE POLICY "Public read judges" ON public.judges FOR SELECT USING (true);

INSERT INTO public.judges (name, level, location, bio)
VALUES
  (
    'Akshay Thatte',
    'AIDA International Judge',
    'India',
    'One of India''s first certified AIDA International Judges. National record holder in STA (05:16) and DYN (128m). Key figure in building Indian freediving competition infrastructure.'
  )
ON CONFLICT (name) DO NOTHING;

-- ── 5. Athletes table ─────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.athletes (
  id            uuid        DEFAULT gen_random_uuid() PRIMARY KEY,
  name          text        NOT NULL UNIQUE,
  nationality   text        NOT NULL DEFAULT 'India',
  disciplines   text[]      DEFAULT '{}',
  best_depth    text,
  certifications text,
  instagram     text,
  bio           text        NOT NULL DEFAULT '',
  active        boolean     NOT NULL DEFAULT true,
  created_at    timestamptz DEFAULT now()
);
ALTER TABLE public.athletes ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Public read athletes" ON public.athletes;
CREATE POLICY "Public read athletes" ON public.athletes FOR SELECT USING (true);

INSERT INTO public.athletes (name, nationality, disciplines, certifications, bio)
VALUES
  (
    'Smruti Mirani',
    'India',
    ARRAY['CWT','CWTB','DYN'],
    'AIDA',
    'Competitive freediver from India, actively training in depth and pool disciplines under AIDA standards.'
  ),
  (
    'Poorva Ghiya',
    'India',
    ARRAY['CWT','STA'],
    'AIDA',
    'Indian freediver competing in depth and static apnea disciplines.'
  ),
  (
    'Ritu Krishna Raju',
    'India',
    ARRAY['CWT','CWTB','DNF'],
    'AIDA',
    'Indian freediver training in depth and dynamic no-fins disciplines.'
  )
ON CONFLICT (name) DO NOTHING;

-- ── 5. Additional blog posts ──────────────────────────────────────────────────
INSERT INTO public.posts (title, slug, meta_description, content, is_published)
VALUES
  (
    'AIDA, Molchanovs, PADI, SSI — Which Freediving Certification Is Right for You?',
    'freediving-certifications-compared',
    'A clear-eyed comparison of the four main freediving certification bodies — AIDA, Molchanovs, PADI, and SSI — to help you choose the right course for your goals.',
    E'If you are beginning your freediving journey, the alphabet soup of certification agencies can be confusing. AIDA, Molchanovs, PADI, SSI — what do they actually mean, and which should you choose? Here is an honest comparison.\n\nAIDA International — The Global Standard\n\nAIDA International (Association Internationale pour le Developpement de l''Apnee) is the oldest and most widely recognised freediving-specific organisation in the world. Founded in 1992, AIDA governs the rules of competitive freediving, ratifies national and world records, and sets the curriculum for a certification pathway that spans from beginner (AIDA 1) to instructor trainer.\n\nAIDA certifications are internationally recognised by virtually every freediving school, competition, and governing body on the planet. If you plan to compete, travel extensively for freediving, or progress to instructor level, AIDA is the benchmark. The depth certification requirements — 20m for AIDA 2, 40m for AIDA 3, 60m for AIDA 4 — are genuine performance standards, not box-ticking exercises. Passing an AIDA course means you have actually done the dives.\n\nAIDA instructors must log extensive underwater hours before qualifying to teach, and the curriculum is updated regularly based on current science and world-class athlete input. In India, AIDA is the primary certification body used by the Freediving Association of India.\n\nMolchanovs — The Performance-Focused Alternative\n\nMolchanovs is the newest of the four bodies, founded by world record holder Alexey Molchanov in 2017 after leaving AIDA. It has grown rapidly and is now taught in over 40 countries. Molchanovs takes a slightly different philosophical approach — the curriculum is more explicitly rooted in elite performance theory, with greater emphasis on breathwork science, hydrodynamics, and mental training from the earliest levels.\n\nThe Wave curriculum (beginner through advanced) is thoughtfully structured and genuinely progressive. Molchanovs courses tend to attract freedivers who are serious about performance from the start, and the community around the brand is engaged and growing. The certification is recognised internationally, though not yet as universally as AIDA — some remote dive operators and competitions may only accept AIDA cards.\n\nFor athletes who want to eventually reach advanced depths or study under instructors trained in the Molchanovs method (which includes many of the world''s top performers), Molchanovs is an excellent choice and a strong complement to AIDA training.\n\nPADI Freediver — Accessible but Broad\n\nPADI (Professional Association of Diving Instructors) is the world''s largest scuba diving organisation, which added freediving courses to its portfolio in 2014. PADI Freediver courses are widely available because PADI has a global network of thousands of dive centres — many of which also teach scuba.\n\nThe PADI freediving curriculum is accessible and well-marketed, but its roots are in scuba diver training rather than freediving-specific pedagogy. The depth requirements at each level are lower than AIDA equivalents, and the instructor training pathway draws heavily from PADI''s existing scuba framework. PADI freediving certifications are accepted at most recreational diving sites.\n\nSSI Freediving — Similar Positioning\n\nSSI (Scuba Schools International) offers a comparable positioning to PADI — a large scuba organisation that has extended into freediving. SSI Freediver courses have similar depth benchmarks to PADI and are available at many SSI-affiliated centres globally.\n\nSSI and PADI freediving are broadly equivalent in scope and are suitable for recreational freedivers who simply want an entry-level qualification. For those with serious depth or competition goals, the depth benchmarks may feel less challenging than AIDA or Molchanovs equivalents.\n\nWhich Should You Choose?\n\nFor most Indian freedivers, the practical choice comes down to what is available at your preferred location. In the Andamans and Chennai, AIDA courses are most commonly offered. PADI is available at many Andaman dive centres. Molchanovs is growing but currently harder to find on Indian soil.\n\nIf you are choosing based purely on what to pursue long-term: start with AIDA. It is the international competition standard, the most widely accepted, and the certification that will open the most doors — including the path to teaching others. Molchanovs is worth exploring at the intermediate and advanced level, particularly if you are drawn to its performance-science approach.',
    true
  ),
  (
    'The Seven Paths in Freediving: Which One Is Yours?',
    'paths-in-freediving',
    'Freediving is not just a sport — it is a world with many roles. Whether you want to compete, teach, judge, or organise, here is a guide to every path you can take.',
    E'Most people discover freediving through a beginner course and fall in love with the silence underwater. What they often do not realise is that freediving is not just a sport — it is an ecosystem with multiple distinct roles, each requiring different skills, different training, and different commitments. Here is every path you can take.\n\n1. Competitive Freediver\n\nThe most visible path. Competitive freedivers train systematically to push their personal bests in one or more AIDA disciplines — depth (CWT, CNF, FIM, CWTB) or pool (STA, DYN, DYNB, DNF). Training typically involves three to five water sessions per week, dry breathwork daily, and periodic travel to dedicated depth training sites. Competition at national level is accessible to anyone with an AIDA 2 or equivalent; international competition requires invitation or qualifying performances.\n\nThe competitive path demands commitment, patience, and a high tolerance for slow progress. Gains of 5–10 metres in a depth discipline can take years of dedicated training. Most elite competitive freedivers also have a second role — instructor, coach, or judge — since the sport does not support professional athletes in the way that mainstream sports do.\n\n2. Freediving Instructor\n\nInstructors teach others to freedive safely. The most common certification pathway is AIDA Instructor, which requires holding an AIDA 3 or 4, completing an instructor development course (IDC), and passing written and practical exams. Molchanovs, PADI, and SSI each have their own instructor pathways.\n\nTeaching freediving is demanding: you are responsible for student safety in the water, which requires exceptional rescue skills, deep knowledge of freediving physiology, and the ability to read your students'' physical and psychological state accurately. The reward is extraordinary — watching someone take their first freefall or complete their first 20m dive is genuinely moving. In India, certified instructors are in short supply relative to demand, making this a viable part-time or full-time career in the Andamans and coastal cities.\n\n3. Safety Freediver\n\nThe safety freediver is one of the most important and underappreciated roles in the sport. At competitions and training sessions, safety freedivers position themselves at specific depths to escort divers back to the surface if they show signs of distress or lose consciousness. A safety freediver must be a strong, experienced diver — typically AIDA 3 or higher — with excellent rescue technique and the composure to act quickly and calmly.\n\nMany competitive freedivers work as safety divers at events to fund their own training trips. It is an excellent way to gain experience, observe high-level performances from the water, and contribute to the community.\n\n4. Competition Judge\n\nAIDA-certified judges officiate at national and international competitions. They evaluate performances against official protocols — checking that the diver surfaces within the allowed time, performs the required surface protocol (removing goggles, showing an OK sign, speaking the words), and did not use the rope improperly. Judges also verify equipment and oversee depth tags.\n\nBecoming an AIDA judge requires a written exam, a practical assessment, and time spent observing competitions. AIDA Judges are in high demand globally because there are relatively few certified to the level required for international events. In India, Akshay Thatte is one of the very few certified AIDA International Judges — a critical gap that the community needs to fill.\n\n5. Assistant Instructor\n\nThe assistant instructor role sits between student and full instructor. An AI helps certified instructors run courses — supervising pool sessions, assisting with briefings, acting as an in-water safety. The AIDA Assistant Instructor certification requires holding at least AIDA 2 and passing a shorter course than the full IDC.\n\nFor freedivers who want to move towards teaching but are not yet at the depth or experience level required for full instructor certification, the AI pathway is an excellent stepping stone that also provides immediate value to the schools and instructors they work with.\n\n6. Freediving Coach\n\nA freediving coach works with competitive athletes on their performance — not necessarily as a certified instructor, but as a technical, mental, or physical performance specialist. Elite coaches analyse video, design training programmes, work on equalization at depth, and help athletes manage the psychological demands of competition.\n\nMany of the best freediving coaches in the world are former or current competitive athletes. Coaching does not require certification (though holding instructor qualifications helps), but it does require deep technical knowledge and the trust of athletes who will enter the water based on your guidance.\n\n7. Competition Organiser\n\nSomeone has to plan the competition, coordinate safety teams, arrange the line and buoy system, liaise with AIDA for record ratification, and ensure the event runs safely. Competition organisers are the unsung architects of every freediving event.\n\nOrganising an AIDA-sanctioned competition requires familiarity with AIDA competition rules, experience with safety planning, and logistical skills to coordinate judges, safety freedivers, medical personnel, and the venue. In India, national-level competitions are still rare — there is a significant opportunity here for someone with the drive to build the infrastructure the community needs.\n\nWhich Path Is Yours?\n\nMany freedivers combine paths — a competitive freediver who also instructs, a safety diver who is training towards their judge certification, a coach who organises the annual national event. The community is small enough that wearing multiple hats is both common and valued.\n\nStart by going deep in the one role that excites you most. The others will follow.',
    true
  )
ON CONFLICT (slug) DO NOTHING;
