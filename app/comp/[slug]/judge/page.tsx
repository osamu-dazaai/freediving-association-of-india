"use client";

import { use, useCallback, useEffect, useState } from "react";
import CompShell, { Card, labelCls, Msg, Panel, smallBtn, smallBtnStyle } from "@/components/comp/CompShell";
import { useJudgeQueue } from "@/components/comp/judgeQueue";
import { useComp } from "@/components/comp/useComp";
import { supabase, isSupabaseConfigured } from "@/lib/supabaseClient";
import {
  DISCIPLINE_NAMES, DQ_CODES, errText, fmtTime, formatPerf, hasRole, JURY_ROLES, kindOf, parsePerf,
  perfPlaceholder, type CompSession, type Protest, type StartRow,
} from "@/lib/competition";

interface Judged {
  entry_id: string; start_offset_s: number; rp: number | null; dq: string | null; turn_n: number; pull_n: number;
  grab_n: number; lanyard: boolean; tag_delivered: boolean; judge_note: string; points: number;
  card: "white" | "yellow" | "red"; penalties: string[];
}

/** The jury: record each performance, and decide protests. */
export default function JudgePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = use(params);
  const d = useComp(slug);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const allowed = hasRole(d.comp, JURY_ROLES);
  const canDecide = hasRole(d.comp, ["head_judge", "judge"]);
  const published = d.comp?.sessions.filter((s) => s.published) ?? [];
  const session = published.find((s) => s.id === sessionId) ?? published.find((s) => !s.results_final_at) ?? published[0] ?? null;
  const { reload } = d;

  const sid = session?.id ?? null;

  const { judged, protests, load } = useSessionJudging(sid, allowed);
  const refresh = useCallback(async () => { await reload(); await load(); }, [reload, load]);
  const queue = useJudgeQueue(refresh);


  const rows = session ? d.starts.filter((r) => r.session_id === session.id) : [];

  return (
    <CompShell comp={d.comp} tab="judge" loading={d.loading} notFound={d.notFound} error={d.error}>
      {!allowed ? (
        <Panel><p className="font-body text-on-surface-variant">Only this competition&apos;s jury can open this page.</p></Panel>
      ) : !session ? (
        <Panel><p className="font-body text-on-surface-variant">No start list has been published yet.</p></Panel>
      ) : (
        <>
          <div className="flex flex-wrap gap-2 mb-4">
            {published.map((s) => (
              <button key={s.id} onClick={() => setSessionId(s.id)} className="font-label text-[11px] uppercase tracking-wider px-3 py-2"
                style={s.id === session.id ? { color: "#060e1b", background: "var(--fai-accent)" } : { color: "#a3abbd", border: "1px solid rgba(var(--fai-accent-rgb),0.2)" }}>
                {s.discipline} {s.label}
              </button>
            ))}
          </div>
          {queue.pending > 0 && (
            <p className="mb-4 font-body text-sm" style={{ color: "#f5c84c" }}>
              {queue.pending} judgment(s) saved on this device, waiting for a connection. Keep this page open.
            </p>
          )}
          {session.results_final_at && <p className="mb-4 font-body text-sm text-on-surface-variant">Results for this session are final.</p>}
          <Panel title={`${session.discipline} · ${session.label || DISCIPLINE_NAMES[session.discipline]}`}>
            {rows.map((r) => (
              <JudgeRow key={`${r.entry_id}-${judged.find((j) => j.entry_id === r.entry_id)?.points ?? "n"}`}
                s={session} row={r} done={judged.find((j) => j.entry_id === r.entry_id) ?? null}
                locked={!!session.results_final_at} submit={queue.submit} onSaved={load} />
            ))}
          </Panel>
          {protests.length > 0 && (
            <Panel title="Protests">
              {protests.map((p) => <ProtestRow key={p.id} p={p} name={rows.find((r) => r.entry_id === p.entry_id)?.name ?? "?"} canDecide={canDecide && !session.results_final_at} onChange={load} />)}
              <p className="font-body text-xs text-on-surface-variant mt-3">If a protest is upheld, correct the result above before the session is made final. The jury answers by the event committee at the latest (11.5).</p>
            </Panel>
          )}
        </>
      )}
    </CompShell>
  );
}

