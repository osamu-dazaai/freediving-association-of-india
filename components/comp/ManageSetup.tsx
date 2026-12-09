"use client";

import { useState } from "react";
import { supabase } from "@/lib/supabaseClient";
import { labelCls, Msg, Panel, smallBtn, smallBtnStyle } from "@/components/comp/CompShell";
import {
  DISCIPLINE_NAMES, DISCIPLINES, errText, fmtDateTime, fromIstInput, kindOf, toIstInput,
  type CompPublic, type CompSession, type Discipline,
} from "@/lib/competition";

/** Competition settings and its sessions (one discipline each). */
export default function ManageSetup({ comp, onChange }: { comp: CompPublic; onChange: () => void }) {
  const [editing, setEditing] = useState<CompSession | "new" | null>(null);
  return (
    <>
      <Settings comp={comp} onChange={onChange} />
      <Panel title="Sessions" right={<button className={smallBtn} style={smallBtnStyle} onClick={() => setEditing("new")}>+ Add session</button>}>
        {comp.sessions.length === 0 && <p className="font-body text-sm text-on-surface-variant">Add one session per discipline per day.</p>}
        {comp.sessions.map((s) => (
          <div key={s.id} className="flex flex-wrap items-center justify-between gap-3 py-3" style={{ borderTop: "1px solid rgba(var(--fai-accent-rgb),0.08)" }}>
            <div>
              <p className="font-body text-on-surface font-medium">{s.discipline} · {s.label || DISCIPLINE_NAMES[s.discipline]}</p>
              <p className="font-body text-xs text-on-surface-variant">
                Starts {fmtDateTime(s.starts_at)} · APs close {fmtDateTime(s.ap_deadline)} · {s.lanes} {kindOf(s.discipline) === "depth" ? "line" : "lane"}{s.lanes > 1 ? "s" : ""} · every {Math.round(s.ot_interval_seconds / 60 * 10) / 10} min
              </p>
            </div>
            <div className="flex gap-2">
              <button className={smallBtn} style={smallBtnStyle} disabled={!!s.publish_at} title={s.publish_at ? "Unpublish the start list to edit" : ""} onClick={() => setEditing(s)}>Edit</button>
              <DeleteSession s={s} onChange={onChange} />
            </div>
          </div>
        ))}
        {editing && <SessionForm comp={comp} s={editing === "new" ? null : editing} onClose={() => setEditing(null)} onSaved={() => { setEditing(null); onChange(); }} />}
      </Panel>
    </>
  );
}

function Settings({ comp, onChange }: { comp: CompPublic; onChange: () => void }) {
  const [f, setF] = useState({
    title: comp.title, venue: comp.venue, starts_on: comp.starts_on, ends_on: comp.ends_on,
    start_order: comp.start_order, margin: String(comp.depth_ap_margin), entries_open: comp.entries_open,
  });
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const save = async () => {
    const { error } = await supabase.rpc("update_competition", {
      p_comp: comp.id, p_title: f.title, p_venue: f.venue, p_starts_on: f.starts_on, p_ends_on: f.ends_on,
      p_start_order: f.start_order, p_depth_ap_margin: Number(f.margin), p_entries_open: f.entries_open,
    });
    setMsg(error ? { ok: false, text: errText(error) } : { ok: true, text: "Saved." });
    if (!error) onChange();
  };
  const link = typeof window !== "undefined" ? `${window.location.origin}/comp/${comp.slug}` : "";

  return (
    <Panel title="Competition">
      <div className="grid sm:grid-cols-2 gap-4">
        <div><label className={labelCls}>Title</label><input className="fai-input w-full" value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} /></div>
        <div><label className={labelCls}>Venue</label><input className="fai-input w-full" value={f.venue} onChange={(e) => setF({ ...f, venue: e.target.value })} /></div>
        <div><label className={labelCls}>First day</label><input type="date" className="fai-input w-full" value={f.starts_on} onChange={(e) => setF({ ...f, starts_on: e.target.value })} /></div>
        <div><label className={labelCls}>Last day</label><input type="date" className="fai-input w-full" value={f.ends_on} onChange={(e) => setF({ ...f, ends_on: e.target.value })} /></div>
        <div>
          <label className={labelCls}>Start order (rule 4.3.10)</label>
          <select className="fai-input w-full" value={f.start_order} onChange={(e) => setF({ ...f, start_order: e.target.value as CompPublic["start_order"] })}>
            <option value="ap_asc">By AP, smallest first</option>
            <option value="ap_desc">By AP, largest first</option>
            <option value="draw">By draw</option>
          </select>
        </div>
        <div>
          <label className={labelCls}>Depth AP limit, metres past a recent dive (0–5)</label>
          <input type="number" min={0} max={5} step={1} className="fai-input w-full" value={f.margin} onChange={(e) => setF({ ...f, margin: e.target.value })} />
        </div>
        <label className="flex items-center gap-2 font-body text-sm text-on-surface sm:col-span-2">
          <input type="checkbox" checked={f.entries_open} onChange={(e) => setF({ ...f, entries_open: e.target.checked })} />
          Entries open: athletes with the link can enter themselves
        </label>
      </div>
      <button onClick={save} className="btn-primary text-sm py-2.5 px-5 mt-5">Save</button>
      <Msg ok={msg?.ok} text={msg?.text ?? null} />
      <p className="font-body text-xs text-on-surface-variant mt-5">
        The competition link is not listed or indexed anywhere: share it directly. Athletes enter at <span className="text-on-surface break-all">{link}/me</span>
      </p>
    </Panel>
  );
}

