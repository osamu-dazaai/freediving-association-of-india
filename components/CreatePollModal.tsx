"use client";

import { useEffect, useMemo, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { supabase, isSupabaseConfigured } from "@/lib/supabaseClient";

interface Member {
  id: string;
  full_name: string | null;
  email: string | null;
  safety_status: "pending" | "approved" | null;
}

const WEEK_MS = 7 * 24 * 60 * 60 * 1000;

// datetime-local wants local time without a zone.
function toLocalInput(d: Date): string {
  const off = d.getTimezoneOffset() * 60000;
  return new Date(d.getTime() - off).toISOString().slice(0, 16);
}

function memberLabel(m: Member): string {
  return m.full_name?.trim() || m.email || "Unnamed member";
}

export default function CreatePollModal({ onClose, onCreated }: { onClose: () => void; onCreated: () => void }) {
  const { user } = useAuth();
  const [title, setTitle]       = useState("");
  const [description, setDesc]  = useState("");
  const [type, setType]         = useState<"poll" | "election">("poll");
  const [options, setOptions]   = useState(["", ""]);
  const [endsAt, setEndsAt]     = useState("");
  const [saving, setSaving]     = useState(false);
  const [err, setErr]           = useState<string | null>(null);

  // Election-only state
  const [seats, setSeats]               = useState([""]);
  const [members, setMembers]           = useState<Member[]>([]);
  const [voterIds, setVoterIds]         = useState<Set<string>>(new Set());
  const [votersAreCandidates, setVAC]   = useState(true);
  const [search, setSearch]             = useState("");

  // Fixed when the form opens: the earliest allowed close, and an election's
  // default close one week out.
  const [minDateTime] = useState(() => toLocalInput(new Date(Date.now() + 5 * 60000)));
  const [weekOut]     = useState(() => toLocalInput(new Date(Date.now() + WEEK_MS)));

  useEffect(() => {
    if (type !== "election" || !isSupabaseConfigured) return;
    // Admins and the president can read every profile (RLS); nobody else
    // reaches this form.
    supabase
      .from("profiles")
      .select("id, full_name, email, safety_status")
      .order("full_name")
      .then(({ data }) => setMembers((data ?? []) as Member[]));
  }, [type]);

  const chooseType = (t: "poll" | "election") => {
    setType(t);
    if (t === "election" && !endsAt) setEndsAt(weekOut);
  };

  const setAt = (list: string[], i: number, v: string) => list.map((x, idx) => (idx === i ? v : x));

  const selectedVoters = useMemo(
    () => members.filter((m) => voterIds.has(m.id)),
    [members, voterIds],
  );
  const candidates = useMemo(
    () => (type === "election" && votersAreCandidates
      ? selectedVoters.map(memberLabel)
      : options.map((o) => o.trim()).filter(Boolean)),
    [type, votersAreCandidates, selectedVoters, options],
  );
  const duplicateNames = useMemo(
    () => candidates.filter((c, i) => candidates.indexOf(c) !== i),
    [candidates],
  );
  const visibleMembers = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return members;
    return members.filter((m) => memberLabel(m).toLowerCase().includes(q) || (m.email ?? "").toLowerCase().includes(q));
  }, [members, search]);

  const toggleVoter = (id: string) =>
    setVoterIds((s) => {
      const next = new Set(s);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });

  const handleCreate = async () => {
    if (!user || !isSupabaseConfigured) return;
    setErr(null);

    if (type === "poll") {
      if (!title.trim() || candidates.length < 2 || !endsAt) {
        setErr("Title, at least 2 options, and end date are required.");
        return;
      }
      setSaving(true);
      const { error } = await supabase.from("polls").insert({
        title: title.trim(),
        description: description.trim(),
        type,
        options: candidates,
        ends_at: new Date(endsAt).toISOString(),
        created_by: user.id,
      });
      setSaving(false);
      if (error) { setErr(error.message); return; }
    } else {
      const filledSeats = seats.map((s) => s.trim()).filter(Boolean);
      if (duplicateNames.length > 0) {
        setErr(`Two candidates share a name (${duplicateNames.join(", ")}). Fix their profile names first.`);
        return;
      }
      if (!window.confirm(
        `Create "${title.trim()}" for ${voterIds.size} voters and ${candidates.length} candidates?\n\n` +
        "Once created, the candidates and positions cannot be changed, and the closing time can only be extended.",
      )) return;
      setSaving(true);
      const { error } = await supabase.rpc("create_election", {
        p_title: title,
        p_description: description,
        p_seats: filledSeats,
        p_candidates: candidates,
        p_ends_at: endsAt ? new Date(endsAt).toISOString() : null,
        p_voter_ids: [...voterIds],
      });
      setSaving(false);
      if (error) { setErr(error.message); return; }
    }
    onCreated();
    onClose();
  };

  return (
    <div
      className="fixed inset-0 flex items-center justify-center z-50 px-4"
      style={{ background: "rgba(0,0,0,0.7)", backdropFilter: "blur(4px)" }}
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div className="glass neon-border w-full max-w-lg p-8 flex flex-col gap-5 overflow-y-auto max-h-[90vh]">
        <div className="flex items-center justify-between">
          <h2 className="font-headline text-xl font-bold text-on-surface">New Poll / Election</h2>
          <button onClick={onClose} className="material-symbols-outlined text-on-surface-variant hover:text-on-surface">close</button>
        </div>

        {/* Type toggle */}
        <div className="flex gap-2">
          {(["poll", "election"] as const).map((t) => (
            <button
              key={t}
              onClick={() => chooseType(t)}
              className="px-4 py-2 font-label text-xs uppercase tracking-wider transition-all"
              style={{
                background: type === t ? "var(--fai-accent)" : "rgba(57,71,95,0.38)",
                color: type === t ? "#003640" : "#a3abbd",
                border: "1px solid rgba(var(--fai-accent-rgb),0.2)",
              }}
            >
              {t}
            </button>
          ))}
        </div>

        {type === "election" && (
          <p className="font-body text-xs text-on-surface-variant leading-relaxed">
            Secret ballot: only the voters you list can vote, once each, and nobody (admins included) can see who
            voted for whom. Counts stay sealed until voting closes.
          </p>
        )}

        <div>
          <label className="block font-label text-xs uppercase tracking-widest text-on-surface-variant mb-2">Title</label>
          <input type="text" value={title} onChange={e => setTitle(e.target.value)} className="fai-input text-sm" placeholder={type === "election" ? "Election of the Head and VP of Safety" : "What are we deciding?"} />
        </div>

        <div>
          <label className="block font-label text-xs uppercase tracking-widest text-on-surface-variant mb-2">Description (optional)</label>
          <textarea value={description} onChange={e => setDesc(e.target.value)} className="fai-input text-sm" style={{ minHeight: 72, resize: "vertical" }} placeholder="Context or instructions…" />
        </div>

        {type === "election" && (
          <div>
            <label className="block font-label text-xs uppercase tracking-widest text-on-surface-variant mb-2">Positions, in order of votes</label>
            <div className="flex flex-col gap-2">
              {seats.map((s, i) => (
                <div key={i} className="flex gap-2 items-center">
                  <span className="font-label text-xs w-16 shrink-0 text-on-surface-variant">{i === 0 ? "Most votes" : `${i + 1}${i === 1 ? "nd" : i === 2 ? "rd" : "th"} most`}</span>
                  <input type="text" value={s} onChange={e => setSeats(setAt(seats, i, e.target.value))} className="fai-input text-sm flex-1" placeholder={i === 0 ? "Head of Safety" : "VP of Safety"} />
                  {seats.length > 1 && (
                    <button onClick={() => setSeats(seats.filter((_, idx) => idx !== i))} className="material-symbols-outlined text-sm" style={{ color: "#ff716c" }}>remove_circle</button>
                  )}
                </div>
              ))}
              <button onClick={() => setSeats([...seats, ""])} className="font-label text-xs uppercase tracking-wider text-left mt-1" style={{ color: "var(--fai-accent)" }}>
                + Add position
              </button>
            </div>
          </div>
        )}

        {type === "election" && (
          <div>
            <label className="block font-label text-xs uppercase tracking-widest text-on-surface-variant mb-2">
              Who can vote ({voterIds.size} selected)
            </label>
            <div className="flex gap-3 mb-2 flex-wrap">
              <button
                onClick={() => setVoterIds(new Set(members.filter((m) => m.safety_status === "approved").map((m) => m.id)))}
                className="font-label text-xs uppercase tracking-wider" style={{ color: "var(--fai-accent)" }}
              >
                Select all approved safeties ({members.filter((m) => m.safety_status === "approved").length})
              </button>
              {voterIds.size > 0 && (
                <button onClick={() => setVoterIds(new Set())} className="font-label text-xs uppercase tracking-wider" style={{ color: "#a3abbd" }}>
                  Clear
                </button>
              )}
            </div>
            <input type="text" value={search} onChange={e => setSearch(e.target.value)} className="fai-input text-sm mb-2" placeholder="Search members by name or email" />
            <div className="flex flex-col gap-1 overflow-y-auto" style={{ maxHeight: 200, border: "1px solid rgba(var(--fai-accent-rgb),0.12)", padding: 8 }}>
              {visibleMembers.map((m) => (
                <label key={m.id} className="flex items-center gap-2 font-body text-sm text-on-surface cursor-pointer">
                  <input type="checkbox" checked={voterIds.has(m.id)} onChange={() => toggleVoter(m.id)} />
                  <span>{memberLabel(m)}</span>
                  {m.email && <span className="text-xs text-on-surface-variant">{m.email}</span>}
                </label>
              ))}
              {visibleMembers.length === 0 && <p className="font-body text-xs text-on-surface-variant">No matching members.</p>}
            </div>
            <label className="flex items-center gap-2 font-body text-sm text-on-surface mt-3 cursor-pointer">
              <input type="checkbox" checked={votersAreCandidates} onChange={e => setVAC(e.target.checked)} />
              Every voter is also a candidate
            </label>
          </div>
        )}

        {type === "election" && votersAreCandidates ? (
          <div>
            <label className="block font-label text-xs uppercase tracking-widest text-on-surface-variant mb-2">Candidates</label>
            <p className="font-body text-sm text-on-surface-variant">
              {candidates.length > 0 ? candidates.join(", ") : "Select voters above."}
            </p>
            {duplicateNames.length > 0 && (
              <p className="font-body text-xs mt-1" style={{ color: "#ff716c" }}>Two members share the name {duplicateNames.join(", ")}.</p>
            )}
          </div>
        ) : (
          <div>
            <label className="block font-label text-xs uppercase tracking-widest text-on-surface-variant mb-2">{type === "election" ? "Candidates" : "Options"}</label>
            <div className="flex flex-col gap-2">
              {options.map((o, i) => (
                <div key={i} className="flex gap-2 items-center">
                  <input
                    type="text" value={o}
                    onChange={e => setOptions(setAt(options, i, e.target.value))}
                    className="fai-input text-sm flex-1"
                    placeholder={`${type === "election" ? "Candidate" : "Option"} ${i + 1}`}
                  />
                  {options.length > 2 && (
                    <button onClick={() => setOptions(options.filter((_, idx) => idx !== i))} className="material-symbols-outlined text-sm" style={{ color: "#ff716c" }}>remove_circle</button>
                  )}
                </div>
              ))}
              <button
                onClick={() => setOptions([...options, ""])}
                className="font-label text-xs uppercase tracking-wider text-left mt-1"
                style={{ color: "var(--fai-accent)" }}
              >
                + Add {type === "election" ? "candidate" : "option"}
              </button>
            </div>
          </div>
        )}

        <div>
          <label className="block font-label text-xs uppercase tracking-widest text-on-surface-variant mb-2">Closes at</label>
          <input type="datetime-local" value={endsAt} min={minDateTime} onChange={e => setEndsAt(e.target.value)} className="fai-input text-sm" />
        </div>

        {err && <p className="font-body text-xs" style={{ color: "#ff716c" }}>{err}</p>}

        <div className="flex gap-3 justify-end">
          <button onClick={onClose} className="font-label text-xs uppercase tracking-wider px-4 py-2" style={{ color: "#a3abbd", border: "1px solid rgba(163,171,189,0.2)" }}>Cancel</button>
          <button onClick={handleCreate} disabled={saving} className="btn-primary text-xs py-2 px-5">{saving ? "Creating…" : "Create"}</button>
        </div>
      </div>
    </div>
  );
}
