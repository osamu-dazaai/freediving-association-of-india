"use client";

import { useEffect, useMemo, useRef } from "react";
import type { DepthMilestone } from "@/lib/records";

const PX_PER_M = 30;

/** Historical firsts that are not standing records, shown alongside them. */
const HISTORIC_MILESTONES = [
  {
    depth: 40,
    label: "Milestone · 40m",
    title: "Archana Sankaranarayanan",
    detail: "First Indian woman to reach 40m in CWT",
    isRecord: false,
  },
];

interface Marker {
  depth: number;
  label: string;
  title: string;
  detail: string;
  isRecord: boolean;
}

/** Records + historic firsts on one shallow-to-deep timeline. */
function buildMarkers(milestones: DepthMilestone[]): Marker[] {
  const fromRecords: Marker[] = milestones.map((m) => {
    const genders = new Set(m.records.map((r) => r.gender));
    const scope =
      genders.size > 1 ? "Indian National Record" : genders.has("male") ? "Indian Men's National Record" : "Indian Women's National Record";
    return {
      depth: m.depth,
      label: `${scope} · ${m.depth}m`,
      // One card per depth: three records share 45m, so they are listed together.
      title: [...new Set(m.records.flatMap((r) => r.holders))].join(" / "),
      detail: m.records
        .map((r) => `${r.gender === "male" ? "Men's" : "Women's"} ${r.disciplineLabel} (${r.discipline})`)
        .join(" · "),
      isRecord: true,
    };
  });

  return [...fromRecords, ...HISTORIC_MILESTONES].sort((a, b) => a.depth - b.depth);
}

function buildTicks(maxDepth: number): number[] {
  const ticks: number[] = [];
  for (let d = 0; d <= maxDepth; d += 5) ticks.push(d);
  if (ticks[ticks.length - 1] !== maxDepth) ticks.push(maxDepth);
  return ticks;
}

function getPressure(d: number) { return 1 + d / 10; }
function getLungVol(d: number)  { return (1 / getPressure(d)) * 100; }

interface Particle {
  x: number; y: number; vx: number; vy: number;
  r: number; alpha: number;
  t: 0 | 1;
  life: number; hue: number;
}

