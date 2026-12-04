"use client";

import { withAlpha } from "@/lib/color";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { supabase, isSupabaseConfigured } from "@/lib/supabaseClient";

interface Event {
  id: string;
  title: string;
  date: string;
  location: string;
  status: string;
  description: string;
  link: string;
  created_at: string;
}

type FormState = Omit<Event, "id" | "created_at">;

const EMPTY_FORM: FormState = {
  title: "", date: "", location: "", status: "upcoming", description: "", link: "",
};

const STATUS_OPTIONS = ["upcoming", "announced", "registration open", "open", "closed"];

const STATUS_COLOR: Record<string, string> = {
  upcoming: "var(--fai-accent)",
  announced: "var(--color-secondary)",
  "registration open": "#00d084",
  open: "#00d084",
  closed: "#a3abbd",
};

function EventModal({
  initial,
  onClose,
  onSaved,
}: {
  initial: (Event & { _isNew?: boolean }) | null;
  onClose: () => void;
  onSaved: (event: Event) => void;
}) {
  const isNew = !initial || initial._isNew;
  const [form, setForm] = useState<FormState>(
    initial && !initial._isNew
      ? { title: initial.title, date: initial.date, location: initial.location, status: initial.status, description: initial.description, link: initial.link ?? "" }
      : EMPTY_FORM
  );
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const set = (k: keyof FormState, v: string) => setForm((f) => ({ ...f, [k]: v }));

  const handleSave = async () => {
    if (!isSupabaseConfigured) return;
    if (!form.title.trim() || !form.date.trim()) {
      setErr("Title and date are required.");
      return;
    }
    setSaving(true);
    setErr(null);
    const payload = { ...form, link: form.link.trim() || null };
    if (isNew) {
      const { data, error } = await supabase.from("events").insert(payload).select().single();
      setSaving(false);
      if (error) { setErr(error.message); return; }
      onSaved(data as Event);
    } else {
      const { data, error } = await supabase.from("events").update(payload).eq("id", initial!.id).select().single();
      setSaving(false);
      if (error) { setErr(error.message); return; }
      onSaved(data as Event);
    }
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
          <h2 className="font-headline text-xl font-bold text-on-surface">
            {isNew ? "New Event" : "Edit Event"}
          </h2>
          <button onClick={onClose} className="material-symbols-outlined text-on-surface-variant hover:text-on-surface">
            close
          </button>
        </div>

        {([
          { key: "title",       label: "Title",       placeholder: "e.g. FAI National Championships 2026", type: "text" },
          { key: "date",        label: "Date",         placeholder: "e.g. 15–17 Nov 2026",                 type: "text" },
          { key: "location",    label: "Location",     placeholder: "e.g. Havelock Island, Andaman",       type: "text" },
          { key: "link",        label: "Link (optional)", placeholder: "https://…",                        type: "url" },
        ] as { key: keyof FormState; label: string; placeholder: string; type: string }[]).map(({ key, label, placeholder, type }) => (
          <div key={key}>
            <label className="block font-label text-xs uppercase tracking-widest text-on-surface-variant mb-2">{label}</label>
            <input
              type={type}
              value={form[key]}
              onChange={(e) => set(key, e.target.value)}
              placeholder={placeholder}
              className="fai-input w-full text-sm"
            />
          </div>
        ))}

        <div>
          <label className="block font-label text-xs uppercase tracking-widest text-on-surface-variant mb-2">Status</label>
          <select value={form.status} onChange={(e) => set("status", e.target.value)} className="fai-input w-full text-sm">
            {STATUS_OPTIONS.map((s) => (
              <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="block font-label text-xs uppercase tracking-widest text-on-surface-variant mb-2">Description</label>
          <textarea
            value={form.description}
            onChange={(e) => set("description", e.target.value)}
            placeholder="Brief description of the event…"
            className="fai-input w-full text-sm"
            style={{ minHeight: 80, resize: "vertical" }}
          />
        </div>

        {err && <p className="font-body text-xs" style={{ color: "#ff716c" }}>{err}</p>}

        <div className="flex gap-3 justify-end">
          <button
            onClick={onClose}
            className="font-label text-xs uppercase tracking-wider px-4 py-2"
            style={{ color: "#a3abbd", border: "1px solid rgba(163,171,189,0.2)" }}
          >
            Cancel
          </button>
          <button onClick={handleSave} disabled={saving} className="btn-primary text-xs py-2 px-5">
            {saving ? "Saving…" : isNew ? "Create" : "Save Changes"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function EventsAdminPage() {
  const { user, loading, role } = useAuth();
  const router = useRouter();

  const [events, setEvents]     = useState<Event[]>([]);
  const [fetching, setFetching] = useState(isSupabaseConfigured);
  const [modal, setModal]       = useState<(Event & { _isNew?: boolean }) | null>(null);
  const [error, setError]       = useState<string | null>(null);

  const canAccess = role === "admin" || role === "president";

  useEffect(() => {
    if (!loading && !user) { router.push("/login"); return; }
    if (!loading && role && !canAccess) { router.push("/dashboard"); return; }
  }, [user, loading, role, router, canAccess]);

  useEffect(() => {
    // Not allowed yet: the effect above redirects; keep the spinner until then.
    if (!user || !canAccess || !isSupabaseConfigured) return;
    supabase
      .from("events")
      .select("*")
      .order("date", { ascending: true })
      .then(({ data }) => { setEvents((data as Event[]) ?? []); setFetching(false); });
  }, [user, role, canAccess]);

  const handleDelete = async (id: string, title: string) => {
    if (!confirm(`Delete "${title}"? This cannot be undone.`)) return;
    setError(null);
    const { error: err } = await supabase.from("events").delete().eq("id", id);
    if (err) { setError(err.message); return; }
    setEvents((prev) => prev.filter((e) => e.id !== id));
  };

  const handleSaved = (saved: Event) => {
    setEvents((prev) => {
      const idx = prev.findIndex((e) => e.id === saved.id);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = saved;
        return next;
      }
      return [saved, ...prev];
    });
  };

  if (loading || !user || !canAccess) return null;

  return (
    <main className="min-h-screen pt-28 pb-20 px-6 max-w-5xl mx-auto" style={{ position: "relative", zIndex: 10 }}>
      {modal && (
        <EventModal
          initial={modal}
          onClose={() => setModal(null)}
          onSaved={handleSaved}
        />
      )}

      <div className="flex items-end justify-between mb-10">
        <div>
          <span className="block font-label text-xs uppercase tracking-[0.15em] mb-2" style={{ color: "var(--fai-accent)" }}>
            Admin · Calendar
          </span>
          <h1 className="font-headline text-4xl font-bold tracking-tight text-on-surface">Events</h1>
          <p className="font-body text-sm mt-1 text-on-surface-variant">
            {events.length} event{events.length !== 1 ? "s" : ""} · visible at{" "}
            <a href="/events" target="_blank" style={{ color: "var(--fai-accent)" }}>/events</a>
          </p>
        </div>
        <button
          onClick={() => setModal({ ...EMPTY_FORM, id: "", created_at: "", _isNew: true } as Event & { _isNew: boolean })}
          className="btn-primary text-sm py-3 px-6"
        >
          + New Event
        </button>
      </div>

      {error && <p className="mb-6 text-sm font-body" style={{ color: "#ff716c" }}>{error}</p>}

      {fetching ? (
        <p className="font-body text-on-surface-variant">Loading events…</p>
      ) : events.length === 0 ? (
        <div className="glass neon-border p-12 text-center">
          <p className="font-body text-on-surface-variant">No events yet. Create the first one.</p>
        </div>
      ) : (
        <div className="glass neon-border overflow-hidden">
          <div
            className="grid px-6 py-3"
            style={{ gridTemplateColumns: "1fr 10rem 8rem 8rem", borderBottom: "1px solid rgba(var(--fai-accent-rgb),0.1)" }}
          >
            {["Event", "Location", "Status", "Actions"].map((h) => (
              <span key={h} className="font-label text-[10px] uppercase tracking-widest text-on-surface-variant">{h}</span>
            ))}
          </div>

          {events.map((event) => {
            const color = STATUS_COLOR[event.status?.toLowerCase()] ?? "#a3abbd";
            return (
              <div
                key={event.id}
                className="grid px-6 py-4 items-center gap-2"
                style={{ gridTemplateColumns: "1fr 10rem 8rem 8rem", borderBottom: "1px solid rgba(var(--fai-accent-rgb),0.05)" }}
              >
                <div>
                  <p className="font-body text-sm text-on-surface font-medium truncate max-w-sm">{event.title}</p>
                  <p className="font-body text-xs text-on-surface-variant mt-0.5">{event.date}</p>
                </div>

                <span className="font-body text-xs text-on-surface-variant truncate">{event.location}</span>

                <span
                  className="font-label text-[10px] uppercase tracking-wider px-2 py-1 w-fit"
                  style={{ background: `${withAlpha(color, "15")}`, color, border: `1px solid ${withAlpha(color, "40")}` }}
                >
                  {event.status}
                </span>

                <div className="flex gap-1.5">
                  <button
                    onClick={() => setModal(event)}
                    className="font-label text-[10px] uppercase tracking-wider px-2 py-1 transition-all"
                    style={{ color: "var(--fai-accent)", border: "1px solid rgba(var(--fai-accent-rgb),0.3)" }}
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleDelete(event.id, event.title)}
                    className="font-label text-[10px] uppercase tracking-wider px-2 py-1 transition-all"
                    style={{ color: "#ff716c", border: "1px solid rgba(255,113,108,0.3)" }}
                  >
                    Del
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </main>
  );
}
