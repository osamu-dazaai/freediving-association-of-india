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
