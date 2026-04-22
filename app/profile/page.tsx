"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth, UserRole } from "@/context/AuthContext";
import { supabase, isSupabaseConfigured } from "@/lib/supabaseClient";

const ROLE_LABEL: Record<string, string> = {
  president:           "President",
  admin:               "Administrator",
  content_leader:      "Content Leader",
  foundational_member: "Foundational Member",
  leader:              "Leader",
  member:              "Member",
};

interface ProfileData {
  full_name:       string;
  bio:             string;
  location:        string;
  certifications:  string;
}

export default function ProfilePage() {
  const { user, loading, role } = useAuth();
  const router = useRouter();

  const [form, setForm]       = useState<ProfileData>({ full_name: "", bio: "", location: "", certifications: "" });
  const [saving, setSaving]   = useState(false);
  const [saved, setSaved]     = useState(false);
  const [error, setError]     = useState<string | null>(null);
  const [fetched, setFetched] = useState(false);

  useEffect(() => {
    if (!loading && !user) router.push("/login");
  }, [user, loading, router]);

  useEffect(() => {
    if (!user || !isSupabaseConfigured) return;
    supabase
      .from("profiles")
      .select("full_name, bio, location, certifications")
      .eq("id", user.id)
      .single()
      .then(({ data }) => {
        if (data) {
          setForm({
            full_name:      data.full_name ?? "",
            bio:            data.bio ?? "",
            location:       data.location ?? "",
            certifications: data.certifications ?? "",
          });
        }
        setFetched(true);
      });
  }, [user]);

  const handleSave = async () => {
    if (!user || !isSupabaseConfigured) return;
    setSaving(true);
    setError(null);
    const { error: err } = await supabase
      .from("profiles")
      .upsert({ id: user.id, ...form }, { onConflict: "id" });
    setSaving(false);
    if (err) {
      setError(err.message);
    } else {
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    }
  };

  if (loading || !user || !fetched) return null;

  const field = (key: keyof ProfileData, label: string, placeholder: string, multiline?: boolean) => (
    <div>
      <label className="block font-label text-xs uppercase tracking-[0.2em] mb-2" style={{ color: "rgba(163,171,189,0.7)" }}>
        {label}
      </label>
      {multiline ? (
        <textarea
          rows={3}
          value={form[key]}
          onChange={(e) => setForm((f) => ({ ...f, [key]: e.target.value }))}
          placeholder={placeholder}
          className="fai-input w-full resize-none"
        />
      ) : (
        <input
          type="text"
          value={form[key]}
          onChange={(e) => setForm((f) => ({ ...f, [key]: e.target.value }))}
          placeholder={placeholder}
          className="fai-input w-full"
        />
      )}
    </div>
  );

  return (
    <main
      className="min-h-screen pt-28 pb-20 px-6 max-w-2xl mx-auto"
      style={{ position: "relative", zIndex: 10 }}
    >
      <div className="mb-10">
        <span
          className="block font-label text-xs uppercase tracking-[0.3em] mb-2"
          style={{ color: "#00F0FF" }}
        >
          {role ? (ROLE_LABEL[role] ?? role) : "Member"}
        </span>
        <h1 className="font-headline text-4xl font-black tracking-tighter text-on-surface">
          My Profile
        </h1>
        <p className="font-body text-xs mt-1" style={{ color: "rgba(163,171,189,0.5)" }}>
          {user.email}
        </p>
      </div>

      <div className="glass neon-border p-8 flex flex-col gap-6">
        {field("full_name", "Full Name", "Your full name")}
        {field("location", "Location", "City, State")}
        {field("certifications", "Certifications", "e.g. AIDA 2, PADI Freediver")}
        {field("bio", "Bio", "Tell the community about yourself…", true)}

        {error && (
          <p className="font-body text-sm" style={{ color: "#ff716c" }}>{error}</p>
        )}

        <div className="flex items-center gap-4">
          <button
            onClick={handleSave}
            disabled={saving}
            className="btn-primary text-sm py-3 px-8"
          >
            {saving ? "Saving…" : "Save Changes"}
          </button>
          {saved && (
            <span className="font-label text-xs uppercase tracking-widest" style={{ color: "#00F0FF" }}>
              Saved
            </span>
          )}
        </div>
      </div>

      <button
        onClick={() => router.push("/dashboard")}
        className="mt-8 btn-outline text-sm"
      >
        ← Back to Dashboard
      </button>
    </main>
  );
}