/** This session's judgments and protests, re-read every 20 s. */
function useSessionJudging(sid: string | null, allowed: boolean) {
  const [judged, setJudged] = useState<Judged[]>([]);
  const [protests, setProtests] = useState<Protest[]>([]);
  const load = useCallback(async () => {
    if (!isSupabaseConfigured || !sid || !allowed) return;
    const [r, p] = await Promise.all([
      supabase.from("competition_results").select("*").eq("session_id", sid),
      supabase.from("competition_protests").select("*").eq("session_id", sid).order("filed_at"),
    ]);
    setJudged((r.data as Judged[]) ?? []);
    setProtests((p.data as Protest[]) ?? []);
  }, [sid, allowed]);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- loads remote data
    void load();
    const t = setInterval(() => void load(), 20_000);
    return () => clearInterval(t);
  }, [load]);
  return { judged, protests, load };
}

function JudgeRow({ s, row, done, locked, submit, onSaved }: {
  s: CompSession; row: StartRow; done: Judged | null; locked: boolean;
  submit: ReturnType<typeof useJudgeQueue>["submit"]; onSaved: () => void;
}) {
  const kind = kindOf(s.discipline);
  const [open, setOpen] = useState(false);
  const [f, setF] = useState({
    offset: String(done?.start_offset_s ?? 0),
    rp: done?.rp != null ? (kind === "static" ? formatPerf(s.discipline, done.rp) : String(done.rp)) : "",
    dq: done?.dq ?? "", turn: done?.turn_n ?? 0, pull: done?.pull_n ?? 0, grab: done?.grab_n ?? 0,
    lanyard: done?.lanyard ?? false, tag: done?.tag_delivered ?? false, note: done?.judge_note ?? "",
  });
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  const save = async () => {
    const rp = kind === "depth" && f.tag && !f.rp ? Number(row.ap) : parsePerf(s.discipline, f.rp);
    if (!f.dq && rp === null) { setMsg({ ok: false, text: `Enter the result (${perfPlaceholder(s.discipline)}) or a disqualification.` }); return; }
    const res = await submit({
      p_session: s.id, p_entry: row.entry_id, p_offset: Math.round(Number(f.offset) || 0), p_rp: rp,
      p_dq: f.dq || null, p_turn: f.turn, p_pull: f.pull, p_grab: f.grab, p_lanyard: f.lanyard, p_tag: f.tag, p_note: f.note,
    });
    if (res.queued) { setMsg({ ok: true, text: "No connection: saved on this device and will be sent automatically." }); return; }
    if (res.error) { setMsg({ ok: false, text: errText({ message: res.error }) }); return; }
    const j = res.data as Judged;
    setMsg({ ok: true, text: `${j.card.toUpperCase()} card · ${Number(j.points).toFixed(1)} points${j.penalties.length ? ` · ${j.penalties.join(", ")}` : ""}` });
    setOpen(false);
    onSaved();
  };

  const counter = (k: "turn" | "pull" | "grab", label: string) => (
    <div>
      <label className={labelCls}>{label}</label>
      <div className="flex items-center gap-2">
        <button className={smallBtn} style={smallBtnStyle} onClick={() => setF({ ...f, [k]: Math.max(0, f[k] - 1) })}>−</button>
        <span className="font-body text-on-surface w-6 text-center">{f[k]}</span>
        <button className={smallBtn} style={smallBtnStyle} onClick={() => setF({ ...f, [k]: f[k] + 1 })}>+</button>
      </div>
    </div>
  );

  return (
    <div className="py-3" style={{ borderTop: "1px solid rgba(var(--fai-accent-rgb),0.08)" }}>
      <button className="w-full flex items-center justify-between gap-3 text-left" onClick={() => !locked && setOpen(!open)}>
        <span className="font-body text-on-surface">
          <span className="font-semibold">{fmtTime(row.ot)}</span> · {kind === "depth" ? "L" : "Lane "}{row.lane} · {row.name}
          <span className="text-on-surface-variant"> · AP {formatPerf(s.discipline, row.ap)}</span>
        </span>
        {done ? (
          <span className="flex items-center gap-2 font-body text-sm text-on-surface">
            <Card card={done.card} />{done.dq ?? formatPerf(s.discipline, done.rp)} · {Number(done.points).toFixed(1)}
          </span>
        ) : <span className="font-label text-[10px] uppercase tracking-widest" style={{ color: "var(--fai-accent)" }}>Judge</span>}
      </button>
      {open && (
        <div className="mt-3 grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div>
            <label className={labelCls}>Start, s after OT</label>
            <input type="number" className="fai-input w-full" value={f.offset} onChange={(e) => setF({ ...f, offset: e.target.value })} />
            <p className="text-[10px] text-on-surface-variant mt-1">Negative = early{kind !== "depth" ? "; over 10 = late" : ""}</p>
          </div>
          <div>
            <label className={labelCls}>{kind === "depth" ? "Gauge reading (m)" : kind === "static" ? "Time (m:ss)" : "Distance (m)"}</label>
            <input className="fai-input w-full" placeholder={kind === "depth" && f.tag ? "not needed with tag" : perfPlaceholder(s.discipline)} value={f.rp} onChange={(e) => setF({ ...f, rp: e.target.value })} />
          </div>
          <div className="col-span-2">
            <label className={labelCls}>Disqualification (red card)</label>
            <select className="fai-input w-full" value={f.dq} onChange={(e) => setF({ ...f, dq: e.target.value })}>
              <option value="">None</option>
              {DQ_CODES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          {kind === "dynamic" && <>{counter("turn", "Turns without touch (−5)")}{counter("pull", "Pulls (−5)")}</>}
          {kind === "depth" && (
            <>
              <label className="flex items-center gap-2 font-body text-sm text-on-surface col-span-2"><input type="checkbox" checked={f.tag} onChange={(e) => setF({ ...f, tag: e.target.checked })} />Tag delivered to the judge</label>
              {s.discipline !== "FIM" && counter("grab", "Line grabs (−5)")}
              <label className="flex items-center gap-2 font-body text-sm text-on-surface"><input type="checkbox" checked={f.lanyard} onChange={(e) => setF({ ...f, lanyard: e.target.checked })} />Lanyard removed (−10)</label>
            </>
          )}
          <div className="col-span-2 sm:col-span-4"><label className={labelCls}>Note</label><input className="fai-input w-full" value={f.note} onChange={(e) => setF({ ...f, note: e.target.value })} /></div>
          <div className="col-span-2 sm:col-span-4"><button onClick={save} className="btn-primary text-sm py-2.5 px-6">Save judgment</button></div>
        </div>
      )}
      {msg && <Msg ok={msg.ok} text={msg.text} />}
    </div>
  );
}

function ProtestRow({ p, name, canDecide, onChange }: { p: Protest; name: string; canDecide: boolean; onChange: () => void }) {
  const [note, setNote] = useState(p.decision_note);
  const [fee, setFee] = useState(p.fee_paid);
  const [err, setErr] = useState<string | null>(null);
  const decide = async (decision: "upheld" | "rejected" | null) => {
    const { error } = await supabase.rpc("decide_comp_protest", { p_protest: p.id, p_decision: decision, p_note: note, p_fee_paid: fee });
    if (error) setErr(errText(error)); else onChange();
  };
  return (
    <div className="py-3" style={{ borderTop: "1px solid rgba(var(--fai-accent-rgb),0.08)" }}>
      <p className="font-body text-sm text-on-surface"><strong>{name}</strong> · filed {fmtTime(p.filed_at)} · {p.decision ? <span style={{ color: "var(--fai-accent)" }}>{p.decision}</span> : <span style={{ color: "#f5c84c" }}>undecided</span>}</p>
      <p className="font-body text-sm text-on-surface-variant mt-1">{p.reason}</p>
      {canDecide && (
        <div className="mt-2 flex flex-wrap gap-3 items-center">
          <input className="fai-input flex-1 min-w-[12rem] py-1.5 text-sm" placeholder="Decision note" value={note} onChange={(e) => setNote(e.target.value)} />
          <label className="flex items-center gap-2 font-body text-sm text-on-surface"><input type="checkbox" checked={fee} onChange={(e) => setFee(e.target.checked)} />Fee paid</label>
          <button className={smallBtn} style={smallBtnStyle} onClick={() => decide("upheld")}>Uphold</button>
          <button className={smallBtn} style={{ color: "#ff716c", border: "1px solid rgba(255,113,108,0.35)" }} onClick={() => decide("rejected")}>Reject</button>
          {p.decision && <button className={smallBtn} style={smallBtnStyle} onClick={() => decide(null)}>Reopen</button>}
        </div>
      )}
      {err && <p className="text-xs mt-1" style={{ color: "#ff716c" }}>{err}</p>}
    </div>
  );
}
