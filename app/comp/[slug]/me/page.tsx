"use client";

import Link from "next/link";
import { use, useCallback, useEffect, useState } from "react";
import CompShell, { Card, labelCls, Msg, Panel } from "@/components/comp/CompShell";
import { useComp, useNow } from "@/components/comp/useComp";
import { useAuth } from "@/context/AuthContext";
import { rememberReturn } from "@/lib/returnTo";
import { supabase, isSupabaseConfigured } from "@/lib/supabaseClient";
import {
  DISCIPLINE_NAMES, errText, fmtDateTime, fmtTime, formatPerf, kindOf, parsePerf, perfPlaceholder,
  type ApRow, type CompSession, type Entry, type Protest,
} from "@/lib/competition";

interface MyStart { session_id: string; lane: number; ot: string }
interface MyResult { session_id: string; rp: number | null; card: "white" | "yellow" | "red"; points: number; penalties: string[]; dq: string | null }

/** The signed-in athlete: enter, announce sealed APs, see OTs, results, protest. */
export default function MyEntryPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = use(params);
  const d = useComp(slug);
  const { user, loading: authLoading } = useAuth();
  const now = useNow(30_000);
  const [entry, setEntry] = useState<Entry | null>(null);
  const [aps, setAps] = useState<ApRow[]>([]);
  const [starts, setStarts] = useState<MyStart[]>([]);
  const [results, setResults] = useState<MyResult[]>([]);
  const [protests, setProtests] = useState<Protest[]>([]);
  const [loaded, setLoaded] = useState(false);

  const load = useCallback(async () => {
    if (!isSupabaseConfigured || !user || !d.comp) return;
    const { data: e } = await supabase.from("competition_entries").select("*")
      .eq("competition_id", d.comp.id).eq("user_id", user.id).maybeSingle();
    setEntry(e as Entry | null);
    if (e) {
      const [a, s, r, p] = await Promise.all([
        supabase.from("competition_aps").select("*").eq("entry_id", e.id),
        supabase.from("competition_starts").select("session_id, lane, ot").eq("entry_id", e.id),
        supabase.from("competition_results").select("session_id, rp, card, points, penalties, dq").eq("entry_id", e.id),
        supabase.from("competition_protests").select("*").eq("entry_id", e.id).order("filed_at"),
      ]);
      setAps((a.data as ApRow[]) ?? []);
      setStarts((s.data as MyStart[]) ?? []);
      setResults((r.data as MyResult[]) ?? []);
      setProtests((p.data as Protest[]) ?? []);
    }
    setLoaded(true);
  }, [user, d.comp]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- loads remote data
    void load();
  }, [load]);

  return (
    <CompShell comp={d.comp} tab="me" loading={d.loading || authLoading} notFound={d.notFound} error={d.error}>
      {!user ? (
        <Panel title="Sign in to take part">
          <p className="font-body text-sm text-on-surface-variant mb-4">
            Athletes enter and announce their performances here with their FAI account.
          </p>
          <div className="flex gap-3">
            <Link href="/login" onClick={() => rememberReturn(`/comp/${slug}/me`)} className="btn-primary text-sm py-2.5 px-5">Sign in</Link>
            <Link href="/signup" onClick={() => rememberReturn(`/comp/${slug}/me`)} className="btn-outline text-sm py-2.5 px-5">Create account</Link>
          </div>
        </Panel>
      ) : !loaded ? null : !entry ? (
        <EnterForm slug={slug} open={!!d.comp?.entries_open} defaultName={(user.user_metadata?.full_name as string) ?? ""} onDone={load} />
      ) : (
        <>
          <EntryStatus entry={entry} />
          {d.comp?.sessions.map((s) => (
            <SessionCard
              key={s.id} s={s} entry={entry} margin={d.comp!.depth_ap_margin} now={now}
              ap={aps.find((a) => a.session_id === s.id) ?? null}
              start={starts.find((x) => x.session_id === s.id) ?? null}
              result={results.find((x) => x.session_id === s.id) ?? null}
              protests={protests.filter((x) => x.session_id === s.id)}
              onChange={load}
            />
          ))}
        </>
      )}
    </CompShell>
  );
}

