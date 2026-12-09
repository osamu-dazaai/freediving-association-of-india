"use client";

import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/lib/supabaseClient";
import { labelCls, Msg, Panel, smallBtn, smallBtnStyle } from "@/components/comp/CompShell";
import { errText, kindOf, STAFF_ROLES, type CompPublic, type StaffRole } from "@/lib/competition";

interface StaffRow { user_id: string; full_name: string; role: StaffRole }
interface Person { id: string; full_name: string; is_judge: boolean; is_safety: boolean }

/** Who is working the competition, and whether that meets AIDA's minimums. */
export default function ManageStaff({ comp }: { comp: CompPublic }) {
  const [staff, setStaff] = useState<StaffRow[]>([]);
  const [err, setErr] = useState<string | null>(null);

  const load = useCallback(async () => {
    const { data, error } = await supabase.rpc("comp_staff_list", { p_comp: comp.id });
    if (error) setErr(errText(error)); else setStaff((data as StaffRow[]) ?? []);
  }, [comp.id]);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- loads remote data
    void load();
  }, [load]);

  const remove = async (r: StaffRow) => {
    const { error } = await supabase.rpc("set_comp_staff", { p_comp: comp.id, p_user: r.user_id, p_role: r.role, p_on: false });
    if (error) setErr(errText(error)); else void load();
  };

  return (
    <>
      <Checklist comp={comp} staff={staff} />
      <Panel title="Staff">
        <AddStaff comp={comp} onAdded={load} />
        <Msg text={err} />
        <div className="mt-5">
          {STAFF_ROLES.map(({ role, label }) => {
            const people = staff.filter((s) => s.role === role);
            if (people.length === 0) return null;
            return (
              <div key={role} className="py-2" style={{ borderTop: "1px solid rgba(var(--fai-accent-rgb),0.08)" }}>
                <p className="font-label text-[10px] uppercase tracking-widest text-on-surface-variant mb-1">{label}</p>
                <div className="flex flex-wrap gap-2">
                  {people.map((p) => (
                    <span key={p.user_id} className="inline-flex items-center gap-2 font-body text-sm text-on-surface px-2 py-1" style={{ border: "1px solid rgba(var(--fai-accent-rgb),0.2)" }}>
                      {p.full_name}
                      <button onClick={() => remove(p)} aria-label={`Remove ${p.full_name}`} className="text-xs" style={{ color: "#ff716c" }}>×</button>
                    </span>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </Panel>
    </>
  );
}

function AddStaff({ comp, onAdded }: { comp: CompPublic; onAdded: () => void }) {
  const [q, setQ] = useState("");
  const [role, setRole] = useState<StaffRole>("judge");
  const [found, setFound] = useState<Person[]>([]);
  const [msg, setMsg] = useState<string | null>(null);

  useEffect(() => {
    if (q.trim().length < 2) return;
    const t = setTimeout(async () => {
      const { data, error } = await supabase.rpc("comp_find_people", { p_comp: comp.id, p_query: q });
      if (error) setMsg(errText(error)); else setFound((data as Person[]) ?? []);
    }, 250);
    return () => clearTimeout(t);
  }, [q, comp.id]);

  const add = async (p: Person) => {
    const { error } = await supabase.rpc("set_comp_staff", { p_comp: comp.id, p_user: p.id, p_role: role, p_on: true });
    if (error) { setMsg(errText(error)); return; }
    setMsg(null); setQ(""); setFound([]); onAdded();
  };

  return (
    <div>
      <div className="grid sm:grid-cols-[1fr_14rem] gap-3">
        <div><label className={labelCls}>Find a member by name</label><input className="fai-input w-full" value={q} onChange={(e) => { setQ(e.target.value); if (e.target.value.trim().length < 2) setFound([]); }} placeholder="At least 2 letters" /></div>
        <div>
          <label className={labelCls}>Add as</label>
          <select className="fai-input w-full" value={role} onChange={(e) => setRole(e.target.value as StaffRole)}>
            {STAFF_ROLES.map((r) => <option key={r.role} value={r.role}>{r.label}</option>)}
          </select>
        </div>
      </div>
      {found.length > 0 && (
        <div className="mt-2">
          {found.map((p) => (
            <div key={p.id} className="flex items-center justify-between py-1.5">
              <span className="font-body text-sm text-on-surface">
                {p.full_name}
                {p.is_judge && <span className="ml-2 text-xs" style={{ color: "var(--fai-accent)" }}>judge</span>}
                {p.is_safety && <span className="ml-2 text-xs" style={{ color: "var(--fai-accent)" }}>safety</span>}
              </span>
              <button className={smallBtn} style={smallBtnStyle} onClick={() => add(p)}>Add</button>
            </div>
          ))}
        </div>
      )}
      <p className="font-body text-xs text-on-surface-variant mt-2">Staff need an FAI account. Judges and safeties from the directory are marked.</p>
      <Msg text={msg} />
    </div>
  );
}

function Checklist({ comp, staff }: { comp: CompPublic; staff: StaffRow[] }) {
  const count = (roles: StaffRole[]) => new Set(staff.filter((s) => roles.includes(s.role)).map((s) => s.user_id)).size;
  const judges = count(["head_judge", "judge"]);
  const safeties = count(["chief_safety", "safety"]);
  const hasDepth = comp.sessions.some((s) => kindOf(s.discipline) === "depth");
  const maxPoolLanes = Math.max(0, ...comp.sessions.filter((s) => kindOf(s.discipline) !== "depth").map((s) => s.lanes));
  const maxLines = Math.max(0, ...comp.sessions.filter((s) => kindOf(s.discipline) === "depth").map((s) => s.lanes));
  const safetyNeed = Math.max(maxPoolLanes, maxLines * 3);

  const items: { ok: boolean; text: string }[] = [
    { ok: count(["head_judge"]) >= 1, text: "A head judge" },
    { ok: judges >= 2, text: `At least two AIDA judges on the jury (3.3.11.3): ${judges}` },
    ...(hasDepth ? [{ ok: judges >= 2, text: "Depth: two judges per performance, one in the water (3.3.11.8)" }] : []),
    {
      ok: safeties >= safetyNeed,
      text: `Safety freedivers: ${safeties} of at least ${safetyNeed} (5.1.5: one per pool lane, two if the pool is over 25 m; three per depth line; plus warm-up cover)`,
    },
    { ok: count(["medic"]) >= 1, text: "An event medic (5.1.11)" },
  ];
  return (
    <Panel title="Staffing check">
      <ul className="space-y-1.5">
        {items.map((i) => (
          <li key={i.text} className="font-body text-sm flex gap-2" style={{ color: i.ok ? "var(--fai-accent)" : "#f5c84c" }}>
            <span>{i.ok ? "✓" : "!"}</span><span className="text-on-surface">{i.text}</span>
          </li>
        ))}
      </ul>
    </Panel>
  );
}
