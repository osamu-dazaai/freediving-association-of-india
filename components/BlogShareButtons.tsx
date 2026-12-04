"use client";

import { useState } from "react";

interface Props {
  title: string;
  slug: string;
}

export default function BlogShareButtons({ title, slug }: Props) {
  const [copied, setCopied] = useState(false);
  const url = `https://freedivingindia.org/blog/${slug}`;

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(`${title} — ${url}`)}`;

  return (
    <div className="flex items-center gap-3 flex-wrap">
      <span className="font-label text-xs uppercase tracking-widest text-on-surface-variant">Share:</span>
      <button
        onClick={copyLink}
        className="flex items-center gap-2 font-label text-xs uppercase tracking-wider px-4 py-2 transition-all"
        style={{
          background: copied ? "rgba(var(--fai-accent-rgb),0.12)" : "rgba(var(--fai-accent-rgb),0.06)",
          color: copied ? "var(--fai-accent)" : "#a3abbd",
          border: `1px solid ${copied ? "rgba(var(--fai-accent-rgb),0.4)" : "rgba(var(--fai-accent-rgb),0.15)"}`,
          borderRadius: 4,
        }}
      >
        <span className="material-symbols-outlined text-sm">
          {copied ? "check" : "link"}
        </span>
        {copied ? "Copied!" : "Copy Link"}
      </button>
      <a
        href={whatsappUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="flex items-center gap-2 font-label text-xs uppercase tracking-wider px-4 py-2 transition-all"
        style={{
          background: "rgba(37,211,102,0.08)",
          color: "#25d366",
          border: "1px solid rgba(37,211,102,0.25)",
          borderRadius: 4,
        }}
      >
        <span className="material-symbols-outlined text-sm">chat</span>
        WhatsApp
      </a>
    </div>
  );
}
