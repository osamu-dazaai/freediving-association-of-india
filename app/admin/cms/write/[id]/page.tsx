"use client";

import { useEffect, useState, useCallback, useRef } from "react";
import { useRouter, useParams } from "next/navigation";
import Link from "next/link";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { useAuth } from "@/context/AuthContext";
import { supabase, isSupabaseConfigured } from "@/lib/supabaseClient";

type Tab = "write" | "preview";

function slugify(s: string) {
  return s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export default function CMSEditor() {
  const { user, loading, role } = useAuth();
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const isNew = params.id === "new";

  const [tab, setTab]           = useState<Tab>("write");
  const [title, setTitle]       = useState("");
  const [slug, setSlug]         = useState("");
  const [slugManual, setSlugManual] = useState(false);
  const [metaDesc, setMetaDesc] = useState("");
  const [content, setContent]   = useState("");
  const [isPublished, setIsPublished] = useState(false);

  const [fetching, setFetching]   = useState(!isNew);
  const [saving, setSaving]       = useState(false);
  const [saveMsg, setSaveMsg]     = useState<string | null>(null);
  const [dirty, setDirty]         = useState(false);
  const [slugConflict, setSlugConflict] = useState(false);

  const autosaveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const canAccess  = role === "admin" || role === "president" || role === "content_leader";
  const canPublish = role === "admin" || role === "president";

  // ── Auth guard ────────────────────────────────────────────────────────────
  useEffect(() => {
    if (!loading && !user) { router.push("/login"); return; }
    if (!loading && role && !canAccess) { router.push("/dashboard"); return; }
  }, [user, loading, role, router, canAccess]);

  // ── Load existing post ────────────────────────────────────────────────────
  useEffect(() => {
    if (isNew || !isSupabaseConfigured) { setFetching(false); return; }
    supabase
      .from("posts")
      .select("*")
      .eq("id", params.id)
      .single()
      .then(({ data, error }) => {
        if (error || !data) { router.push("/admin/cms"); return; }
        setTitle(data.title);
        setSlug(data.slug);
        setSlugManual(true);
        setMetaDesc(data.meta_description ?? "");
        setContent(data.content);
        setIsPublished(data.is_published);
        setFetching(false);
      });
  }, [isNew, params.id, router]);

  // ── Slug auto-gen from title ──────────────────────────────────────────────
  const handleTitleChange = (val: string) => {
    setTitle(val);
    setDirty(true);
    if (!slugManual) setSlug(slugify(val));
  };

  // ── Slug uniqueness check ─────────────────────────────────────────────────
  const checkSlug = useCallback(async (s: string) => {
    if (!s || !isSupabaseConfigured) return;
    let q = supabase.from("posts").select("id").eq("slug", s);
    if (!isNew) q = q.neq("id", params.id);
    const { data } = await q;
    setSlugConflict((data?.length ?? 0) > 0);
  }, [isNew, params.id]);

  useEffect(() => { checkSlug(slug); }, [slug, checkSlug]);

  // ── Save (draft or publish) ───────────────────────────────────────────────
  const save = useCallback(async (publish?: boolean) => {
    if (!user || !isSupabaseConfigured || slugConflict) return;
    setSaving(true);
    setSaveMsg(null);

    const payload = {
      title,
      slug,
      meta_description: metaDesc,
      content,
      is_published: publish !== undefined ? publish : isPublished,
      author_id: user.id,
    };

    let error;
    let newId: string | null = null;

    if (isNew) {
      const { data, error: e } = await supabase.from("posts").insert(payload).select("id").single();
      error = e;
      newId = data?.id ?? null;
    } else {
      ({ error } = await supabase.from("posts").update(payload).eq("id", params.id));
    }

    if (error) {
      setSaveMsg(error.message);
    } else {
      setIsPublished(payload.is_published);
      setDirty(false);
      setSaveMsg(publish ? "Published!" : "Saved as draft.");
      if (isNew && newId) router.replace(`/admin/cms/write/${newId}`);
    }
    setSaving(false);
  }, [user, title, slug, metaDesc, content, isPublished, isNew, params.id, slugConflict, router]);

  // ── Autosave on content change (debounced 3s) ─────────────────────────────
  useEffect(() => {
    if (!dirty || isNew) return;
    if (autosaveTimer.current) clearTimeout(autosaveTimer.current);
    autosaveTimer.current = setTimeout(() => { save(); }, 3000);
    return () => { if (autosaveTimer.current) clearTimeout(autosaveTimer.current); };
  }, [title, slug, metaDesc, content, dirty, isNew, save]);

  const handleDelete = async () => {
    if (isNew) return;
    if (!confirm("Permanently delete this post?")) return;
    await supabase.from("posts").delete().eq("id", params.id);
    router.push("/admin/cms");
  };

  if (loading || !user || !canAccess || fetching) return null;

  return (
    <div
      className="min-h-screen flex flex-col"
      style={{ background: "#060e1b", position: "relative", zIndex: 10 }}
    >
      {/* Top bar — no site navbar inside editor */}
      <header
        className="flex items-center justify-between px-6 h-16 shrink-0"
        style={{ borderBottom: "1px solid rgba(0,240,255,0.1)", background: "rgba(6,14,27,0.95)" }}
      >
        <div className="flex items-center gap-4">
          <Link
            href="/admin/cms"
            className="font-label text-xs uppercase tracking-wider"
            style={{ color: "rgba(163,171,189,0.7)" }}
          >
            ← CMS
          </Link>
          <span className="font-headline text-sm font-bold text-on-surface">
            {isNew ? "New Post" : title || "Untitled"}
          </span>
          {dirty && !isNew && (
            <span className="font-label text-[10px] uppercase tracking-wider" style={{ color: "rgba(163,171,189,0.5)" }}>
              Unsaved
            </span>
          )}
        </div>

        <div className="flex items-center gap-3">
          {saveMsg && (
            <span
              className="font-body text-xs"
              style={{ color: saveMsg.includes("!") || saveMsg.includes("draft") ? "#00F0FF" : "#ff716c" }}
            >
              {saveMsg}
            </span>
          )}
          {!isNew && (
            <button
              onClick={handleDelete}
              className="font-label text-xs uppercase tracking-wider px-3 py-2"
              style={{ color: "#ff716c", border: "1px solid rgba(255,113,108,0.3)" }}
            >
              Delete
            </button>
          )}
          <button
            onClick={() => save(false)}
            disabled={saving || slugConflict}
            className="font-label text-xs uppercase tracking-wider px-4 py-2 transition-all"
            style={{ background: "rgba(57,71,95,0.5)", color: "#a3abbd", border: "1px solid rgba(0,240,255,0.2)" }}
          >
            {saving ? "Saving…" : "Save Draft"}
          </button>
          {canPublish && (
            <button
              onClick={() => save(true)}
              disabled={saving || slugConflict}
              className="btn-primary text-xs py-2 px-5"
            >
              {isPublished ? "Update" : "Publish"}
            </button>
          )}
          {!canPublish && (
            <span className="font-label text-[10px] uppercase tracking-wider px-3 py-2" style={{ color: "rgba(163,171,189,0.4)", border: "1px solid rgba(163,171,189,0.15)" }}>
              Draft only — ask president to publish
            </span>
          )}
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden">
        {/* Left: meta fields + editor */}
        <div className="flex flex-col flex-1 overflow-y-auto px-8 py-6 gap-5">
          {/* Title */}
          <div>
            <label className="block font-label text-xs uppercase tracking-widest text-on-surface-variant mb-2">Title</label>
            <input
              type="text"
              value={title}
              onChange={(e) => handleTitleChange(e.target.value)}
              className="fai-input text-xl font-headline font-bold"
              placeholder="Post title…"
              required
            />
          </div>

          {/* Slug */}
          <div>
            <label className="block font-label text-xs uppercase tracking-widest text-on-surface-variant mb-2">
              Slug {slugConflict && <span style={{ color: "#ff716c" }}>— already in use</span>}
            </label>
            <input
              type="text"
              value={slug}
              onChange={(e) => { setSlug(e.target.value); setSlugManual(true); setDirty(true); }}
              className="fai-input font-body text-sm"
              placeholder="url-friendly-slug"
            />
          </div>

          {/* Meta description */}
          <div>
            <label className="block font-label text-xs uppercase tracking-widest text-on-surface-variant mb-2">
              Meta Description
              <span className="ml-2 normal-case" style={{ color: metaDesc.length > 160 ? "#ff716c" : "rgba(163,171,189,0.6)" }}>
                {metaDesc.length}/160
              </span>
            </label>
            <input
              type="text"
              value={metaDesc}
              onChange={(e) => { setMetaDesc(e.target.value); setDirty(true); }}
              className="fai-input text-sm"
              placeholder="SEO description (max 160 chars)"
              maxLength={170}
            />
          </div>

          {/* Write / Preview tabs */}
          <div>
            <div className="flex gap-0 mb-0" style={{ borderBottom: "1px solid rgba(0,240,255,0.15)" }}>
              {(["write", "preview"] as Tab[]).map((t) => (
                <button
                  key={t}
                  onClick={() => setTab(t)}
                  className="font-label text-xs uppercase tracking-wider px-5 py-3 transition-all"
                  style={{
                    color:        tab === t ? "#00F0FF" : "rgba(163,171,189,0.6)",
                    borderBottom: tab === t ? "2px solid #00F0FF" : "2px solid transparent",
                    marginBottom: "-1px",
                  }}
                >
                  {t}
                </button>
              ))}
            </div>

            {tab === "write" ? (
              <textarea
                value={content}
                onChange={(e) => { setContent(e.target.value); setDirty(true); }}
                className="fai-input font-body text-sm leading-relaxed"
                style={{ minHeight: "60vh", resize: "vertical", borderTop: "none" }}
                placeholder="Write in Markdown…"
              />
            ) : (
              <div
                className="fai-input prose prose-invert prose-sm max-w-none overflow-y-auto"
                style={{ minHeight: "60vh", borderTop: "none" }}
              >
                {content ? (
                  <ReactMarkdown remarkPlugins={[remarkGfm]}>{content}</ReactMarkdown>
                ) : (
                  <p style={{ color: "rgba(163,171,189,0.4)" }}>Nothing to preview yet.</p>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
