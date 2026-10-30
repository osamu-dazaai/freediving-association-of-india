import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { createClient } from "@supabase/supabase-js";

/**
 * Refresh the pages that render national records, so an admin edit shows up
 * straight away instead of waiting out the hourly ISR window.
 *
 * Auth: the caller's Supabase access token, which must belong to an
 * admin or president. Anything else is refused — revalidation is cheap but
 * not free, and this must not be an open endpoint.
 */
export async function POST(request: Request) {
  const auth = request.headers.get("authorization") ?? "";
  const token = auth.startsWith("Bearer ") ? auth.slice(7) : "";
  if (!token) {
    return NextResponse.json({ error: "Missing bearer token" }, { status: 401 });
  }

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !anonKey) {
    return NextResponse.json({ error: "Supabase is not configured" }, { status: 500 });
  }

  // Act as the caller, so RLS decides what they can see.
  const db = createClient(url, anonKey, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { headers: { Authorization: `Bearer ${token}` } },
  });

  const { data: userData, error: userErr } = await db.auth.getUser(token);
  if (userErr || !userData.user) {
    return NextResponse.json({ error: "Invalid session" }, { status: 401 });
  }

  const { data: profile } = await db
    .from("profiles")
    .select("role")
    .eq("id", userData.user.id)
    .maybeSingle();

  if (profile?.role !== "admin" && profile?.role !== "president") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const paths = ["/", "/records", "/dive"];
  for (const path of paths) revalidatePath(path);

  return NextResponse.json({ revalidated: paths });
}
