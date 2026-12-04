"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { supabase, isSupabaseConfigured } from "@/lib/supabaseClient";

type PostStatus = "draft" | "submitted" | "published";

interface Post {
  id:               string;
  title:            string;
  slug:             string;
  status:           PostStatus;
  meta_description: string | null;
  created_at:       string;
  updated_at:       string;
}

const STATUS_STYLE: Record<PostStatus, { bg: string; color: string; border: string; label: string }> = {
  draft:     { bg: "rgba(57,71,95,0.5)",     color: "#a3abbd", border: "rgba(163,171,189,0.2)", label: "Draft" },
  submitted: { bg: "rgba(255,190,60,0.12)",  color: "#ffbe3c", border: "rgba(255,190,60,0.35)", label: "Pending Review" },
  published: { bg: "rgba(var(--fai-accent-rgb),0.1)",    color: "var(--fai-accent)", border: "rgba(var(--fai-accent-rgb),0.3)",   label: "Published" },
};

export default function CMSDashboard() {
  const { user, loading, role } = useAuth();
  const router = useRouter();
  const [posts, setPosts]         = useState<Post[]>([]);
  const [fetching, setFetching]   = useState(isSupabaseConfigured);
  const [actionId, setActionId]   = useState<string | null>(null);
  const [error, setError]         = useState<string | null>(null);

  const canAccess  = role === "admin" || role === "president" || role === "content_leader";
  const canApprove = role === "admin" || role === "president";

  useEffect(() => {
    if (!loading && !user) { router.push("/login"); return; }
    if (!loading && role && !canAccess) { router.push("/dashboard"); return; }
  }, [user, loading, role, router, canAccess]);

  useEffect(() => {
    // Not allowed yet: the effect above redirects; keep the spinner until then.
    if (!user || !canAccess || !isSupabaseConfigured) return;
    supabase
      .from("posts")
      .select("id, title, slug, status, meta_description, created_at, updated_at")
      .order("created_at", { ascending: false })
      .then(({ data }) => { setPosts((data as Post[]) ?? []); setFetching(false); });
  }, [user, role, canAccess]);

  const updateStatus = async (id: string, status: PostStatus) => {
    setActionId(id);
    setError(null);
    const { error: err } = await supabase
      .from("posts")
      .update({ status, is_published: status === "published" })
      .eq("id", id);
    if (err) { setError(err.message); }
    else { setPosts((prev) => prev.map((p) => p.id === id ? { ...p, status } : p)); }
    setActionId(null);
  };

  const handleDelete = async (id: string, title: string) => {
    if (!confirm(`Delete "${title}"? This cannot be undone.`)) return;
    const { error: err } = await supabase.from("posts").delete().eq("id", id);
    if (err) { setError(err.message); return; }
    setPosts((prev) => prev.filter((p) => p.id !== id));
  };

  if (loading || !user || !canAccess) return null;

  const pendingCount = posts.filter((p) => p.status === "submitted").length;

  return (
    <main className="min-h-screen pt-28 pb-20 px-6 max-w-5xl mx-auto" style={{ position: "relative", zIndex: 10 }}>
      <div className="flex items-end justify-between mb-10">
        <div>
          <span className="block font-label text-xs uppercase tracking-[0.15em] mb-2" style={{ color: "var(--fai-accent)" }}>
            Admin · Content
          </span>
          <h1 className="font-headline text-4xl font-bold tracking-tight text-on-surface">CMS Dashboard</h1>
          {pendingCount > 0 && canApprove && (
            <p className="font-body text-sm mt-1" style={{ color: "#ffbe3c" }}>
              {pendingCount} post{pendingCount > 1 ? "s" : ""} pending review
            </p>
          )}
        </div>
        <div className="flex gap-3">
          <Link href="/admin/ai-import" className="font-label text-sm py-3 px-5 uppercase tracking-wider transition-all" style={{ background: "rgba(var(--fai-accent-rgb),0.08)", color: "var(--fai-accent)", border: "1px solid rgba(var(--fai-accent-rgb),0.3)" }}>
            AI Import
          </Link>
          <Link href="/admin/cms/write/new" className="btn-primary text-sm py-3 px-6">+ New Post</Link>
        </div>
      </div>

      {error && <p className="mb-6 text-sm font-body" style={{ color: "#ff716c" }}>{error}</p>}

      {fetching ? (
        <p className="font-body text-on-surface-variant">Loading posts…</p>
      ) : posts.length === 0 ? (
        <div className="glass neon-border p-12 text-center">
          <p className="font-body text-on-surface-variant">No posts yet. Create your first one.</p>
        </div>
      ) : (
        <div className="glass neon-border overflow-hidden">
          <div className="grid px-6 py-3 text-left" style={{ gridTemplateColumns: "1fr 9rem 9rem 9rem 10rem", borderBottom: "1px solid rgba(var(--fai-accent-rgb),0.1)" }}>
            {["Title", "Status", "Created", "Updated", "Actions"].map((h) => (
              <span key={h} className="font-label text-[10px] uppercase tracking-widest text-on-surface-variant">{h}</span>
            ))}
          </div>

          {posts.map((post) => {
            const st = STATUS_STYLE[post.status] ?? STATUS_STYLE.draft;
            return (
              <div key={post.id} className="rec-row grid px-6 py-4 items-center gap-2" style={{ gridTemplateColumns: "1fr 9rem 9rem 9rem 10rem" }}>
                <div>
                  <div className="flex items-center gap-2">
                    <p className="font-body text-sm text-on-surface font-medium truncate max-w-xs">{post.title}</p>
                    {!post.meta_description && (
                      <span
                        className="font-label text-[8px] uppercase tracking-widest px-1.5 py-0.5 shrink-0"
                        style={{ background: "rgba(255,190,60,0.12)", color: "#ffbe3c", border: "1px solid rgba(255,190,60,0.35)", borderRadius: 3 }}
                        title="Missing meta description — add one for better SEO"
                      >
                        No SEO desc
                      </span>
                    )}
                  </div>
                  <p className="font-body text-xs text-on-surface-variant mt-0.5">/{post.slug}</p>
                </div>

                <span className="font-label text-[10px] uppercase tracking-wider px-2 py-1 inline-block w-fit"
                  style={{ background: st.bg, color: st.color, border: `1px solid ${st.border}` }}>
                  {st.label}
                </span>

                <span className="font-body text-xs text-on-surface-variant">
                  {new Date(post.created_at).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                </span>
                <span className="font-body text-xs text-on-surface-variant">
                  {new Date(post.updated_at).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                </span>

                <div className="flex gap-1.5 flex-wrap">
                  {canApprove && post.status === "submitted" && (
                    <button onClick={() => updateStatus(post.id, "published")} disabled={actionId === post.id}
                      className="font-label text-[10px] uppercase tracking-wider px-2 py-1 transition-all"
                      style={{ color: "var(--fai-accent)", background: "rgba(var(--fai-accent-rgb),0.1)", border: "1px solid rgba(var(--fai-accent-rgb),0.3)" }}>
                      Approve
                    </button>
                  )}
                  {canApprove && post.status === "submitted" && (
                    <button onClick={() => updateStatus(post.id, "draft")} disabled={actionId === post.id}
                      className="font-label text-[10px] uppercase tracking-wider px-2 py-1 transition-all"
                      style={{ color: "#ffbe3c", border: "1px solid rgba(255,190,60,0.3)" }}>
                      Reject
                    </button>
                  )}
                  {canApprove && post.status === "published" && (
                    <button onClick={() => updateStatus(post.id, "draft")} disabled={actionId === post.id}
                      className="font-label text-[10px] uppercase tracking-wider px-2 py-1 transition-all"
                      style={{ color: "#a3abbd", border: "1px solid rgba(163,171,189,0.2)" }}>
                      Unpublish
                    </button>
                  )}
                  <Link href={`/admin/cms/write/${post.id}`}
                    className="font-label text-[10px] uppercase tracking-wider px-2 py-1 transition-all"
                    style={{ color: "var(--fai-accent)", border: "1px solid rgba(var(--fai-accent-rgb),0.3)" }}>
                    Edit
                  </Link>
                  <button onClick={() => handleDelete(post.id, post.title)}
                    className="font-label text-[10px] uppercase tracking-wider px-2 py-1 transition-all"
                    style={{ color: "#ff716c", border: "1px solid rgba(255,113,108,0.3)" }}>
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
