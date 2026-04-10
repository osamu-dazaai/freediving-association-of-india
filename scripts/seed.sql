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