function DeleteSession({ s, onChange }: { s: CompSession; onChange: () => void }) {
  const [err, setErr] = useState<string | null>(null);
  const del = async () => {
    if (!confirm(`Delete the ${s.discipline} session, with its APs and start list?`)) return;
    const { error } = await supabase.rpc("delete_comp_session", { p_session: s.id });
    if (error) setErr(errText(error)); else onChange();
  };
  return (
    <>
      <button className={smallBtn} style={{ color: "#ff716c", border: "1px solid rgba(255,113,108,0.35)" }} onClick={del}>Delete</button>
      {err && <span className="text-xs" style={{ color: "#ff716c" }}>{err}</span>}
    </>
  );
}

function defaultDeadline(startsAt: string): string {
  // The evening before, 18:00 IST.
  const day = startsAt.slice(0, 10);
  const d = new Date(`${day}T18:00:00+05:30`);
  d.setUTCDate(d.getUTCDate() - 1);
  return toIstInput(d.toISOString());
}

function SessionForm({ comp, s, onClose, onSaved }: { comp: CompPublic; s: CompSession | null; onClose: () => void; onSaved: () => void }) {
  const firstStart = `${comp.starts_on}T09:00`;
  const [f, setF] = useState({
    discipline: (s?.discipline ?? "STA") as Discipline,
    label: s?.label ?? "",
    starts_at: s ? toIstInput(s.starts_at) : firstStart,
    ap_deadline: s ? toIstInput(s.ap_deadline) : defaultDeadline(firstStart),
    interval_min: s ? String(s.ot_interval_seconds / 60) : "7",
    lanes: s ? String(s.lanes) : "2",
    break_every: s ? String(s.break_every_minutes) : "120",
    break_minutes: s ? String(s.break_minutes) : "15",
  });
  const [msg, setMsg] = useState<string | null>(null);

  const save = async () => {
    const startsAt = fromIstInput(f.starts_at);
    const deadline = fromIstInput(f.ap_deadline);
    if (!startsAt || !deadline) { setMsg("Set the start and the AP deadline."); return; }
    const { error } = await supabase.rpc("save_comp_session", {
      p_comp: comp.id, p_session: s?.id ?? null, p_discipline: f.discipline, p_label: f.label,
      p_starts_at: startsAt, p_ap_deadline: deadline, p_interval: Math.round(Number(f.interval_min) * 60),
      p_lanes: Number(f.lanes), p_break_every: Number(f.break_every), p_break_minutes: Number(f.break_minutes),
    });
    if (error) setMsg(errText(error)); else onSaved();
  };

  return (
    <div className="mt-4 p-4" style={{ border: "1px solid rgba(var(--fai-accent-rgb),0.3)" }}>
      <p className="font-label text-xs uppercase tracking-widest mb-3" style={{ color: "var(--fai-accent)" }}>{s ? "Edit session" : "New session"}</p>
      <div className="grid sm:grid-cols-3 gap-4">
        <div>
          <label className={labelCls}>Discipline</label>
          <select className="fai-input w-full" value={f.discipline} onChange={(e) => setF({ ...f, discipline: e.target.value as Discipline })}>
            {DISCIPLINES.map((d) => <option key={d} value={d}>{d} · {DISCIPLINE_NAMES[d]}</option>)}
          </select>
        </div>
        <div><label className={labelCls}>Label (optional)</label><input className="fai-input w-full" placeholder="e.g. Day 1" value={f.label} onChange={(e) => setF({ ...f, label: e.target.value })} /></div>
        <div>
          <label className={labelCls}>{kindOf(f.discipline) === "depth" ? "Competition lines" : "Lanes"} side by side</label>
          <input type="number" min={1} max={20} className="fai-input w-full" value={f.lanes} onChange={(e) => setF({ ...f, lanes: e.target.value })} />
        </div>
        <div>
          <label className={labelCls}>First OT (IST)</label>
          <input type="datetime-local" className="fai-input w-full" value={f.starts_at}
            onChange={(e) => setF({ ...f, starts_at: e.target.value, ap_deadline: s ? f.ap_deadline : defaultDeadline(e.target.value) })} />
        </div>
        <div><label className={labelCls}>AP deadline (IST)</label><input type="datetime-local" className="fai-input w-full" value={f.ap_deadline} onChange={(e) => setF({ ...f, ap_deadline: e.target.value })} /></div>
        <div><label className={labelCls}>Minutes between OTs</label><input type="number" min={1} max={60} step={0.5} className="fai-input w-full" value={f.interval_min} onChange={(e) => setF({ ...f, interval_min: e.target.value })} /></div>
        <div><label className={labelCls}>Break at least every (min)</label><input type="number" min={30} max={120} className="fai-input w-full" value={f.break_every} onChange={(e) => setF({ ...f, break_every: e.target.value })} /></div>
        <div><label className={labelCls}>Break length (min)</label><input type="number" min={0} max={120} className="fai-input w-full" value={f.break_minutes} onChange={(e) => setF({ ...f, break_minutes: e.target.value })} /></div>
      </div>
      <p className="font-body text-xs text-on-surface-variant mt-3">AIDA asks for a break at least every two hours (4.2.15) and recommends three minutes in the competition zone before each OT (4.2.10).</p>
      <div className="flex gap-3 mt-4">
        <button onClick={save} className="btn-primary text-sm py-2.5 px-5">Save session</button>
        <button onClick={onClose} className="btn-outline text-sm py-2.5 px-5">Cancel</button>
      </div>
      <Msg text={msg} />
    </div>
  );
}
