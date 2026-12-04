"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { supabase, isSupabaseConfigured } from "@/lib/supabaseClient";
import ApplicationsAdmin from "@/components/ApplicationsAdmin";

const CERTIFICATIONS = ["Molchanovs", "AIDA", "SSI", "PADI", "Apnea Total"] as const;
type Certification = typeof CERTIFICATIONS[number];

interface Instructor {
  id:       string;
  name:     string;
  slug:     string;
  agency:   string;
  location: string;
  contact:  string;
  bio:      string;
}

function slugify(name: string): string {
  return name.toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
}

// instructors.slug is NOT NULL and drives /directory/<slug>; suffix on collision.
function uniqueSlug(name: string, taken: string[]): string {
  const base = slugify(name) || "instructor";
  let slug = base;
  for (let n = 2; taken.includes(slug); n++) slug = `${base}-${n}`;
  return slug;
}

const EMPTY_FORM = { name: "", agency: "AIDA" as Certification, location: "", contact: "", bio: "" };

export default function InstructorsAdminPage() {
  const { user, loading, role } = useAuth();
  const router = useRouter();

  const [instructors, setInstructors] = useState<Instructor[]>([]);
  const [fetching, setFetching]       = useState(true);
  const [form, setForm]               = useState({ ...EMPTY_FORM });
  const [saving, setSaving]           = useState(false);
  const [deleting, setDeleting]       = useState<string | null>(null);
  const [error, setError]             = useState<string | null>(null);
  const [success, setSuccess]         = useState(false);
  // Bumped when an application is approved, so a new listing appears below.
  const [listVersion, setListVersion] = useState(0);

  const canAccess = role === "admin" || role === "president";

  useEffect(() => {
    if (!loading && !user) { router.push("/login"); return; }
    if (!loading && role && !canAccess) router.push("/dashboard");
  }, [user, loading, canAccess, router]);

  useEffect(() => {
    if (!canAccess || !isSupabaseConfigured) return;
    supabase
      .from("instructors")
      .select("*")
      .order("name")
      .then(({ data, error: err }) => {
        if (err) setError(err.message);
        else setInstructors(data ?? []);
        setFetching(false);
      });
  }, [canAccess, listVersion]);

  const handleAdd = async () => {
    if (!form.name.trim() || !form.location.trim()) {
      setError("Name and location are required.");
      return;
    }
    setSaving(true);
    setError(null);
    const { data, error: err } = await supabase
      .from("instructors")
      .insert({ name: form.name.trim(), slug: uniqueSlug(form.name, instructors.map((i) => i.slug)), agency: form.agency, location: form.location.trim(), contact: form.contact.trim(), bio: form.bio.trim() })
      .select()
      .single();
    if (err) {
      setError(err.message);
    } else {
      setInstructors((prev) => [...prev, data].sort((a, b) => a.name.localeCompare(b.name)));
      setForm({ ...EMPTY_FORM });
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    }
    setSaving(false);
  };

  const handleDelete = async (id: string) => {
    setDeleting(id);
    setError(null);
    const { data, error: err } = await supabase.from("instructors").delete().eq("id", id).select("id");
    if (err) setError(err.message);
    else if (!data?.length) setError("Instructor was not removed — you may not have permission.");
    else setInstructors((prev) => prev.filter((i) => i.id !== id));
    setDeleting(null);
  };

  if (loading || !user || !canAccess) return null;

  const field = (key: keyof typeof form, label: string, placeholder: string, multiline?: boolean) => (
    <div>
      <label className="block font-label text-xs uppercase tracking-[0.12em] mb-1.5" style={{ color: "rgba(163,171,189,0.6)" }}>
        {label}
      </label>
      {multiline ? (
        <textarea rows={3} value={form[key]} onChange={(e) => setForm((f) => ({ ...f, [key]: e.target.value }))} placeholder={placeholder} className="fai-input w-full resize-none" />
      ) : (
        <input type="text" value={form[key]} onChange={(e) => setForm((f) => ({ ...f, [key]: e.target.value }))} placeholder={placeholder} className="fai-input w-full" />
      )}
    </div>
  );

  return (
    <main className="min-h-screen pt-28 pb-20 px-6 max-w-4xl mx-auto" style={{ position: "relative", zIndex: 10 }}>
      <div className="mb-10">
        <span className="block font-label text-xs uppercase tracking-[0.15em] mb-2" style={{ color: "var(--fai-accent)" }}>Admin</span>
        <h1 className="font-headline text-4xl font-bold tracking-tight text-on-surface">Manage Instructors</h1>
        <p className="font-body text-on-surface-variant mt-1">Add or remove instructors from the public directory.</p>
      </div>

      <ApplicationsAdmin kind="instructor" onApproved={() => setListVersion((v) => v + 1)} />

      {/* Add form */}
      <section className="glass neon-border p-6 mb-10">
        <h2 className="font-headline text-lg font-bold text-on-surface mb-6">Add Instructor</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          {field("name", "Name *", "Full name")}
          {field("location", "Location *", "City, State")}
          <div>
            <label className="block font-label text-xs uppercase tracking-[0.12em] mb-1.5" style={{ color: "rgba(163,171,189,0.6)" }}>
              Certification *
            </label>
            <select
              value={form.agency}
              onChange={(e) => setForm((f) => ({ ...f, agency: e.target.value as Certification }))}
              className="fai-input w-full"
            >
              {CERTIFICATIONS.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>
          {field("contact", "Website / Contact", "https://… or email")}
        </div>
        <div className="mt-5">
          {field("bio", "Bio", "Short description…", true)}
        </div>

        {error && <p className="font-body text-sm mt-4" style={{ color: "#ff716c" }}>{error}</p>}

        <div className="flex items-center gap-4 mt-6">
          <button onClick={handleAdd} disabled={saving} className="btn-primary text-sm py-3 px-8">
            {saving ? "Adding…" : "Add Instructor"}
          </button>
          {success && <span className="font-label text-xs uppercase tracking-widest" style={{ color: "var(--fai-accent)" }}>Added ✓</span>}
        </div>
      </section>

      {/* List */}
      <section>
        <h2 className="font-label text-xs uppercase tracking-[0.15em] mb-4" style={{ color: "rgba(163,171,189,0.6)" }}>
          Current Instructors ({instructors.length})
        </h2>

        {fetching ? (
          <p className="font-body text-on-surface-variant">Loading…</p>
        ) : instructors.length === 0 ? (
          <p className="font-body text-on-surface-variant">No instructors yet.</p>
        ) : (
          <div className="flex flex-col gap-3">
            {instructors.map((i) => (
              <div key={i.id} className="glass neon-border p-5 flex flex-col sm:flex-row sm:items-center gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-3 flex-wrap">
                    <p className="font-headline font-bold text-on-surface">{i.name}</p>
                    <span className="font-label text-[10px] uppercase tracking-wider px-2 py-0.5" style={{ background: "rgba(var(--fai-accent-rgb),0.1)", color: "var(--fai-accent)", border: "1px solid rgba(var(--fai-accent-rgb),0.2)" }}>
                      {i.agency}
                    </span>
                  </div>
                  <p className="font-body text-sm text-on-surface-variant mt-0.5">{i.location}</p>
                </div>
                <button
                  onClick={() => handleDelete(i.id)}
                  disabled={deleting === i.id}
                  className="font-label text-xs uppercase tracking-wider px-4 py-2 shrink-0 transition-all"
                  style={{ border: "1px solid rgba(255,113,108,0.4)", color: "#ff716c", background: "transparent" }}
                >
                  {deleting === i.id ? "Removing…" : "Remove"}
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      <button onClick={() => router.push("/dashboard")} className="mt-10 btn-outline text-sm">
        ← Back to Dashboard
      </button>
    </main>
  );
}
