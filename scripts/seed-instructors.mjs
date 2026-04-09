/**
 * Seed instructors + create events table
 * Run with: SUPABASE_SERVICE_ROLE_KEY=xxx node scripts/seed-instructors.mjs
 *
 * Uses service role key to bypass RLS.
 */

import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!url || !key) {
  console.error("Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY");
  process.exit(1);
}

const supabase = createClient(url, key, {
  auth: { persistSession: false },
});

const instructors = [
  {
    name: "Archana Sankaranarayanan",
    agency: "AIDA",
    location: "Chennai, Tamil Nadu",
    contact: "freedivingassociation.org",
    bio: "FAI Founder & President. AIDA International Judge, Molchanovs Brand Ambassador, and India's most decorated female freediver with 11+ national records. Teaches advanced technique and competition preparation.",
  },
  {
    name: "Shubham Pandey",
    agency: "SSI",
    location: "Havelock Island, Andaman",
    contact: "instagram.com/unobreath",
    bio: "SSI Freediving Instructor and national record holder (FIM 50m, co-holder). Based at ScubaLov on Havelock Island. Specialises in depth training in the Andaman's clear open water.",
  },
  {
    name: "Akshay Thatte",
    agency: "AIDA",
    location: "India",
    contact: "",
    bio: "AIDA International Judge and national record holder in STA (05:16) and DYN (128m). One of India's first certified freediving judges and a leading figure in pool discipline training.",
  },
  {
    name: "DIVEIndia Freediving",
    agency: "PADI",
    location: "Havelock Island, Andaman",
    contact: "diveindia.com",
    bio: "PADI 5-Star dive centre offering structured PADI Freediver courses on Havelock Island. Pool sessions combined with open-water training in the Andaman Sea.",
  },
  {
    name: "Ocean School Andaman",
    agency: "PADI",
    location: "Havelock Island, Andaman",
    contact: "padi.com/dive-center/india/ocean-school-andaman",
    bio: "PADI Dive Centre on Havelock offering freediving equipment rental and PADI Freediver certification courses in the Andaman Islands.",
  },
];

async function run() {
  console.log("Seeding instructors…");

  // Upsert instructors (by name to avoid duplicates on re-run)
  for (const inst of instructors) {
    const { error } = await supabase
      .from("instructors")
      .upsert(inst, { onConflict: "name" });
    if (error) {
      console.error(`  ✗ ${inst.name}:`, error.message);
    } else {
      console.log(`  ✓ ${inst.name}`);
    }
  }

  // Create events table if it doesn't exist via raw SQL
  console.log("\nCreating events table if absent…");
  const { error: tblErr } = await supabase.rpc("exec_sql", {
    sql: `
      CREATE TABLE IF NOT EXISTS public.events (
        id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
        title text NOT NULL,
        date text NOT NULL,
        location text NOT NULL DEFAULT '',
        status text NOT NULL DEFAULT 'Upcoming',
        description text NOT NULL DEFAULT '',
        link text,
        created_at timestamptz DEFAULT now()
      );
      ALTER TABLE public.events ENABLE ROW LEVEL SECURITY;
      DROP POLICY IF EXISTS "Public read" ON public.events;
      CREATE POLICY "Public read" ON public.events FOR SELECT USING (true);
    `,
  });

  if (tblErr) {
    // exec_sql RPC might not exist — that's OK, table creation handled via MCP
    console.log("  Note: exec_sql RPC not available —", tblErr.message);
    console.log("  Create the events table manually (see README) or via Supabase dashboard.");
  } else {
    console.log("  ✓ events table ready");
  }

  console.log("\nDone.");
}

run();