export default function DiveAbyss({ milestones }: { milestones: DepthMilestone[] }) {
  const markers    = useMemo(() => buildMarkers(milestones), [milestones]);
  const MAX_DEPTH  = useMemo(() => (markers.length ? Math.max(...markers.map((m) => m.depth)) : 73), [markers]);
  const ROPE_TICKS = useMemo(() => buildTicks(MAX_DEPTH), [MAX_DEPTH]);

  const sectionRef     = useRef<HTMLDivElement>(null);
  const stickyRef      = useRef<HTMLDivElement>(null);
  const canvasRef      = useRef<HTMLCanvasElement>(null);
  const depthContRef   = useRef<HTMLDivElement>(null);
  const depthRef       = useRef<HTMLSpanElement>(null);
  const pressValRef    = useRef<HTMLSpanElement>(null);
  const volValRef      = useRef<HTMLSpanElement>(null);
  const pressBarRef    = useRef<HTMLDivElement>(null);
  const volBarRef      = useRef<HTMLDivElement>(null);
  const lungCircRef    = useRef<HTMLDivElement>(null);
  const markerRefs     = useRef<(HTMLDivElement | null)[]>([]);
  const hudRef         = useRef<HTMLDivElement>(null);
  const gaugeLineRef   = useRef<HTMLDivElement>(null);
  const gaugeDotRef    = useRef<HTMLDivElement>(null);
  const ropeWrapRef    = useRef<HTMLDivElement>(null);

  const pts  = useRef<Particle[]>([]);
  const velY = useRef(0);
  const lastY    = useRef(0);
  const rafId    = useRef(0);

  useEffect(() => {
    const section = sectionRef.current;
    const canvas  = canvasRef.current;
    if (!section || !canvas) return;
    const ctx = canvas.getContext("2d")!;

    let W = (canvas.width  = window.innerWidth);
    let H = (canvas.height = window.innerHeight);

    function initParticles() {
      const arr: Particle[] = [];
      for (let i = 0; i < 220; i++)
        arr.push({ x: Math.random()*W, y: Math.random()*H, vx: (Math.random()-.5)*.4, vy: -(.4+Math.random()*1.3), r: .5+Math.random()*2, alpha: .15+Math.random()*.5, t: 0, life: 1, hue: 200 });
      for (let i = 0; i < 45; i++)
        arr.push({ x: Math.random()*W, y: Math.random()*H, vx: (Math.random()-.5)*.3, vy: -(.3+Math.random()*.9), r: 2+Math.random()*7, alpha: .07+Math.random()*.18, t: 1, life: 1, hue: 190 });
      return arr;
    }
    pts.current = initParticles();

    let time = 0, lastT = performance.now();
    let activeMarker = -1;

    /** Only ever one card on screen: the deepest marker already passed. */
    function showMarker(next: number) {
      if (next === activeMarker) return;
      markerRefs.current.forEach((el, i) => {
        if (!el) return;
        const visible = i === next;
        const fromRight = i % 2 === 1;
        el.style.opacity = visible ? "1" : "0";
        el.style.transform = visible ? "translateX(0)" : fromRight ? "translateX(20px)" : "translateX(-20px)";
      });
      activeMarker = next;
    }

    function tick(now: number) {
      rafId.current = requestAnimationFrame(tick);
      const dt = Math.min((now - lastT) / 16.67, 3);
      lastT = now;
      time += dt;

      const rect  = section!.getBoundingClientRect();
      const range = section!.offsetHeight - window.innerHeight;
      const prog  = range > 0 ? Math.max(0, Math.min(1, -rect.top / range)) : 0;
      const depth = prog * MAX_DEPTH;
      const pres  = getPressure(depth);
      const vol   = getLungVol(depth);

      const curY = window.scrollY;
      velY.current = Math.min(Math.abs(curY - lastY.current) * 0.045, 5);
      lastY.current = curY;

      // Rope scroll — keeps current depth centred on screen
      if (ropeWrapRef.current) {
        ropeWrapRef.current.style.transform = `translateY(${H / 2 - depth * PX_PER_M}px)`;
      }

      // Deepest marker the diver has already passed; -1 while still above the first.
      let passed = -1;
      for (let i = 0; i < markers.length; i++) {
        if (depth >= markers[i].depth - 0.5) passed = i;
        else break;
      }
      showMarker(passed);

      const r = Math.round(6 * (1 - prog * 0.92));
      const g = Math.round(14 * (1 - prog * 0.88));
      const b = Math.round(27 * (1 - prog * 0.72));
      const vignette = Math.round(prog * 80);
      if (stickyRef.current) {
        stickyRef.current.style.background = `rgba(${r},${g},${b},0.97)`;
        stickyRef.current.style.boxShadow  = `inset 0 0 ${vignette}vw ${Math.round(prog*40)}vw rgba(0,0,0,${(prog*0.82).toFixed(2)})`;
      }

      if (depthRef.current)    depthRef.current.textContent = depth.toFixed(1);
      if (pressValRef.current) pressValRef.current.textContent = pres.toFixed(1);
      if (volValRef.current) {
        volValRef.current.textContent = vol.toFixed(1);
        volValRef.current.style.color = vol < 30 ? "#ff716c" : "var(--color-primary)";
      }
      if (depthContRef.current) {
        depthContRef.current.style.color      = prog > 0.99 ? "var(--fai-accent)" : "#e0e8fb";
        depthContRef.current.style.textShadow = prog > 0.99
          ? "0 0 60px rgba(var(--fai-accent-rgb),0.8),0 0 120px rgba(var(--fai-accent-rgb),0.4)"
          : "none";
      }
      if (pressBarRef.current) pressBarRef.current.style.width = `${prog * 100}%`;
      if (volBarRef.current) {
        volBarRef.current.style.width      = `${vol}%`;
        volBarRef.current.style.background = vol < 30
          ? "linear-gradient(90deg,#9f0519,#ff716c)"
          : "linear-gradient(90deg,#005e64,var(--color-primary))";
      }
      const lungSz = Math.max(12, Math.sqrt(vol / 100) * 100);
      if (lungCircRef.current) {
        lungCircRef.current.style.width      = `${lungSz}%`;
        lungCircRef.current.style.height     = `${lungSz}%`;
        lungCircRef.current.style.background = vol < 30
          ? "radial-gradient(circle,rgba(255,113,108,0.6),rgba(159,5,25,0.2))"
          : "radial-gradient(circle,rgba(var(--fai-accent-rgb),0.45),rgba(0,110,113,0.1))";
        lungCircRef.current.style.boxShadow  = vol < 30
          ? "0 0 18px rgba(255,113,108,0.35)"
          : "0 0 18px rgba(var(--fai-accent-rgb),0.25)";
      }
      if (gaugeLineRef.current) gaugeLineRef.current.style.height = `${prog * 100}%`;
      if (gaugeDotRef.current)  gaugeDotRef.current.style.top    = `${prog * 100}%`;

      ctx.clearRect(0, 0, W, H);
      const v = velY.current;
      const survive: Particle[] = [];

      for (const p of pts.current) {
        if (p.t === 0) {
          p.x += (p.vx + (Math.random() - .5) * .15) * dt;
          p.y += p.vy * (1 + v * 1.5) * dt;
          if (p.y < -8)  { p.y = H + 5; p.x = Math.random() * W; }
          if (p.x < 0) p.x = W;
          if (p.x > W) p.x = 0;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(180,220,255,${p.alpha * Math.min(1, prog * 2.5 + 0.2)})`;
          ctx.fill();
          survive.push(p);
        } else if (p.t === 1) {
          p.x += (p.vx + Math.sin(p.y * .025 + time * .9) * .25) * dt;
          p.y += p.vy * (1 + v * .7) * dt;
          if (p.y < -20) { p.y = H + 20; p.x = Math.random() * W; }
          if (p.x < 0) p.x = W;
          if (p.x > W) p.x = 0;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(168,216,223,${p.alpha * Math.min(1, prog * 1.8 + 0.12)})`;
          ctx.lineWidth = 0.8;
          ctx.stroke();
          survive.push(p);
        }
      }
      pts.current = survive;
    }

    const onResize = () => {
      W = canvas.width  = window.innerWidth;
      H = canvas.height = window.innerHeight;
    };
    window.addEventListener("resize", onResize);
    rafId.current = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId.current);
      window.removeEventListener("resize", onResize);
    };
  }, [markers, MAX_DEPTH]);

  const milestoneBase: React.CSSProperties = {
    position: "absolute",
    zIndex: 18,
    opacity: 0,
    transition: "opacity 0.6s ease, transform 0.6s ease",
    pointerEvents: "none",
    maxWidth: 280,
  };
  const milestoneCard: React.CSSProperties = {
    background: "rgba(0,8,20,0.82)",
    border: "1px solid rgba(var(--fai-accent-rgb),0.25)",
    borderRadius: 8,
    padding: "0.9rem 1.25rem",
    backdropFilter: "blur(12px)",
  };

  return (
    <section
      ref={sectionRef}
      id="dive-abyss"
      style={{ position: "relative", height: "600vh" }}
      aria-label="Dive into the Abyss — Indian national freediving record simulation"
    >
      <div
        ref={stickyRef}
        style={{ position: "sticky", top: 0, height: "100vh", overflow: "hidden", background: "rgba(6,14,27,0.93)" }}
      >
        {/* Particle canvas */}
        <canvas
          ref={canvasRef}
          style={{ position: "absolute", inset: 0, width: "100%", height: "100%", pointerEvents: "none" }}
        />

        {/* ── Depth rope ── */}
        {/* Fixed centre crosshair — stays at screen middle, rope scrolls past it */}
        <div style={{ position: "absolute", top: "50%", left: "50%", transform: "translate(-50%,-50%)", zIndex: 14, pointerEvents: "none", display: "flex", alignItems: "center" }}>
          <div style={{ width: 14, height: 1, background: "rgba(var(--fai-accent-rgb),0.65)", boxShadow: "0 0 6px rgba(var(--fai-accent-rgb),0.5)" }} />
          <div style={{ width: 6, height: 6, borderRadius: "50%", background: "var(--fai-accent)", boxShadow: "0 0 10px var(--fai-accent), 0 0 20px rgba(var(--fai-accent-rgb),0.5)", flexShrink: 0 }} />
          <div style={{ width: 14, height: 1, background: "rgba(var(--fai-accent-rgb),0.65)", boxShadow: "0 0 6px rgba(var(--fai-accent-rgb),0.5)" }} />
        </div>

        {/* Scrolling rope container — translateY updated per frame */}
        <div
          ref={ropeWrapRef}
          style={{ position: "absolute", left: "calc(50% - 60px)", top: 0, width: 120, pointerEvents: "none", zIndex: 13 }}
        >
          {/* Rope wire */}
          <div style={{ position: "absolute", left: 59, top: 0, width: 2, height: MAX_DEPTH * PX_PER_M, background: "linear-gradient(180deg, transparent, rgba(var(--fai-accent-rgb),0.12) 4%, rgba(var(--fai-accent-rgb),0.18) 96%, transparent)" }} />

          {/* Tick marks */}
          {ROPE_TICKS.map((d) => {
            const isMain = d % 10 === 0 || d === MAX_DEPTH;
            const tickW  = isMain ? 10 : 5;
            return (
              <div
                key={d}
                style={{ position: "absolute", top: d * PX_PER_M, left: 60 - tickW, display: "flex", alignItems: "center", transform: "translateY(-50%)" }}
              >
                <div style={{ width: tickW, height: 1, background: `rgba(var(--fai-accent-rgb),${isMain ? 0.5 : 0.2})`, flexShrink: 0 }} />
                <div style={{ width: 4, height: 4, borderRadius: "50%", background: isMain ? "rgba(var(--fai-accent-rgb),0.7)" : "rgba(var(--fai-accent-rgb),0.25)", flexShrink: 0 }} />
                <div style={{ width: tickW, height: 1, background: `rgba(var(--fai-accent-rgb),${isMain ? 0.5 : 0.2})`, flexShrink: 0 }} />
                {isMain && (
                  <span style={{ marginLeft: 6, fontFamily: "var(--font-headline)", fontSize: "0.42rem", color: d === MAX_DEPTH ? "rgba(var(--fai-accent-rgb),0.9)" : "rgba(var(--fai-accent-rgb),0.45)", letterSpacing: "0.12em", whiteSpace: "nowrap" }}>
                    {d}m
                  </span>
                )}
              </div>
            );
          })}
        </div>

        {/* ── Record + milestone cards — one visible at a time, alternating sides ── */}
        {markers.map((m, i) => {
          const fromRight = i % 2 === 1;
          return (
            <div
              key={`${m.depth}-${m.title}`}
              ref={(el) => { markerRefs.current[i] = el; }}
              style={{
                ...milestoneBase,
                [fromRight ? "right" : "left"]: "1.5rem",
                top: "40%",
                transform: fromRight ? "translateX(20px)" : "translateX(-20px)",
              }}
            >
              <div
                style={{
                  ...milestoneCard,
                  border: `1px solid rgba(var(--fai-accent-rgb),${m.isRecord ? 0.4 : 0.25})`,
                  boxShadow: m.isRecord ? "0 0 30px rgba(var(--fai-accent-rgb),0.12)" : "none",
                }}
              >
                <div style={{ fontFamily: "var(--font-headline)", fontSize: "0.44rem", letterSpacing: "0.25em", color: "rgba(var(--fai-accent-rgb),0.6)", textTransform: "uppercase", marginBottom: "0.4rem" }}>
                  {m.label}
                </div>
                <div style={{ fontFamily: "var(--font-headline)", fontSize: "1.5rem", fontWeight: 800, color: m.isRecord ? "var(--fai-accent)" : "var(--color-primary)", lineHeight: 1, marginBottom: "0.25rem" }}>
                  {m.title}
                </div>
                <div style={{ fontFamily: "var(--font-body)", fontSize: "0.7rem", color: "rgba(163,171,189,0.8)", lineHeight: 1.4 }}>
                  {m.detail}
                </div>
              </div>
            </div>
          );
        })}

        {/* HUD */}
        <div ref={hudRef} style={{ position: "relative", zIndex: 10, height: "100%", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "0 5rem" }}>

          <div style={{ fontFamily: "var(--font-headline)", fontSize: "0.6rem", letterSpacing: "0.28em", color: "rgba(var(--fai-accent-rgb),0.5)", textTransform: "uppercase", marginBottom: "1.25rem" }}>
            Dive into the Abyss — Scroll to Descend
          </div>

          {/* Depth counter */}
          <div ref={depthContRef} style={{ textAlign: "center", marginBottom: "2rem", color: "#e0e8fb", transition: "color 0.6s, text-shadow 0.6s" }}>
            <div style={{ fontFamily: "var(--font-headline)", fontSize: "clamp(3.5rem,10vw,7rem)", fontWeight: 900, lineHeight: 1 }}>
              <span ref={depthRef}>0.0</span>
              <span style={{ fontSize: "0.38em", opacity: 0.55, marginLeft: "0.15em" }}>m</span>
            </div>
            <div style={{ fontFamily: "var(--font-headline)", fontSize: "0.5rem", letterSpacing: "0.2em", color: "rgba(163,171,189,0.65)", textTransform: "uppercase", marginTop: "0.35rem" }}>
              depth below surface
            </div>
          </div>

          {/* Physics cards */}
          <div style={{ display: "flex", gap: "1.25rem", marginBottom: "2rem", flexWrap: "wrap", justifyContent: "center" }}>
            <div className="glass" style={{ padding: "1.25rem 1.75rem", minWidth: 158, border: "1px solid rgba(var(--fai-accent-rgb),0.12)" }}>
              <div style={{ fontFamily: "var(--font-headline)", fontSize: "0.44rem", letterSpacing: "0.22em", color: "rgba(var(--fai-accent-rgb),0.55)", textTransform: "uppercase", marginBottom: "0.5rem" }}>
                Ambient Pressure
              </div>
              <div style={{ display: "flex", alignItems: "baseline", gap: "0.35rem" }}>
                <span ref={pressValRef} style={{ fontFamily: "var(--font-headline)", fontSize: "2rem", fontWeight: 700, color: "var(--fai-accent)", lineHeight: 1 }}>1.0</span>
                <span style={{ fontFamily: "var(--font-body)", fontSize: "0.65rem", color: "rgba(163,171,189,0.6)" }}>ATM</span>
              </div>
              <div style={{ marginTop: "0.75rem", height: 3, background: "rgba(var(--fai-accent-rgb),0.1)", borderRadius: 2 }}>
                <div ref={pressBarRef} style={{ height: "100%", width: "0%", background: "linear-gradient(90deg,#006a71,var(--fai-accent))", borderRadius: 2 }} />
              </div>
            </div>

            <div className="glass" style={{ padding: "1.25rem 1.75rem", minWidth: 158, border: "1px solid rgba(var(--fai-accent-rgb),0.12)" }}>
              <div style={{ fontFamily: "var(--font-headline)", fontSize: "0.44rem", letterSpacing: "0.22em", color: "rgba(var(--fai-accent-rgb),0.55)", textTransform: "uppercase", marginBottom: "0.5rem" }}>
                Lung Volume
              </div>
              <div style={{ display: "flex", alignItems: "baseline", gap: "0.35rem" }}>
                <span ref={volValRef} style={{ fontFamily: "var(--font-headline)", fontSize: "2rem", fontWeight: 700, color: "var(--color-primary)", lineHeight: 1 }}>100.0</span>
                <span style={{ fontFamily: "var(--font-body)", fontSize: "0.65rem", color: "rgba(163,171,189,0.6)" }}>%</span>
              </div>
              <div style={{ marginTop: "0.75rem", height: 3, background: "rgba(var(--fai-accent-rgb),0.1)", borderRadius: 2 }}>
                <div ref={volBarRef} style={{ height: "100%", width: "100%", background: "linear-gradient(90deg,#005e64,var(--color-primary))", borderRadius: 2 }} />
              </div>
            </div>
          </div>

          {/* Lung compression sphere */}
          <div style={{ position: "relative", width: 76, height: 76, marginBottom: "1.5rem" }}>
            <div style={{ position: "absolute", inset: 0, border: "1px solid rgba(var(--fai-accent-rgb),0.18)", borderRadius: "50%" }} />
            <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>
              <div
                ref={lungCircRef}
                style={{ borderRadius: "50%", background: "radial-gradient(circle,rgba(var(--fai-accent-rgb),0.45),rgba(0,110,113,0.1))", boxShadow: "0 0 18px rgba(var(--fai-accent-rgb),0.25)", width: "100%", height: "100%", transition: "background 0.5s, box-shadow 0.5s" }}
              />
            </div>
            <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "var(--font-headline)", fontSize: "0.36rem", letterSpacing: "0.12em", color: "rgba(163,171,189,0.45)", textTransform: "uppercase", pointerEvents: "none" }}>
              LUNGS
            </div>
          </div>

          <div style={{ fontFamily: "var(--font-body)", fontSize: "0.57rem", color: "rgba(163,171,189,0.38)", letterSpacing: "0.06em", textAlign: "center" }}>
            Boyle&apos;s Law &middot; P&#x2081;V&#x2081; = P&#x2082;V&#x2082; &middot; Pressure &times; Volume = Constant
          </div>
        </div>

        {/* Right depth gauge: 0m (top) → deepest record (bottom) */}
        <div style={{ position: "absolute", right: "1.5rem", top: "50%", transform: "translateY(-50%)", display: "flex", flexDirection: "column", alignItems: "center", height: "55vh", zIndex: 15 }}>
          <div style={{ fontFamily: "var(--font-headline)", fontSize: "0.42rem", letterSpacing: "0.15em", color: "rgba(var(--fai-accent-rgb),0.45)", textTransform: "uppercase", marginBottom: 6 }}>0m</div>
          <div style={{ position: "relative", width: 2, flex: 1, background: "rgba(var(--fai-accent-rgb),0.08)" }}>
            <div ref={gaugeLineRef} style={{ position: "absolute", top: 0, left: 0, right: 0, height: "0%", background: "linear-gradient(180deg,rgba(var(--fai-accent-rgb),0.55),rgba(var(--fai-accent-rgb),0.18))" }} />
            <div
              ref={gaugeDotRef}
              style={{ position: "absolute", left: "50%", transform: "translateX(-50%) translateY(-50%)", width: 9, height: 9, borderRadius: "50%", background: "var(--fai-accent)", boxShadow: "0 0 10px var(--fai-accent), 0 0 20px rgba(var(--fai-accent-rgb),0.4)", top: "0%" }}
            />
          </div>
          <div style={{ fontFamily: "var(--font-headline)", fontSize: "0.42rem", letterSpacing: "0.15em", color: "rgba(var(--fai-accent-rgb),0.45)", textTransform: "uppercase", marginTop: 6 }}>{MAX_DEPTH}m</div>
        </div>
      </div>
    </section>
  );
}