function EnterForm({ slug, open, defaultName, onDone }: { slug: string; open: boolean; defaultName: string; onDone: () => void }) {
  const [name, setName] = useState(defaultName);
  const [gender, setGender] = useState<"F" | "M" | "">("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  if (!open) return <Panel><p className="font-body text-on-surface-variant">Entries are closed. Contact the organiser.</p></Panel>;

  const submit = async () => {
    if (!gender) { setMsg("Choose the category you compete in."); return; }
    setBusy(true);
    const { error } = await supabase.rpc("enter_competition", { p_slug: slug, p_name: name, p_gender: gender });
    setBusy(false);
    if (error) { setMsg(errText(error)); return; }
    onDone();
  };

  return (
    <Panel title="Enter this competition">
      <div className="grid sm:grid-cols-2 gap-4 max-w-xl">
        <div><label className={labelCls}>Name as it should appear</label><input className="fai-input w-full" value={name} onChange={(e) => setName(e.target.value)} /></div>
        <div>
          <label className={labelCls}>Category</label>
          <select className="fai-input w-full" value={gender} onChange={(e) => setGender(e.target.value as "F" | "M" | "")}>
            <option value="">Choose…</option><option value="F">Women</option><option value="M">Men</option>
          </select>
        </div>
      </div>
      <button onClick={submit} disabled={busy || name.trim().length < 2} className="btn-primary text-sm py-2.5 px-5 mt-5 disabled:opacity-50">Enter</button>
      <Msg text={msg} />
    </Panel>
  );
}

function EntryStatus({ entry }: { entry: Entry }) {
  if (entry.status === "cleared") {
    return <Panel><p className="font-body text-sm" style={{ color: "var(--fai-accent)" }}>You are cleared to compete, {entry.name}.</p></Panel>;
  }
  if (entry.status === "withdrawn") {
    return <Panel><p className="font-body text-sm" style={{ color: "#ff716c" }}>Your entry is withdrawn. Contact the organiser.</p></Panel>;
  }
  return (
    <Panel title="Registration: bring these">
      <p className="font-body text-sm text-on-surface-variant mb-3">
        The organiser checks your documents in person before clearing you to compete (AIDA rule 4.1.3). You can announce APs meanwhile,
        but only cleared athletes go on the start list.
      </p>
      <ul className="font-body text-sm text-on-surface list-disc pl-5 space-y-1">
        <li>Proof of membership of an AIDA National</li>
        <li>A signed medical certificate for freediving, less than one year old, in English</li>
        <li>The AIDA competition form, signed by a witness who is not on the jury</li>
        <li>Passport or national ID; if you are 16 or 17, written parental consent in English</li>
        <li>A list of any medication you are taking, for the jury and the event medic</li>
      </ul>
    </Panel>
  );
}

function SessionCard({ s, entry, margin, now, ap, start, result, protests, onChange }: {
  s: CompSession; entry: Entry; margin: number; now: number; ap: ApRow | null; start: MyStart | null;
  result: MyResult | null; protests: Protest[]; onChange: () => void;
}) {
  const depth = kindOf(s.discipline) === "depth";
  const open = !s.publish_at && now < new Date(s.ap_deadline).getTime() && entry.status !== "withdrawn";
  const fmt = (v: number | null) => (v === null ? "" : kindOf(s.discipline) === "static" ? formatPerf(s.discipline, v) : String(v));
  const [apIn, setApIn] = useState(fmt(ap?.ap ?? null));
  const [pbIn, setPbIn] = useState(fmt(ap?.pb ?? null));
  const [recentIn, setRecentIn] = useState(ap?.recent_best ? String(ap.recent_best) : "");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  const save = async (withdraw = false) => {
    const apV = withdraw ? null : parsePerf(s.discipline, apIn);
    if (!withdraw && apV === null) { setMsg({ ok: false, text: `Enter your AP as ${perfPlaceholder(s.discipline)}.` }); return; }
    setBusy(true);
    const { error } = await supabase.rpc("submit_ap", {
      p_session: s.id, p_entry: entry.id, p_ap: apV,
      p_pb: withdraw ? null : parsePerf(s.discipline, pbIn),
      p_recent_best: withdraw || !depth ? null : parsePerf(s.discipline, recentIn),
    });
    setBusy(false);
    setMsg(error ? { ok: false, text: errText(error) } : { ok: true, text: withdraw ? "AP withdrawn." : "Saved. Only you, the organisers and the jury can see it until the start list is published." });
    if (!error) onChange();
  };

  return (
    <Panel title={`${s.discipline} · ${s.label || DISCIPLINE_NAMES[s.discipline]}`}>
      <p className="font-body text-sm text-on-surface-variant mb-4">
        Starts {fmtDateTime(s.starts_at)} · APs close {fmtDateTime(s.ap_deadline)}
      </p>

      {start && s.published && (
        <div className="mb-4 p-4" style={{ background: "rgba(var(--fai-accent-rgb),0.08)", border: "1px solid rgba(var(--fai-accent-rgb),0.3)" }}>
          <p className="font-label text-[10px] uppercase tracking-widest text-on-surface-variant">Your official top</p>
          <p className="font-headline text-3xl font-bold text-on-surface">{fmtTime(start.ot)} <span className="text-base font-body text-on-surface-variant">{depth ? "line" : "lane"} {start.lane}</span></p>
          <p className="font-body text-xs text-on-surface-variant mt-1">
            Report by {fmtTime(new Date(new Date(start.ot).getTime() - 60 * 60_000).toISOString())} · warm-up zone from {fmtTime(new Date(new Date(start.ot).getTime() - 45 * 60_000).toISOString())}
          </p>
        </div>
      )}

      {open ? (
        <div className="grid sm:grid-cols-3 gap-4 max-w-2xl">
          <div><label className={labelCls}>Announced performance</label><input className="fai-input w-full" placeholder={perfPlaceholder(s.discipline)} value={apIn} onChange={(e) => setApIn(e.target.value)} /></div>
          <div><label className={labelCls}>Personal best (optional)</label><input className="fai-input w-full" placeholder={perfPlaceholder(s.discipline)} value={pbIn} onChange={(e) => setPbIn(e.target.value)} /></div>
          {depth && (
            <div>
              <label className={labelCls}>Deepest dive, last 3 months</label>
              <input className="fai-input w-full" placeholder="metres" value={recentIn} onChange={(e) => setRecentIn(e.target.value)} />
            </div>
          )}
          {depth && <p className="sm:col-span-3 font-body text-xs text-on-surface-variant">Your AP can be at most {margin} m deeper than that dive (rule 5.2.1).</p>}
          <div className="sm:col-span-3 flex gap-3">
            <button onClick={() => save()} disabled={busy} className="btn-primary text-sm py-2.5 px-5 disabled:opacity-50">{ap ? "Update AP" : "Announce"}</button>
            {ap && <button onClick={() => save(true)} disabled={busy} className="btn-outline text-sm py-2.5 px-5">Withdraw</button>}
          </div>
        </div>
      ) : (
        <p className="font-body text-sm text-on-surface">
          {ap ? <>Your AP: <strong>{formatPerf(s.discipline, ap.ap)}</strong></> : "You did not announce a performance for this session."}
          {!s.publish_at && !ap && " The deadline has passed; only the organiser can add one now."}
        </p>
      )}
      {msg && <Msg ok={msg.ok} text={msg.text} />}

      {result && <MyResultBox s={s} now={now} entry={entry} result={result} protests={protests} onChange={onChange} />}
    </Panel>
  );
}

function MyResultBox({ s, now, entry, result, protests, onChange }: { s: CompSession; now: number; entry: Entry; result: MyResult; protests: Protest[]; onChange: () => void }) {
  const [reason, setReason] = useState("");
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const windowOpen = !s.results_final_at
    && (!s.results_posted_at || now < new Date(s.results_posted_at).getTime() + 15 * 60_000);

  const file = async () => {
    const { error } = await supabase.rpc("file_comp_protest", { p_session: s.id, p_entry: entry.id, p_reason: reason });
    setMsg(error ? { ok: false, text: errText(error) } : { ok: true, text: "Protest filed. Pay the protest fee to a jury member; it is refunded if the jury rules for you." });
    if (!error) { setReason(""); onChange(); }
  };

  return (
    <div className="mt-5 pt-4" style={{ borderTop: "1px solid rgba(var(--fai-accent-rgb),0.12)" }}>
      <p className="font-label text-[10px] uppercase tracking-widest text-on-surface-variant mb-1">Your result {s.results_final_at ? "(final)" : "(provisional)"}</p>
      <p className="font-body text-on-surface flex items-center gap-3">
        <Card card={result.card} />
        <span>{result.dq ?? formatPerf(s.discipline, result.rp)}</span>
        <span className="font-semibold">{Number(result.points).toFixed(1)} pts</span>
        {result.penalties.length > 0 && <span className="text-xs text-on-surface-variant">{result.penalties.join(", ")}</span>}
      </p>
      {protests.map((p) => (
        <p key={p.id} className="font-body text-xs text-on-surface-variant mt-2">
          Protest filed {fmtTime(p.filed_at)}: {p.decision ? `${p.decision}${p.decision_note ? ` (${p.decision_note})` : ""}` : "awaiting the jury"}
        </p>
      ))}
      {windowOpen && (
        <div className="mt-3 max-w-xl">
          <label className={labelCls}>Protest this decision (within 15 minutes of results being posted)</label>
          <textarea className="fai-input w-full" rows={2} value={reason} onChange={(e) => setReason(e.target.value)} placeholder="What happened, and what the video will show" />
          <button onClick={file} disabled={reason.trim().length < 5} className="btn-outline text-sm py-2 px-4 mt-2 disabled:opacity-50">File protest</button>
        </div>
      )}
      {msg && <Msg ok={msg.ok} text={msg.text} />}
    </div>
  );
}
