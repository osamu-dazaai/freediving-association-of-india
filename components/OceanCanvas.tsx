"use client";

import { useEffect, useRef } from "react";

const DEPTH_KEYS = [
  { p: 0.00, r:  6, g: 14, b: 27  },
  { p: 0.20, r:  7, g: 22, b: 40  },
  { p: 0.35, r:  6, g: 28, b: 72  },
  { p: 0.50, r:  5, g: 20, b: 58  },
  { p: 0.65, r:  4, g: 13, b: 42  },
  { p: 0.80, r:  3, g:  9, b: 28  },
  { p: 1.00, r:  2, g:  5, b: 14  },
];

function sampleDepthColor(progress: number) {
  let lo = DEPTH_KEYS[0], hi = DEPTH_KEYS[DEPTH_KEYS.length - 1];
  for (let i = 0; i < DEPTH_KEYS.length - 1; i++) {
    if (progress >= DEPTH_KEYS[i].p && progress <= DEPTH_KEYS[i + 1].p) {
      lo = DEPTH_KEYS[i]; hi = DEPTH_KEYS[i + 1]; break;
    }
  }
  const t = lo.p === hi.p ? 0 : (progress - lo.p) / (hi.p - lo.p);
  const r = Math.round(lo.r + (hi.r - lo.r) * t);
  const g = Math.round(lo.g + (hi.g - lo.g) * t);
  const b = Math.round(lo.b + (hi.b - lo.b) * t);
  return `rgb(${r},${g},${b})`;
}

