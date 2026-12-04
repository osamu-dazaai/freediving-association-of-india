"use client";

import { useEffect, useState } from "react";

export default function BackToTop() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 400);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  if (!visible) return null;

  return (
    <button
      onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
      aria-label="Back to top"
      style={{
        position: "fixed",
        bottom: "2rem",
        right: "1.5rem",
        zIndex: 200,
        width: 44,
        height: 44,
        borderRadius: "50%",
        background: "rgba(var(--fai-accent-rgb),0.12)",
        border: "1px solid rgba(var(--fai-accent-rgb),0.35)",
        color: "var(--fai-accent)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        cursor: "pointer",
        backdropFilter: "blur(8px)",
        transition: "background 0.2s",
      }}
      onMouseEnter={(e) => {
        (e.currentTarget as HTMLButtonElement).style.background = "rgba(var(--fai-accent-rgb),0.22)";
      }}
      onMouseLeave={(e) => {
        (e.currentTarget as HTMLButtonElement).style.background = "rgba(var(--fai-accent-rgb),0.12)";
      }}
    >
      <span className="material-symbols-outlined" style={{ fontSize: 20 }}>arrow_upward</span>
    </button>
  );
}
