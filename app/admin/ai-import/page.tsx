"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { useAuth } from "@/context/AuthContext";
import { supabase, isSupabaseConfigured } from "@/lib/supabaseClient";

function slugify(s: string) {
  return s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

function parseAIOutput(raw: string): { title: string; meta: string; content: string } {
  const titleMatch  = raw.match(/===TITLE===\s*([\s\S]*?)(?====META===|===CONTENT===|===END===|$)/i);
  const metaMatch   = raw.match(/===META===\s*([\s\S]*?)(?====TITLE===|===CONTENT===|===END===|$)/i);
  const contentMatch = raw.match(/===CONTENT===\s*([\s\S]*?)(?====TITLE===|===META===|===END===|$)/i);

  return {
    title:   titleMatch?.[1]?.trim()   ?? "",
    meta:    metaMatch?.[1]?.trim()    ?? "",
    content: contentMatch?.[1]?.trim() ?? "",
  };
}

type PreviewTab = "write" | "preview";

export default function AIImportPage() {
  const { user, loading, role } = useAuth();
  const router = useRouter();

  const [raw, setRaw]           = useState("");
  const [title, setTitle]       = useState("");
  const [slug, setSlug]         = useState("");
  const [slugManual, setSlugManual] = useState(false);
  const [metaDesc, setMetaDesc] = useState("");
  const [content, setContent]   = useState("");
  const [slugConflict, setSlugConflict] = useState(false);
  const [previewTab, setPreviewTab] = useState<PreviewTab>("write");
  const [publishing, setPublishing] = useState(false);
  const [msg, setMsg]           = useState<{ text: string; ok: boolean } | null>(null);
  const [parsed, setParsed]     = useState(false);

  const canAccess  = role === "admin" || role === "president" || role === "content_leader";
  const canPublish = role === "admin" || role === "president";

  // Auth guard
  useEffect(() => {
    if (!loading && !user) { router.push("/login"); return; }
    if (!loading && role && !canAccess) { router.push("/dashboard"); return; }
  }, [user, loading, role, router, canAccess]);

  // Parse whenever raw changes
  useEffect(() => {
    // The parsed fields are edited by hand afterwards, so they are state, not a memo of `raw`.
    // eslint-disable-next-line react-hooks/set-state-in-effect -- re-seeded only when the pasted text changes
    if (!raw.trim()) { setParsed(false); return; }
    const { title: t, meta: m, content: c } = parseAIOutput(raw);
    if (t || c) {
      setTitle(t);
      if (!slugManual) setSlug(slugify(t));
      setMetaDesc(m);
      setContent(c);
      setParsed(true);
    }
  }, [raw]); // eslint-disable-line react-hooks/exhaustive-deps

  // Slug conflict check
  const checkSlug = useCallback(async (s: string) => {
    if (!s || !isSupabaseConfigured) return;
    const { data } = await supabase.from("posts").select("id").eq("slug", s);
    setSlugConflict((data?.length ?? 0) > 0);
  }, []);

  // eslint-disable-next-line react-hooks/set-state-in-effect -- every setState in it runs after an await
  useEffect(() => { checkSlug(slug); }, [slug, checkSlug]);

  const handleTitleChange = (val: string) => {
    setTitle(val);
    if (!slugManual) setSlug(slugify(val));
  };

  const handlePublish = async () => {
    if (!user || !isSupabaseConfigured || slugConflict || !title || !content) return;
    setPublishing(true);
    setMsg(null);
    const { error } = await supabase.from("posts").insert({
      title,
      slug,
      meta_description: metaDesc,
      content,
      is_published: canPublish,
      author_id: user.id,
    });
    setPublishing(false);
    if (error) {
      setMsg({ text: error.message, ok: false });
    } else {
      setMsg({ text: "Published!", ok: true });
      setTimeout(() => router.push("/admin/cms"), 1200);
    }
  };

  const canSubmit = parsed && !!title && !!content && !slugConflict && !publishing;

  if (loading || !user || !canAccess) return null;

  return (
    <div className="min-h-screen flex flex-col" style={{ background: "#060e1b", position: "relative", zIndex: 10 }}>
      {/* Header */}
      <header
        className="flex items-center justify-between px-6 h-16 shrink-0"
        style={{ borderBottom: "1px solid rgba(var(--fai-accent-rgb),0.1)", background: "rgba(6,14,27,0.95)" }}
      >
        <div className="flex items-center gap-4">
          <Link href="/admin/cms" className="font-label text-xs uppercase tracking-wider" style={{ color: "rgba(163,171,189,0.7)" }}>
            ← CMS
          </Link>
          <span className="font-headline text-sm font-bold text-on-surface">AI Import</span>
        </div>
        <div className="flex items-center gap-3">
          {msg && (
            <span className="font-body text-xs" style={{ color: msg.ok ? "var(--fai-accent)" : "#ff716c" }}>
              {msg.text}
            </span>
          )}
          {canPublish ? (
            <button
              onClick={handlePublish}
              disabled={!canSubmit}
              className="btn-primary text-xs py-2 px-5"
              style={{ opacity: canSubmit ? 1 : 0.4 }}
            >
              {publishing ? "Publishing…" : "Publish"}
            </button>
          ) : (
            <span className="font-label text-[10px] uppercase tracking-wider px-3 py-2" style={{ color: "rgba(163,171,189,0.4)", border: "1px solid rgba(163,171,189,0.15)" }}>
              Draft only — ask president to publish
            </span>
          )}
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden">
        {/* Left: paste area */}
        <div
          className="flex flex-col shrink-0 overflow-y-auto px-6 py-6 gap-4"
          style={{ width: "40%", borderRight: "1px solid rgba(var(--fai-accent-rgb),0.08)" }}
        >
          <div>
            <label className="block font-label text-xs uppercase tracking-widest text-on-surface-variant mb-2">
              Paste AI Output
            </label>
            <p className="font-body text-xs text-on-surface-variant mb-3" style={{ color: "rgba(163,171,189,0.5)", lineHeight: 1.6 }}>
              Paste the AI response here. It must contain the <code style={{ color: "var(--fai-accent)" }}>===TITLE===</code>,{" "}
              <code style={{ color: "var(--fai-accent)" }}>===META===</code>, and{" "}
              <code style={{ color: "var(--fai-accent)" }}>===CONTENT===</code> markers.
            </p>
            <textarea
              value={raw}
              onChange={(e) => setRaw(e.target.value)}
              className="fai-input font-body text-xs leading-relaxed"
              style={{ minHeight: "55vh", resize: "vertical" }}
              placeholder={`===TITLE===\nFreedom Below the Surface: …\n\n===META===\nOne-sentence SEO description …\n\n===CONTENT===\n## Introduction\n…\n\n===END===`}
            />
          </div>

          {/* Parsed indicator */}
          {raw.trim() && (
            <div className="flex items-center gap-2">
              <span
                className="material-symbols-outlined text-sm"
                style={{ color: parsed ? "var(--fai-accent)" : "#ff716c", fontVariationSettings: "'FILL' 1" }}
              >
                {parsed ? "check_circle" : "error"}
              </span>
              <span className="font-label text-[10px] uppercase tracking-wider" style={{ color: parsed ? "var(--fai-accent)" : "#ff716c" }}>
                {parsed ? "Parsed successfully" : "Could not find ===TITLE=== or ===CONTENT=== markers"}
              </span>
            </div>
          )}

          {/* Prompt reference */}
          <details style={{ borderTop: "1px solid rgba(var(--fai-accent-rgb),0.08)", paddingTop: "1rem", marginTop: "0.5rem" }}>
            <summary className="font-label text-[10px] uppercase tracking-wider cursor-pointer" style={{ color: "rgba(163,171,189,0.5)" }}>
              Show AI Prompt
            </summary>
            <pre
              className="font-body text-xs mt-3 p-4 overflow-x-auto select-all"
              style={{
                background: "rgba(var(--fai-accent-rgb),0.04)",
                border: "1px solid rgba(var(--fai-accent-rgb),0.12)",
                color: "#a3abbd",
                lineHeight: 1.65,
                whiteSpace: "pre-wrap",
                wordBreak: "break-word",
              }}
            >
{`Write a freediving blog article for the Freediving Association of India website (freedivingindia.org). The article should be informative, engaging, and relevant to the Indian freediving community.

Guidelines:
- Tone: warm but authoritative — like a passionate expert speaking to curious beginners and intermediate freedivers
- Length: 600–900 words
- Audience: Indian freedivers and those curious about the sport
- Include practical tips, safety awareness, or community insights where natural
- Write in Markdown (use ## for subheadings, **bold** for emphasis, no H1)
- Do NOT include a title inside the content — only subheadings (##) and below

Format your response EXACTLY like this (keep the === markers):

===TITLE===
<Article title, max 70 characters>

===META===
<One-sentence SEO description, max 155 characters>

===CONTENT===
<Full markdown article body — no H1 title, start with ## or a short intro paragraph>

===END===

Suggested topics (pick one or propose your own):
- Equalisation techniques for deeper dives
- How to build a longer breath-hold through CO₂ tables
- Understanding shallow water blackout and how to prevent it
- The mental side of freediving: relaxation under pressure
- Best times of year to freedive at Indian dive sites
- Freediving vs scuba diving: which is right for you?
- Warmup routines before an open-water session
- Freediving nutrition and hydration for Indian climates`}
            </pre>
          </details>
        </div>

        {/* Right: parsed fields */}
        <div className="flex flex-col flex-1 overflow-y-auto px-8 py-6 gap-5">
          {/* Title */}
          <div>
            <label className="block font-label text-xs uppercase tracking-widest text-on-surface-variant mb-2">Title</label>
            <input
              type="text"
              value={title}
              onChange={(e) => handleTitleChange(e.target.value)}
              className="fai-input text-xl font-headline font-bold"
              placeholder="Parsed from AI output…"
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
              onChange={(e) => { setSlug(slugify(e.target.value)); setSlugManual(true); }}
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
              onChange={(e) => setMetaDesc(e.target.value)}
              className="fai-input text-sm"
              placeholder="SEO description (max 160 chars)"
              maxLength={170}
            />
          </div>

          {/* Content write/preview */}
          <div>
            <div className="flex gap-0 mb-0" style={{ borderBottom: "1px solid rgba(var(--fai-accent-rgb),0.15)" }}>
              {(["write", "preview"] as PreviewTab[]).map((t) => (
                <button
                  key={t}
                  onClick={() => setPreviewTab(t)}
                  className="font-label text-xs uppercase tracking-wider px-5 py-3 transition-all"
                  style={{
                    color: previewTab === t ? "var(--fai-accent)" : "rgba(163,171,189,0.6)",
                    borderBottom: previewTab === t ? "2px solid var(--fai-accent)" : "2px solid transparent",
                    marginBottom: "-1px",
                  }}
                >
                  {t}
                </button>
              ))}
            </div>

            {previewTab === "write" ? (
              <textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                className="fai-input font-body text-sm leading-relaxed"
                style={{ minHeight: "50vh", resize: "vertical", borderTop: "none" }}
                placeholder="Parsed markdown content will appear here…"
              />
            ) : (
              <div
                className="fai-input prose prose-invert prose-sm max-w-none overflow-y-auto"
                style={{ minHeight: "50vh", borderTop: "none" }}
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
