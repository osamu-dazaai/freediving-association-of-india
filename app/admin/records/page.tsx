"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { supabase, isSupabaseConfigured } from "@/lib/supabaseClient";
import { DISCIPLINE_ORDER, parseResultInput } from "@/lib/records";

interface RecordRow {
  id: string;
  discipline: string;
  gender: "male" | "female";
  result: string;
  result_value: number;
  result_unit: "m" | "s";
  holders: string[] | null;
  achieved_on: string | null;
  event: string | null;
  manual_override: boolean;
  updated_at: string | null;
}

interface Draft {
  result: string;
  holders: string;
  achieved_on: string;
  event: string;
}

const toDraft = (r: RecordRow): Draft => ({
  result: r.result,
  holders: (r.holders ?? []).join(" / "),
  achieved_on: r.achieved_on ?? "",
  event: r.event ?? "",
});

const orderOf = (d: string) => DISCIPLINE_ORDER.indexOf(d as (typeof DISCIPLINE_ORDER)[number]);

export default function RecordsAdminPage() {
  const { user, loading, role } = useAuth();
  const router = useRouter();

  const [records, setRecords] = useState<RecordRow[]>([]);
  const [fetching, setFetching] = useState(true);
  const [editing, setEditing] = useState<string | null>(null);
  const [draft, setDraft] = useState<Draft>({ result: "", holders: "", achieved_on: "", event: "" });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const canAccess = role === "admin" || role === "president";

  useEffect(() => {
    if (!loading && !user) { router.push("/login"); return; }
    if (!loading && role && !canAccess) router.push("/dashboard");
  }, [user, loading, canAccess, router]);

  const load = useCallback(() => {
    if (!canAccess || !isSupabaseConfigured) return;
    supabase
      .from("national_records")
      .select("*")
      .then(({ data, error: err }) => {
        if (err) setError(err.message);
        else setRecords((data ?? []) as RecordRow[]);
        setFetching(false);
      });
  }, [canAccess]);

  useEffect(load, [load]);

  const flash = (msg: string) => {
    setNotice(msg);
    setTimeout(() => setNotice(null), 4000);
  };

  /** Rebuild the public pages now rather than waiting out the hourly ISR window. */
  const refreshPublicPages = async (): Promise<boolean> => {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) return false;
    try {
      const res = await fetch("/api/revalidate-records", {
        method: "POST",
        headers: { Authorization: `Bearer ${session.access_token}` },
      });
      return res.ok;
    } catch {
      return false;
    }
  };

  const handleSave = async (row: RecordRow) => {
    const parsed = parseResultInput(draft.result);
    if (!parsed) {
      setError(`"${draft.result}" is not a valid result. Use metres (e.g. 73 or 73m) or a time (e.g. 5:16).`);
      return;
    }
    const holders = draft.holders.split("/").map((h) => h.trim()).filter(Boolean);
    if (!holders.length) {
      setError("At least one record holder is required.");
      return;
    }
    if (parsed.resultUnit !== row.result_unit) {
      setError(`${row.discipline} is measured in ${row.result_unit === "s" ? "time" : "metres"} — "${draft.result}" is the other kind.`);
      return;
    }

    setSaving(true);
    setError(null);

    // Keep the superseded value, same as the AIDA sync does.
    const { error: hErr } = await supabase.from("national_record_history").insert({
      discipline: row.discipline,
      gender: row.gender,
      result: row.result,
      result_value: row.result_value,
      result_unit: row.result_unit,
      holders: row.holders ?? [],
      achieved_on: row.achieved_on,
      event: row.event,
    });
    if (hErr) { setError(hErr.message); setSaving(false); return; }

    const { data, error: uErr } = await supabase
      .from("national_records")
      .update({
        result: parsed.result,
        result_value: parsed.resultValue,
        result_unit: parsed.resultUnit,
        holders,
        achieved_on: draft.achieved_on || null,
        event: draft.event.trim() || null,
        manual_override: true,
        updated_by: user?.id ?? null,
        updated_at: new Date().toISOString(),
      })
      .eq("id", row.id)
      .select()
      .single();

    if (uErr) setError(uErr.message);
    else {
      setRecords((prev) => prev.map((r) => (r.id === row.id ? (data as RecordRow) : r)));
      setEditing(null);
      const refreshed = await refreshPublicPages();
      flash(
        `${row.gender === "male" ? "Men's" : "Women's"} ${row.discipline} updated. ` +
          (refreshed ? "Records page and Abyss are live now." : "Public pages will pick it up within the hour."),
      );
    }
    setSaving(false);
  };

  const handleUnlock = async (row: RecordRow) => {
    setSaving(true);
    const { data, error: err } = await supabase
      .from("national_records")
      .update({ manual_override: false, updated_by: user?.id ?? null, updated_at: new Date().toISOString() })
      .eq("id", row.id)
      .select()
      .single();
    if (err) setError(err.message);
    else {
      setRecords((prev) => prev.map((r) => (r.id === row.id ? (data as RecordRow) : r)));
      flash(`${row.discipline} unlocked — the next AIDA sync may overwrite it.`);
    }
    setSaving(false);
  };

  if (loading || !user || !canAccess) return null;

  const section = (gender: "male" | "female", title: string, icon: string) => {
    const rows = records.filter((r) => r.gender === gender).sort((a, b) => orderOf(a.discipline) - orderOf(b.discipline));

    return (
      <div>
        <div className="flex items-center gap-3 mb-5">
          <span className="material-symbols-outlined text-xl" style={{ color: "var(--fai-accent)", fontVariationSettings: "'FILL' 1" }}>
            {icon}
          </span>
          <h2 className="font-headline text-2xl font-bold text-on-surface">{title}</h2>
          <div className="flex-1 h-px" style={{ background: "linear-gradient(90deg, rgba(var(--fai-accent-rgb),0.4), transparent)" }} />
        </div>

        <div className="glass neon-border overflow-hidden">
          {rows.map((r) => {
            const isEditing = editing === r.id;
            return (
              <div key={r.id} className="rec-row px-5 py-4" style={{ borderBottom: "1px solid rgba(var(--fai-accent-rgb),0.06)" }}>
                <div className="flex items-center justify-between gap-3 flex-wrap">
                  <div className="min-w-0">
                    <span className="font-headline text-sm font-bold text-on-surface">{r.discipline}</span>
                    {r.manual_override && (
                      <span
                        className="font-label text-[9px] uppercase tracking-wider ml-2 px-1.5 py-0.5"
                        style={{ background: "rgba(var(--fai-accent-rgb),0.08)", color: "var(--fai-accent)", border: "1px solid rgba(var(--fai-accent-rgb),0.2)", borderRadius: 3 }}
                        title="Edited by hand — the AIDA sync will not overwrite this row"
                      >
                        manual
                      </span>
                    )}
                    {!isEditing && (
                      <div className="font-body text-xs text-on-surface-variant mt-1">
                        {(r.holders ?? []).join(" / ")}
                        {r.achieved_on ? ` · ${r.achieved_on}` : ""}
                      </div>
                    )}
                  </div>

                  {!isEditing && (
                    <div className="flex items-center gap-3">
                      <span className="font-headline text-xl font-bold" style={{ color: "var(--fai-accent)" }}>{r.result}</span>
                      <button
                        onClick={() => { setEditing(r.id); setDraft(toDraft(r)); setError(null); }}
                        className="font-label text-[10px] uppercase tracking-wider px-3 py-1.5 btn-outline"
                      >
                        Edit
                      </button>
                    </div>
                  )}
                </div>

                {isEditing && (
                  <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block font-label text-[10px] uppercase tracking-[0.12em] mb-1.5" style={{ color: "rgba(163,171,189,0.6)" }}>
                        Result ({r.result_unit === "s" ? "m:ss" : "metres"})
                      </label>
                      <input
                        type="text"
                        value={draft.result}
                        onChange={(e) => setDraft((d) => ({ ...d, result: e.target.value }))}
                        placeholder={r.result_unit === "s" ? "5:16" : "73"}
                        className="fai-input w-full"
                      />
                    </div>
                    <div>
                      <label className="block font-label text-[10px] uppercase tracking-[0.12em] mb-1.5" style={{ color: "rgba(163,171,189,0.6)" }}>
                        Holder(s) — separate ties with /
                      </label>
                      <input
                        type="text"
                        value={draft.holders}
                        onChange={(e) => setDraft((d) => ({ ...d, holders: e.target.value }))}
                        placeholder="Adyut Dobhal / Mukesh Prakash"
                        className="fai-input w-full"
                      />
                    </div>
                    <div>
                      <label className="block font-label text-[10px] uppercase tracking-[0.12em] mb-1.5" style={{ color: "rgba(163,171,189,0.6)" }}>
                        Date achieved
                      </label>
                      <input
                        type="date"
                        value={draft.achieved_on}
                        onChange={(e) => setDraft((d) => ({ ...d, achieved_on: e.target.value }))}
                        className="fai-input w-full"
                      />
                    </div>
                    <div>
                      <label className="block font-label text-[10px] uppercase tracking-[0.12em] mb-1.5" style={{ color: "rgba(163,171,189,0.6)" }}>
                        Event
                      </label>
                      <input
                        type="text"
                        value={draft.event}
                        onChange={(e) => setDraft((d) => ({ ...d, event: e.target.value }))}
                        className="fai-input w-full"
                      />
                    </div>

                    <div className="sm:col-span-2 flex items-center gap-3 flex-wrap">
                      <button onClick={() => handleSave(r)} disabled={saving} className="btn-primary text-sm px-5 py-2">
                        {saving ? "Saving…" : "Save record"}
                      </button>
                      <button onClick={() => { setEditing(null); setError(null); }} className="btn-outline text-sm px-5 py-2">
                        Cancel
                      </button>
                      {r.manual_override && (
                        <button
                          onClick={() => handleUnlock(r)}
                          disabled={saving}
                          className="font-label text-[10px] uppercase tracking-wider"
                          style={{ color: "rgba(163,171,189,0.7)", textDecoration: "underline" }}
                          title="Let the AIDA sync manage this row again"
                        >
                          Hand back to AIDA sync
                        </button>
                      )}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <main className="min-h-screen pt-28 pb-20 px-6 max-w-5xl mx-auto" style={{ position: "relative", zIndex: 10 }}>
      <div className="mb-8">
        <span className="block font-label text-xs uppercase tracking-[0.15em] mb-2" style={{ color: "var(--fai-accent)" }}>
          Admin
        </span>
        <h1 className="font-headline text-4xl font-bold tracking-tight text-on-surface">National Records</h1>
        <p className="font-body text-on-surface-variant mt-2 max-w-2xl">
          These feed the homepage, the Records page and the Abyss descent. Editing a record marks it{" "}
          <span style={{ color: "var(--fai-accent)" }}>manual</span>, and the AIDA sync will leave it alone from then on.
          Saving refreshes the public pages immediately.
        </p>
      </div>

      {error && (
        <div className="glass p-4 mb-6" style={{ border: "1px solid rgba(255,113,108,0.4)" }}>
          <p className="font-body text-sm" style={{ color: "#ff716c" }}>{error}</p>
        </div>
      )}
      {notice && (
        <div className="glass p-4 mb-6" style={{ border: "1px solid rgba(var(--fai-accent-rgb),0.4)" }}>
          <p className="font-body text-sm" style={{ color: "var(--fai-accent)" }}>{notice}</p>
        </div>
      )}

      {fetching ? (
        <p className="font-body text-on-surface-variant">Loading records…</p>
      ) : records.length === 0 ? (
        <div className="glass neon-border p-12 text-center">
          <p className="font-body text-on-surface-variant">No records found. Run the AIDA sync first.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
          {section("male", "Men", "male")}
          {section("female", "Women", "female")}
        </div>
      )}

      <button onClick={() => router.push("/dashboard")} className="mt-10 btn-outline text-sm">
        Back to dashboard
      </button>
    </main>
  );
}
