#!/usr/bin/env node
/**
 * Create an account for an existing directory instructor and print a magic
 * sign-in link they can use to manage their own profile.
 *
 * Usage:
 *   node scripts/invite-instructor.mjs <instructor-slug> <email> [--dry-run]
 *   node scripts/invite-instructor.mjs archana-thiagarajan archana@example.com
 *
 * What it does:
 *   1. finds the instructors row by slug
 *   2. creates (or reuses) the auth user for that email
 *   3. creates/updates their public.profiles row, seeding certifications and
 *      personal bests from the matching athletes row when one exists
 *   4. sets instructors.user_id, which is what the "Instructor self-update"
 *      RLS policy keys off — without it they cannot edit their own row
 *   5. prints a magic link (it does NOT email anyone)
 *
 * Requires SUPABASE_SERVICE_ROLE_KEY — the admin auth API is not reachable
 * with the anon key.
 */

import { createClient } from "@supabase/supabase-js";
import { readFileSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const SITE_URL = process.env.SITE_URL ?? "https://freedivingindia.org";

const args = process.argv.slice(2).filter((a) => a !== "--dry-run");
const DRY_RUN = process.argv.includes("--dry-run");
const [slug, email] = args;

if (!slug || !email) {
  console.error("Usage: node scripts/invite-instructor.mjs <instructor-slug> <email> [--dry-run]");
  process.exit(1);
}
if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
  console.error(`Not a valid email address: ${email}`);
  process.exit(1);
}

function loadEnv() {
  for (const file of [".env.local", ".env"]) {
    try {
      for (const line of readFileSync(resolve(ROOT, file), "utf8").split("\n")) {
        const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
        if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, "");
      }
    } catch {
      /* file absent — fine */
    }
  }
}

/** athletes.personal_bests -> the Record<string,string> shape app/profile expects */
function toProfilePbs(personalBests) {
  const out = {};
  for (const [discipline, pb] of Object.entries(personalBests ?? {})) {
    // app/profile/page.tsx has no CWTB field, so it would silently drop on save
    if (discipline === "CWTB") continue;
    out[discipline] = pb.unit === "s" ? pb.display.replace(/^0/, "") : pb.display.replace(/\s+/g, "");
  }
  return out;
}

async function main() {
  loadEnv();

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url) throw new Error("Missing NEXT_PUBLIC_SUPABASE_URL");
  // A dry run only reads public tables, so the anon key is enough for it.
  if (!serviceKey && !DRY_RUN) {
    throw new Error(
      "Missing SUPABASE_SERVICE_ROLE_KEY in .env.local — the admin auth API needs it.\n" +
        "  Supabase dashboard -> Project Settings -> API -> service_role key",
    );
  }

  const db = createClient(url, serviceKey ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const { data: instructor, error: iErr } = await db
    .from("instructors")
    .select("id, name, slug, agency, location, bio, user_id")
    .eq("slug", slug)
    .maybeSingle();
  if (iErr) throw iErr;
  if (!instructor) throw new Error(`No instructor with slug "${slug}"`);

  const { data: athlete } = await db
    .from("athletes")
    .select("name, certifications, personal_bests")
    .ilike("name", instructor.name)
    .maybeSingle();

  console.log(`Instructor : ${instructor.name} (${instructor.agency} · ${instructor.location})`);
  console.log(`Email      : ${email}`);
  console.log(`Athlete row: ${athlete ? `matched — ${Object.keys(athlete.personal_bests ?? {}).length} PBs to seed` : "none"}`);
  if (instructor.user_id) console.log(`Note       : already linked to user ${instructor.user_id}`);

  if (DRY_RUN) {
    console.log("\nDry run — no account created, no link generated.");
    return;
  }

  // 1. Create or reuse the auth user
  let userId = instructor.user_id;
  if (!userId) {
    const { data: created, error: cErr } = await db.auth.admin.createUser({
      email,
      email_confirm: true,
      user_metadata: { full_name: instructor.name },
    });
    if (cErr && !/already/i.test(cErr.message)) throw cErr;

    if (created?.user) {
      userId = created.user.id;
      console.log(`\nCreated auth user ${userId}`);
    } else {
      const { data: list } = await db.auth.admin.listUsers({ perPage: 1000 });
      const existing = list?.users.find((u) => u.email?.toLowerCase() === email.toLowerCase());
      if (!existing) throw new Error(`Could not create or find an auth user for ${email}`);
      userId = existing.id;
      console.log(`\nReusing existing auth user ${userId}`);
    }
  }

  // 2. Their profiles row — this is what /profile and /members/[id] read
  const { error: pErr } = await db.from("profiles").upsert(
    {
      id: userId,
      email,
      full_name: instructor.name,
      bio: instructor.bio || "",
      location: instructor.location ?? "",
      certifications: athlete?.certifications ?? instructor.agency ?? "",
      personal_bests: toProfilePbs(athlete?.personal_bests),
      is_public: true,
    },
    { onConflict: "id" },
  );
  if (pErr) throw pErr;
  console.log("Profile row written.");

  // 3. Link the directory row so the "Instructor self-update" RLS policy applies
  const { error: lErr } = await db.from("instructors").update({ user_id: userId }).eq("id", instructor.id);
  if (lErr) throw lErr;
  console.log("Directory row linked (instructors.user_id).");

  // 4. The magic link itself — generated, not emailed
  const { data: link, error: lnkErr } = await db.auth.admin.generateLink({
    type: "magiclink",
    email,
    options: { redirectTo: `${SITE_URL}/auth/callback` },
  });
  if (lnkErr) throw lnkErr;

  console.log("\n─────────────────────────────────────────────");
  console.log("Magic sign-in link (single use, expires — do not post publicly):\n");
  console.log(link.properties.action_link);
  console.log("\n─────────────────────────────────────────────");
  console.log(`Public profile: ${SITE_URL}/directory/${instructor.slug}`);
  console.log(`\nIf the link bounces to /login, add ${SITE_URL}/auth/callback to`);
  console.log("Supabase -> Authentication -> URL Configuration -> Redirect URLs.");
}

main().catch((err) => {
  console.error("\nFailed:", err.message);
  process.exit(1);
});
