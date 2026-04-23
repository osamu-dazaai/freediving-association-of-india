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
        background: "rgba(0,240,255,0.12)",
        border: "1px solid rgba(0,240,255,0.35)",
        color: "#00F0FF",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        cursor: "pointer",
        backdropFilter: "blur(8px)",
        boxShadow: "0 0 16px rgba(0,240,255,0.15)",
        transition: "background 0.2s, box-shadow 0.2s",
      }}
      onMouseEnter={(e) => {
        (e.currentTarget as HTMLButtonElement).style.background = "rgba(0,240,255,0.22)";
        (e.currentTarget as HTMLButtonElement).style.boxShadow = "0 0 24px rgba(0,240,255,0.3)";
      }}
      onMouseLeave={(e) => {
        (e.currentTarget as HTMLButtonElement).style.background = "rgba(0,240,255,0.12)";
        (e.currentTarget as HTMLButtonElement).style.boxShadow = "0 0 16px rgba(0,240,255,0.15)";
      }}
    >
      <span className="material-symbols-outlined" style={{ fontSize: 20 }}>arrow_upward</span>
    </button>
  );
}