export default function OceanCanvas() {
  const layerBaseRef = useRef<HTMLDivElement>(null);
  const layerCausticsRef = useRef<HTMLDivElement>(null);
  const layerBloomRef = useRef<HTMLDivElement>(null);
  const layerAbyssRef = useRef<HTMLDivElement>(null);
  const gaugeDepthRef = useRef<HTMLDivElement>(null);
  const gaugeDotRef = useRef<HTMLDivElement>(null);
  const bubblesRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Create bubbles
    const bubbleContainer = bubblesRef.current;
    if (bubbleContainer) {
      const BUBBLE_COUNT = 12;
      for (let i = 0; i < BUBBLE_COUNT; i++) {
        const b = document.createElement("div");
        b.className = "bubble";
        const size = 4 + Math.random() * 14;
        const dx = (Math.random() - 0.5) * 120;
        const delay = Math.random() * 18;
        const duration = 12 + Math.random() * 16;
        const op = 0.15 + Math.random() * 0.35;
        b.style.cssText = `
          width:${size}px;height:${size}px;
          --dx:${dx}px;--op:${op};
          animation-duration:${duration}s;
          animation-delay:-${delay}s;
          margin-left:${(Math.random() - 0.5) * 200}px;
        `;
        bubbleContainer.appendChild(b);
      }
    }

    // Scroll handler
    const onScroll = () => {
      const scrollTop = window.scrollY;
      const maxScroll =
        document.documentElement.scrollHeight - window.innerHeight;
      const progress = maxScroll > 0 ? Math.min(scrollTop / maxScroll, 1) : 0;

      // Background color
      if (layerBaseRef.current) {
        layerBaseRef.current.style.background = sampleDepthColor(progress);
      }

      // Caustics fade
      if (layerCausticsRef.current) {
        layerCausticsRef.current.style.opacity = String(
          Math.max(0, 1 - progress / 0.15)
        );
      }

      // Bloom appears 30-60%
      if (layerBloomRef.current) {
        const bloom =
          progress < 0.3
            ? 0
            : progress < 0.6
            ? (progress - 0.3) / 0.3
            : 1 - (progress - 0.6) / 0.4;
        layerBloomRef.current.style.opacity = String(Math.max(0, bloom));
      }

      // Abyss vignette 70%+
      if (layerAbyssRef.current) {
        layerAbyssRef.current.style.opacity = String(
          Math.max(0, (progress - 0.7) / 0.3)
        );
      }

      // Depth gauge
      const depthM = Math.round(progress * 40);
      if (gaugeDepthRef.current) {
        gaugeDepthRef.current.textContent = `-${depthM}m`;
      }
      if (gaugeDotRef.current) {
        gaugeDotRef.current.style.top = `${progress * 100}%`;
      }

      // Scroll-reveal elements
      document.querySelectorAll<HTMLElement>(".reveal, .reveal-left, .reveal-right").forEach((el) => {
        const rect = el.getBoundingClientRect();
        if (rect.top < window.innerHeight * 0.88) {
          el.classList.add("in");
        }
      });
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <>
      {/* Fixed ocean layers */}
      <div
        ref={layerBaseRef}
        style={{
          position: "fixed", inset: 0, zIndex: 0,
          background: "rgb(6,14,27)",
          transition: "background 0.6s ease",
        }}
      />
      <div
        ref={layerCausticsRef}
        style={{
          position: "fixed", inset: 0, zIndex: 1,
          background:
            "radial-gradient(ellipse 90% 40% at 50% -5%, rgba(0,240,255,0.14) 0%, transparent 65%)",
          pointerEvents: "none",
          transition: "opacity 0.5s ease",
        }}
      />
      <div
        ref={layerBloomRef}
        style={{
          position: "fixed", inset: 0, zIndex: 1,
          background:
            "radial-gradient(ellipse 100% 80% at 50% 50%, rgba(5,30,90,0.6) 0%, transparent 70%)",
          pointerEvents: "none", opacity: 0,
          transition: "opacity 0.6s ease",
        }}
      />
      <div
        ref={layerAbyssRef}
        style={{
          position: "fixed", inset: 0, zIndex: 1,
          background:
            "radial-gradient(ellipse 80% 80% at 50% 50%, transparent 20%, rgba(0,0,8,0.7) 100%)",
          pointerEvents: "none", opacity: 0,
          transition: "opacity 0.8s ease",
        }}
      />

      {/* Dive rope */}
      <div
        style={{
          position: "fixed", left: "50%", top: 0,
          transform: "translateX(-50%)",
          width: 2, height: "100vh", zIndex: 5, pointerEvents: "none",
          background:
            "linear-gradient(180deg, transparent 0%, rgba(143,245,255,0.5) 8%, rgba(143,245,255,0.2) 60%, rgba(143,245,255,0.05) 88%, transparent 100%)",
          boxShadow: "0 0 8px rgba(0,240,255,0.15)",
        }}
      />

      {/* Bubbles container */}
      <div
        ref={bubblesRef}
        style={{ position: "fixed", inset: 0, zIndex: 4, pointerEvents: "none" }}
      />

      {/* Depth gauge */}
      <div
        style={{
          position: "fixed", left: "1.25rem", top: "50%",
          transform: "translateY(-50%)",
          zIndex: 50, display: "flex", flexDirection: "column",
          alignItems: "center", height: "55vh",
        }}
      >
        <div
          style={{
            fontFamily: "var(--font-headline)",
            fontSize: "0.5rem", letterSpacing: "0.12em",
            color: "rgba(0,240,255,0.5)", textTransform: "uppercase",
            marginBottom: 6,
          }}
        >
          DEPTH
        </div>
        <div
          style={{
            position: "relative", width: 2, flex: 1,
            background: "rgba(0,240,255,0.1)",
          }}
        >
          <div
            ref={gaugeDotRef}
            style={{
              position: "absolute", left: "50%",
              transform: "translateX(-50%)",
              width: 10, height: 10, borderRadius: "50%",
              background: "#00F0FF",
              boxShadow: "0 0 10px #00F0FF, 0 0 22px rgba(0,240,255,0.35)",
              transition: "top 0.35s ease",
              top: "0%",
            }}
          />
        </div>
        <div
          ref={gaugeDepthRef}
          style={{
            fontFamily: "var(--font-headline)",
            fontSize: "0.6rem", fontWeight: 700,
            letterSpacing: "0.15em", color: "#00F0FF",
            marginTop: 7, minWidth: "2.5rem", textAlign: "center",
          }}
        >
          0m
        </div>
      </div>
    </>
  );
}
