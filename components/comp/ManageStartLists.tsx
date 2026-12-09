"use client";

import { useState } from "react";
import { supabase } from "@/lib/supabaseClient";
import { labelCls, Msg, Panel, smallBtn, smallBtnStyle } from "@/components/comp/CompShell";
import {
  DISCIPLINE_NAMES, errText, fmtDateTime, fmtTime, formatPerf, fromIstInput, kindOf, parsePerf,
  perfPlaceholder, toIstInput, type ApRow, type CompPublic, type CompSession, type Entry,
} from "@/lib/competition";

export interface StartAdmin { session_id: string; entry_id: string; lane: number; ot: string }
interface Props {
  comp: CompPublic; entries: Entry[]; aps: ApRow[]; starts: StartAdmin[]; judgedCount: Record<string, number>;
  now: number; onChange: () => void;
}

/** Per session: the sealed APs, the generated start list, publication and results. */
export default function ManageStartLists(p: Props) {
  if (p.comp.sessions.length === 0) return <Panel><p className="font-body text-sm text-on-surface-variant">Add a session first.</p></Panel>;
  return <>{p.comp.sessions.map((s) => <SessionAdmin key={s.id} s={s} {...p} />)}</>;
}

function SessionAdmin({ s, comp, entries, aps, starts, judgedCount, now, onChange }: Props & { s: CompSession }) {
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [schedule, setSchedule] = useState(toIstInput(s.ap_deadline));
  const sAps = aps.filter((a) => a.session_id === s.id);
  const sStarts = starts.filter((x) => x.session_id === s.id).sort((a, b) => a.ot.localeCompare(b.ot) || a.lane - b.lane);
  const byId = new Map(entries.map((e) => [e.id, e]));
  const apOf = new Map(sAps.map((a) => [a.entry_id, a]));
  const deadlinePassed = now >= new Date(s.ap_deadline).getTime();
  const notCleared = sAps.filter((a) => byId.get(a.entry_id)?.status !== "cleared");
  const judged = judgedCount[s.id] ?? 0;

  const call = async (fn: string, args: Record<string, unknown>, ok: string) => {
    const { data, error } = await supabase.rpc(fn, args);
    setMsg(error ? { ok: false, text: errText(error) } : { ok: true, text: ok.replace("{n}", String(data ?? "")) });
    if (!error) onChange();
  };

  const status = s.results_final_at ? "Results final"
    : s.results_posted_at ? `Results posted ${fmtTime(s.results_posted_at)}; protests until ${fmtTime(new Date(new Date(s.results_posted_at).getTime() + 15 * 60_000).toISOString())}`
    : s.publish_at ? (s.published ? `Start list published ${fmtDateTime(s.publish_at)}` : `Start list scheduled for ${fmtDateTime(s.publish_at)}`)
    : deadlinePassed ? "AP deadline passed: build and publish the start list" : `APs open until ${fmtDateTime(s.ap_deadline)}`;

  return (
    <Panel title={`${s.discipline} · ${s.label || DISCIPLINE_NAMES[s.discipline]}`} right={<span className="font-label text-[10px] uppercase tracking-widest" style={{ color: "var(--fai-accent)" }}>{status}</span>}>
      <h3 className={labelCls}>Announced performances · sealed until publication · {sAps.length} in</h3>
      <div className="overflow-x-auto mb-3">
        <table className="w-full">
          <tbody>
            {entries.filter((e) => e.status !== "withdrawn").map((e) => {
              const a = apOf.get(e.id);
              return (
                <tr key={e.id} style={{ borderTop: "1px solid rgba(var(--fai-accent-rgb),0.06)" }}>
                  <td className="font-body text-sm text-on-surface py-1.5 pr-3">{e.name}{e.status !== "cleared" && <span className="text-xs ml-2" style={{ color: "#f5c84c" }}>not cleared</span>}</td>
                  <td className="font-body text-sm text-on-surface py-1.5 pr-3">{a ? formatPerf(s.discipline, a.ap) : <span className="text-on-surface-variant">—</span>}</td>
                  <td className="font-body text-xs text-on-surface-variant py-1.5 pr-3">
                    {a?.pb ? `PB ${formatPerf(s.discipline, a.pb)}` : ""}{a?.recent_best ? ` · recent ${a.recent_best} m` : ""}
                  </td>
                  <td className="py-1.5 text-right">{!s.publish_at && <RelayAp s={s} entry={e} current={a ?? null} onChange={onChange} />}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      {notCleared.length > 0 && <p className="font-body text-xs mb-3" style={{ color: "#f5c84c" }}>{notCleared.length} athlete(s) with an AP are not cleared and will be left off the start list.</p>}

      {!s.publish_at && (
        <div className="flex flex-wrap gap-3 items-center mb-4">
          <button className="btn-primary text-sm py-2.5 px-5" onClick={() => {
            if (sStarts.length && !confirm("Rebuild the start list? Hand edits will be lost.")) return;
            void call("generate_start_list", { p_session: s.id }, "Start list built: {n} athletes.");
          }}>{sStarts.length ? "Rebuild start list" : "Build start list"}</button>
          {!deadlinePassed && <span className="font-body text-xs text-on-surface-variant">You can build it now to preview; athletes can still change APs until the deadline.</span>}
        </div>
      )}

      {sStarts.length > 0 && (
        <div className="overflow-x-auto mb-4">
          <h3 className={labelCls}>Start list</h3>
          <table className="w-full">
            <tbody>
              {sStarts.map((x) => (
                <StartRowEdit key={x.entry_id} s={s} x={x} name={byId.get(x.entry_id)?.name ?? "?"} ap={apOf.get(x.entry_id)?.ap ?? null} locked={!!s.publish_at} onChange={onChange} />
              ))}
            </tbody>
          </table>
        </div>
      )}

      {sStarts.length > 0 && !s.publish_at && (
        <div className="flex flex-wrap gap-3 items-end">
          <button className="btn-primary text-sm py-2.5 px-5" onClick={() => call("publish_start_list", { p_session: s.id, p_at: new Date().toISOString() }, "Published.")}>Publish now</button>
          <div>
            <label className={labelCls}>Or publish automatically at (IST)</label>
            <input type="datetime-local" className="fai-input" value={schedule} onChange={(e) => setSchedule(e.target.value)} />
          </div>
          <button className="btn-outline text-sm py-2.5 px-5" onClick={() => call("publish_start_list", { p_session: s.id, p_at: fromIstInput(schedule) }, "Scheduled.")}>Schedule</button>
        </div>
      )}

      {s.publish_at && !s.results_posted_at && (
        <div className="flex flex-wrap gap-3 items-center">
          {judged === 0 && <button className={smallBtn} style={smallBtnStyle} onClick={() => call("publish_start_list", { p_session: s.id, p_at: null }, "Unpublished.")}>Unpublish</button>}
          {s.published && <ShareText comp={comp} s={s} rows={sStarts.map((x) => ({ ...x, name: byId.get(x.entry_id)?.name ?? "?", ap: apOf.get(x.entry_id)?.ap ?? 0 }))} />}
          <span className="font-body text-sm text-on-surface-variant">{judged} of {sStarts.length} judged</span>
          {judged > 0 && <button className="btn-primary text-sm py-2 px-4" onClick={() => {
            if (judged < sStarts.length && !confirm(`Only ${judged} of ${sStarts.length} are judged. Post results anyway?`)) return;
            void call("post_comp_results", { p_session: s.id }, "Results posted; the 15-minute protest window is open.");
          }}>Post provisional results</button>}
        </div>
      )}
      {s.results_posted_at && !s.results_final_at && (
        <button className="btn-primary text-sm py-2 px-4" onClick={() => call("finalise_comp_results", { p_session: s.id }, "Results are final.")}>Make results final</button>
      )}
      {msg && <Msg ok={msg.ok} text={msg.text} />}
    </Panel>
  );
}

function RelayAp({ s, entry, current, onChange }: { s: CompSession; entry: Entry; current: ApRow | null; onChange: () => void }) {
  const [open, setOpen] = useState(false);
  const [v, setV] = useState("");
  const [recent, setRecent] = useState("");
  const [err, setErr] = useState<string | null>(null);
  if (!open) return <button className={smallBtn} style={smallBtnStyle} onClick={() => setOpen(true)}>{current ? "Change" : "Enter AP"}</button>;
  const save = async (withdraw: boolean) => {
    const ap = withdraw ? null : parsePerf(s.discipline, v);
    if (!withdraw && ap === null) { setErr(`AP as ${perfPlaceholder(s.discipline)}`); return; }
    const { error } = await supabase.rpc("submit_ap", {
      p_session: s.id, p_entry: entry.id, p_ap: ap, p_pb: current?.pb ?? null,
      p_recent_best: kindOf(s.discipline) === "depth" ? (parsePerf(s.discipline, recent) ?? current?.recent_best ?? null) : null,
    });
    if (error) { setErr(errText(error)); return; }
    setOpen(false); onChange();
  };
  return (
    <span className="inline-flex flex-wrap items-center gap-2 justify-end">
      <input className="fai-input w-28 py-1 text-sm" placeholder={perfPlaceholder(s.discipline)} value={v} onChange={(e) => setV(e.target.value)} />
      {kindOf(s.discipline) === "depth" && <input className="fai-input w-24 py-1 text-sm" placeholder="recent m" value={recent} onChange={(e) => setRecent(e.target.value)} />}
      <button className={smallBtn} style={smallBtnStyle} onClick={() => save(false)}>Save</button>
      {current && <button className={smallBtn} style={{ color: "#ff716c", border: "1px solid rgba(255,113,108,0.35)" }} onClick={() => save(true)}>Remove</button>}
      {err && <span className="text-xs" style={{ color: "#ff716c" }}>{err}</span>}
    </span>
  );
}

function StartRowEdit({ s, x, name, ap, locked, onChange }: { s: CompSession; x: StartAdmin; name: string; ap: number | null; locked: boolean; onChange: () => void }) {
  const [lane, setLane] = useState(String(x.lane));
  const [ot, setOt] = useState(toIstInput(x.ot));
  const [err, setErr] = useState<string | null>(null);
  const dirty = lane !== String(x.lane) || ot !== toIstInput(x.ot);
  const save = async () => {
    const { error } = await supabase.rpc("set_comp_start", { p_session: s.id, p_entry: x.entry_id, p_lane: Number(lane), p_ot: fromIstInput(ot) });
    if (error) setErr(errText(error)); else { setErr(null); onChange(); }
  };
  return (
    <tr style={{ borderTop: "1px solid rgba(var(--fai-accent-rgb),0.06)" }}>
      <td className="py-1.5 pr-3">
        {locked ? <span className="font-body text-sm font-semibold text-on-surface">{fmtTime(x.ot)}</span>
          : <input type="datetime-local" className="fai-input py-1 text-sm" value={ot} onChange={(e) => setOt(e.target.value)} />}
      </td>
      <td className="py-1.5 pr-3">
        {locked ? <span className="font-body text-sm text-on-surface">{kindOf(s.discipline) === "depth" ? "Line" : "Lane"} {x.lane}</span>
          : <input type="number" min={1} max={20} className="fai-input w-16 py-1 text-sm" value={lane} onChange={(e) => setLane(e.target.value)} />}
      </td>
      <td className="font-body text-sm text-on-surface py-1.5 pr-3">{name}</td>
      <td className="font-body text-sm text-on-surface py-1.5 pr-3">{formatPerf(s.discipline, ap)}</td>
      <td className="py-1.5 text-right">
        {dirty && !locked && <button className={smallBtn} style={smallBtnStyle} onClick={save}>Save</button>}
        {err && <span className="text-xs ml-2" style={{ color: "#ff716c" }}>{err}</span>}
      </td>
    </tr>
  );
}

/** Plain text of the start list, for pasting into a WhatsApp group. */
function ShareText({ comp, s, rows }: { comp: CompPublic; s: CompSession; rows: (StartAdmin & { name: string; ap: number })[] }) {
  const [copied, setCopied] = useState(false);
  const text = [
    `*${comp.title}: ${s.discipline} start list*`,
    `${fmtDateTime(s.starts_at)} (IST)`,
    "",
    ...rows.map((r) => `${fmtTime(r.ot)}  ${kindOf(s.discipline) === "depth" ? "L" : "Lane "}${r.lane}  ${r.name}  AP ${formatPerf(s.discipline, r.ap)}`),
    "",
    "Report 60 min before your OT. Warm-up opens 45 min before.",
    `${typeof window !== "undefined" ? window.location.origin : ""}/comp/${comp.slug}`,
  ].join("\n");
  return (
    <button className={smallBtn} style={smallBtnStyle} onClick={async () => { await navigator.clipboard.writeText(text); setCopied(true); setTimeout(() => setCopied(false), 2000); }}>
      {copied ? "Copied" : "Copy for WhatsApp"}
    </button>
  );
}
