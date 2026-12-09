"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { labelCls, Msg, Panel } from "@/components/comp/CompShell";
import { useAuth } from "@/context/AuthContext";
import { supabase, isSupabaseConfigured } from "@/lib/supabaseClient";
import { errText, fmtDateRange } from "@/lib/competition";

interface CompRow { id: string; slug: string; title: string; venue: string; starts_on: string; ends_on: string }

/**
 * The competitions this person staffs or has entered (the database returns
 * no others), and, for admins and the president, a form to create one. Not
 * linked from anywhere.
 */
export default function CompetitionsHome() {
  const { user, role, loading } = useAuth();
  const router = useRouter();
  const [list, setList] = useState<CompRow[]>([]);
  const canCreate = role === "admin" || role === "president";

  const load = useCallback(async () => {
    if (!isSupabaseConfigured || !user) return;
    const { data } = await supabase.from("competitions").select("id, slug, title, venue, starts_on, ends_on").order("starts_on", { ascending: false });
    setList((data as CompRow[]) ?? []);
  }, [user]);
  useEffect(() => {
    if (!loading && !user) router.replace("/login");
    // eslint-disable-next-line react-hooks/set-state-in-effect -- loads remote data
    void load();
  }, [loading, user, router, load]);

  if (loading || !user) return null;

  return (
    <main className="min-h-screen pt-28 pb-20 px-6 max-w-5xl mx-auto" style={{ position: "relative", zIndex: 10 }}>
      <span className="block font-label text-xs uppercase tracking-[0.15em] mb-2" style={{ color: "var(--fai-accent)" }}>AIDA competitions</span>
      <h1 className="font-headline text-4xl font-bold tracking-tight text-on-surface mb-8">Your competitions</h1>
      {canCreate && <CreateForm onCreated={(slug) => router.push(`/comp/${slug}/manage`)} />}
      <Panel>
        {list.length === 0 ? (
          <p className="font-body text-sm text-on-surface-variant">None yet. Competitions you organise, work on or have entered appear here.</p>
        ) : list.map((c) => (
          <Link key={c.id} href={`/comp/${c.slug}`} className="block py-3" style={{ borderTop: "1px solid rgba(var(--fai-accent-rgb),0.08)" }}>
            <p className="font-body text-on-surface font-medium">{c.title}</p>
            <p className="font-body text-xs text-on-surface-variant">{fmtDateRange(c.starts_on, c.ends_on)}{c.venue ? ` · ${c.venue}` : ""}</p>
          </Link>
        ))}
      </Panel>
    </main>
  );
}

function CreateForm({ onCreated }: { onCreated: (slug: string) => void }) {
  const [f, setF] = useState({ title: "", venue: "", starts_on: "", ends_on: "" });
  const [msg, setMsg] = useState<string | null>(null);
  const create = async () => {
    if (!f.title.trim() || !f.starts_on) { setMsg("A title and a first day are needed."); return; }
    const { data, error } = await supabase.rpc("create_competition", {
      p_title: f.title, p_venue: f.venue, p_starts_on: f.starts_on, p_ends_on: f.ends_on || f.starts_on,
    });
    if (error) setMsg(errText(error)); else onCreated(data as string);
  };
  return (
    <Panel title="New competition">
      <div className="grid sm:grid-cols-2 gap-4">
        <div><label className={labelCls}>Title</label><input className="fai-input w-full" value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} /></div>
        <div><label className={labelCls}>Venue</label><input className="fai-input w-full" value={f.venue} onChange={(e) => setF({ ...f, venue: e.target.value })} /></div>
        <div><label className={labelCls}>First day</label><input type="date" className="fai-input w-full" value={f.starts_on} onChange={(e) => setF({ ...f, starts_on: e.target.value })} /></div>
        <div><label className={labelCls}>Last day</label><input type="date" className="fai-input w-full" value={f.ends_on} onChange={(e) => setF({ ...f, ends_on: e.target.value })} /></div>
      </div>
      <button onClick={create} className="btn-primary text-sm py-2.5 px-5 mt-5">Create</button>
      <p className="font-body text-xs text-on-surface-variant mt-3">The link gets a random ending so it cannot be guessed. You become its organiser.</p>
      <Msg text={msg} />
    </Panel>
  );
}
