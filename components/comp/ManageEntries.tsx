"use client";

import { useState } from "react";
import { supabase } from "@/lib/supabaseClient";
import { labelCls, Msg, Panel } from "@/components/comp/CompShell";
import { errText, type CompPublic, type Entry } from "@/lib/competition";

/** Athletes: inspect documents at registration (4.1.3) and clear them to compete. */
export default function ManageEntries({ comp, entries, onChange }: { comp: CompPublic; entries: Entry[]; onChange: () => void }) {
  const counts = {
    cleared: entries.filter((e) => e.status === "cleared").length,
    pending: entries.filter((e) => e.status === "pending").length,
  };
  return (
    <>
      <AddWalkIn comp={comp} onAdded={onChange} />
      <Panel title={`Athletes · ${counts.cleared} cleared, ${counts.pending} pending`}>
        {entries.length === 0 && <p className="font-body text-sm text-on-surface-variant">Nobody has entered yet. Share the competition link.</p>}
        {entries.map((e) => <EntryRow key={e.id} e={e} onChange={onChange} />)}
      </Panel>
    </>
  );
}

function AddWalkIn({ comp, onAdded }: { comp: CompPublic; onAdded: () => void }) {
  const [name, setName] = useState("");
  const [gender, setGender] = useState<"F" | "M">("F");
  const [msg, setMsg] = useState<string | null>(null);
  const add = async () => {
    const { error } = await supabase.rpc("add_comp_entry", { p_comp: comp.id, p_name: name, p_gender: gender, p_user: null });
    if (error) { setMsg(errText(error)); return; }
    setName(""); setMsg(null); onAdded();
  };
  return (
    <Panel title="Add an athlete without an account">
      <p className="font-body text-xs text-on-surface-variant mb-3">For an athlete who will not sign in: you then announce their APs for them, as a team captain would.</p>
      <div className="flex flex-wrap gap-3 items-end">
        <div className="flex-1 min-w-[12rem]"><label className={labelCls}>Name</label><input className="fai-input w-full" value={name} onChange={(e) => setName(e.target.value)} /></div>
        <div>
          <label className={labelCls}>Category</label>
          <select className="fai-input" value={gender} onChange={(e) => setGender(e.target.value as "F" | "M")}>
            <option value="F">Women</option><option value="M">Men</option>
          </select>
        </div>
        <button onClick={add} disabled={name.trim().length < 2} className="btn-primary text-sm py-2.5 px-5 disabled:opacity-50">Add</button>
      </div>
      <Msg text={msg} />
    </Panel>
  );
}

function EntryRow({ e, onChange }: { e: Entry; onChange: () => void }) {
  const [f, setF] = useState(e);
  const [open, setOpen] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const today = new Date().toISOString().slice(0, 10);
  const medicalOk = !!f.medical_valid_until && f.medical_valid_until >= today;

  const save = async (status: Entry["status"]) => {
    const { error } = await supabase.rpc("update_comp_entry", {
      p_entry: e.id, p_name: f.name, p_gender: f.gender, p_status: status,
      p_check_age: f.check_age, p_check_aida: f.check_aida_member, p_medical_until: f.medical_valid_until || null,
      p_check_form: f.check_comp_form, p_check_medication: f.check_medication, p_note: f.organiser_note,
    });
    setMsg(error ? { ok: false, text: errText(error) } : { ok: true, text: "Saved." });
    if (!error) onChange();
  };

  const color = e.status === "cleared" ? "var(--fai-accent)" : e.status === "withdrawn" ? "#ff716c" : "#f5c84c";
  const tick = (k: "check_age" | "check_aida_member" | "check_comp_form" | "check_medication", label: string) => (
    <label className="flex items-center gap-2 font-body text-sm text-on-surface">
      <input type="checkbox" checked={f[k]} onChange={(ev) => setF({ ...f, [k]: ev.target.checked })} />{label}
    </label>
  );

  return (
    <div className="py-3" style={{ borderTop: "1px solid rgba(var(--fai-accent-rgb),0.08)" }}>
      <button className="w-full flex items-center justify-between text-left" onClick={() => setOpen(!open)}>
        <span className="font-body text-on-surface">{e.name} <span className="text-on-surface-variant text-sm">· {e.gender ?? "?"}{e.user_id ? "" : " · no account"}</span></span>
        <span className="font-label text-[10px] uppercase tracking-widest" style={{ color }}>{e.status}</span>
      </button>
      {open && (
        <div className="mt-3 grid sm:grid-cols-2 gap-3">
          <div><label className={labelCls}>Name</label><input className="fai-input w-full" value={f.name} onChange={(ev) => setF({ ...f, name: ev.target.value })} /></div>
          <div>
            <label className={labelCls}>Category</label>
            <select className="fai-input w-full" value={f.gender ?? ""} onChange={(ev) => setF({ ...f, gender: (ev.target.value || null) as Entry["gender"] })}>
              <option value="F">Women</option><option value="M">Men</option>
            </select>
          </div>
          {tick("check_age", "18+, or 16+ with parental consent in English")}
          {tick("check_aida_member", "Member of an AIDA National")}
          {tick("check_comp_form", "AIDA competition form signed, witness not on the jury")}
          {tick("check_medication", "Current medication reported to jury and medic")}
          <div>
            <label className={labelCls}>Medical certificate valid until</label>
            <input type="date" className="fai-input w-full" value={f.medical_valid_until ?? ""} onChange={(ev) => setF({ ...f, medical_valid_until: ev.target.value || null })} />
            {f.medical_valid_until && !medicalOk && <p className="text-xs mt-1" style={{ color: "#ff716c" }}>Expired</p>}
          </div>
          <div><label className={labelCls}>Note (staff only)</label><input className="fai-input w-full" value={f.organiser_note} onChange={(ev) => setF({ ...f, organiser_note: ev.target.value })} /></div>
          <div className="sm:col-span-2 flex flex-wrap gap-3">
            <button onClick={() => save("cleared")} className="btn-primary text-sm py-2 px-4">Clear to compete</button>
            <button onClick={() => save("pending")} className="btn-outline text-sm py-2 px-4">Save as pending</button>
            <button onClick={() => save("withdrawn")} className="text-sm py-2 px-4 font-label uppercase tracking-wider" style={{ color: "#ff716c", border: "1px solid rgba(255,113,108,0.35)" }}>Withdraw</button>
          </div>
          <div className="sm:col-span-2"><Msg ok={msg?.ok} text={msg?.text ?? null} /></div>
        </div>
      )}
    </div>
  );
}
