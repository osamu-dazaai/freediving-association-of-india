"use client";

import { useEffect, useRef } from "react";

const MAX_DEPTH = 73;
const PX_PER_M  = 30;

const ROPE_TICKS = [0,5,10,15,20,25,30,35,40,45,50,55,60,65,70,73];

function getPressure(d: number) { return 1 + d / 10; }
function getLungVol(d: number)  { return (1 / getPressure(d)) * 100; }

interface Particle {
  x: number; y: number; vx: number; vy: number;
  r: number; alpha: number;
  t: 0 | 1 | 2;
  life: number; hue: number;
}

export default function DiveAbyss() {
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
  const recordRef      = useRef<HTMLDivElement>(null);
  const milestone40Ref = useRef<HTMLDivElement>(null);
  const milestone45Ref = useRef<HTMLDivElement>(null);
  const milestoneBuxRef = useRef<HTMLDivElement>(null);
  const hudRef         = useRef<HTMLDivElement>(null);
  const gaugeLineRef   = useRef<HTMLDivElement>(null);
  const gaugeDotRef    = useRef<HTMLDivElement>(null);
  const ropeWrapRef    = useRef<HTMLDivElement>(null);

  const pts      = useRef<Particle[]>([]);
  const exploded = useRef(false);
  const velY     = useRef(0);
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
        arr.push({ x: Math.random()*W, y: Math.random()*H, vx: (Math.random()-.5)*.4, vy: .4+Math.random()*1.3, r: .5+Math.random()*2, alpha: .15+Math.random()*.5, t: 0, life: 1, hue: 200 });
      for (let i = 0; i < 45; i++)
        arr.push({ x: Math.random()*W, y: Math.random()*H, vx: (Math.random()-.5)*.3, vy: -(.3+Math.random()*.9), r: 2+Math.random()*7, alpha: .07+Math.random()*.18, t: 1, life: 1, hue: 190 });
      return arr;
    }
    pts.current = initParticles();

    function spawnBurst() {
      const cx = W / 2, cy = H / 2;
      for (let i = 0; i < 220; i++) {
        const a = Math.random() * Math.PI * 2;
        const s = 1.5 + Math.random() * 7;
        pts.current.push({ x: cx, y: cy, vx: Math.cos(a)*s, vy: Math.sin(a)*s, r: 1+Math.random()*4, alpha: .9, t: 2, life: 1, hue: 175+Math.random()*35 });
      }
    }

    let time = 0, lastT = performance.now();
    let m40shown = false, m45shown = false, mBuxShown = false;

    function setMilestone(ref: React.RefObject<HTMLDivElement | null>, visible: boolean, fromRight = false) {
      if (!ref.current) return;
      ref.current.style.opacity = visible ? "1" : "0";
      ref.current.style.transform = visible
        ? "translateX(0)"
        : fromRight ? "translateX(20px)" : "translateX(-20px)";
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

      // Milestone: 40m — Archana Sankaranarayanan
      const d40 = depth >= 39 && depth < 49;
      if (d40 !== m40shown) { m40shown = d40; setMilestone(milestone40Ref, d40); }

      // Milestone: 45m — Archana Thiagarajan
      const d45 = depth >= 44 && depth < 55;
      if (d45 !== m45shown) { m45shown = d45; setMilestone(milestone45Ref, d45); }

      // Milestone: 73m — Bux Khurana (right side, shows before explosion)
      const dBux = depth >= 62 && depth < 71.5;
      if (dBux !== mBuxShown) { mBuxShown = dBux; setMilestone(milestoneBuxRef, dBux, true); }

      // Explosion at record depth
      if (prog > 0.99 && !exploded.current) {
        exploded.current = true;
        spawnBurst();
        if (recordRef.current) {
          recordRef.current.style.opacity = "1";
          recordRef.current.style.transform = "translateY(0) scale(1)";
        }
        if (hudRef.current) hudRef.current.style.opacity = "0";
      }
      if (prog < 0.94 && exploded.current) {
        exploded.current = false;
        if (recordRef.current) {
          recordRef.current.style.opacity = "0";
          recordRef.current.style.transform = "translateY(40px) scale(0.92)";
        }
        if (hudRef.current) hudRef.current.style.opacity = "1";
      }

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
        volValRef.current.style.color = vol < 30 ? "#ff716c" : "#8ff5ff";
      }
      if (depthContRef.current) {
        depthContRef.current.style.color      = prog > 0.99 ? "#00F0FF" : "#e0e8fb";
        depthContRef.current.style.textShadow = prog > 0.99
          ? "0 0 60px rgba(0,240,255,0.8),0 0 120px rgba(0,240,255,0.4)"
          : "none";
      }
      if (pressBarRef.current) pressBarRef.current.style.width = `${prog * 100}%`;
      if (volBarRef.current) {
        volBarRef.current.style.width      = `${vol}%`;
        volBarRef.current.style.background = vol < 30
          ? "linear-gradient(90deg,#9f0519,#ff716c)"
          : "linear-gradient(90deg,#005e64,#8ff5ff)";
      }
      const lungSz = Math.max(12, Math.sqrt(vol / 100) * 100);
      if (lungCircRef.current) {
        lungCircRef.current.style.width      = `${lungSz}%`;
        lungCircRef.current.style.height     = `${lungSz}%`;
        lungCircRef.current.style.background = vol < 30
          ? "radial-gradient(circle,rgba(255,113,108,0.6),rgba(159,5,25,0.2))"
          : "radial-gradient(circle,rgba(0,240,255,0.45),rgba(0,110,113,0.1))";
        lungCircRef.current.style.boxShadow  = vol < 30
          ? "0 0 18px rgba(255,113,108,0.35)"
          : "0 0 18px rgba(0,240,255,0.25)";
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
          if (p.y > H + 8)  { p.y = -5; p.x = Math.random() * W; }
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
          ctx.strokeStyle = `rgba(143,245,255,${p.alpha * Math.min(1, prog * 1.8 + 0.12)})`;
          ctx.lineWidth = 0.8;
          ctx.stroke();
          survive.push(p);
        } else {
          p.life -= 0.011 * dt;
          if (p.life <= 0) continue;
          p.vx *= 0.976; p.vy *= 0.976;
          p.x += p.vx * dt; p.y += p.vy * dt;
          const grd = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 2.5);
          grd.addColorStop(0, `hsla(${p.hue},100%,80%,${p.alpha * p.life})`);
          grd.addColorStop(1, `hsla(${p.hue},100%,55%,0)`);
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r * 2.5, 0, Math.PI * 2);
          ctx.fillStyle = grd;
          ctx.fill();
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
  }, []);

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
    border: "1px solid rgba(0,240,255,0.25)",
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
          <div style={{ width: 14, height: 1, background: "rgba(0,240,255,0.65)", boxShadow: "0 0 6px rgba(0,240,255,0.5)" }} />
          <div style={{ width: 6, height: 6, borderRadius: "50%", background: "#00F0FF", boxShadow: "0 0 10px #00F0FF, 0 0 20px rgba(0,240,255,0.5)", flexShrink: 0 }} />
          <div style={{ width: 14, height: 1, background: "rgba(0,240,255,0.65)", boxShadow: "0 0 6px rgba(0,240,255,0.5)" }} />
        </div>

        {/* Scrolling rope container — translateY updated per frame */}
        <div
          ref={ropeWrapRef}
          style={{ position: "absolute", left: "calc(50% - 60px)", top: 0, width: 120, pointerEvents: "none", zIndex: 13 }}
        >
          {/* Rope wire */}
          <div style={{ position: "absolute", left: 59, top: 0, width: 2, height: MAX_DEPTH * PX_PER_M, background: "linear-gradient(180deg, transparent, rgba(0,240,255,0.12) 4%, rgba(0,240,255,0.18) 96%, transparent)" }} />

          {/* Tick marks */}
          {ROPE_TICKS.map((d) => {
            const isMain = d % 10 === 0 || d === MAX_DEPTH;
            const tickW  = isMain ? 10 : 5;
            return (
              <div
                key={d}
                style={{ position: "absolute", top: d * PX_PER_M, left: 60 - tickW, display: "flex", alignItems: "center", transform: "translateY(-50%)" }}
              >
                <div style={{ width: tickW, height: 1, background: `rgba(0,240,255,${isMain ? 0.5 : 0.2})`, flexShrink: 0 }} />
                <div style={{ width: 4, height: 4, borderRadius: "50%", background: isMain ? "rgba(0,240,255,0.7)" : "rgba(0,240,255,0.25)", flexShrink: 0 }} />
                <div style={{ width: tickW, height: 1, background: `rgba(0,240,255,${isMain ? 0.5 : 0.2})`, flexShrink: 0 }} />
                {isMain && (
                  <span style={{ marginLeft: 6, fontFamily: "var(--font-headline)", fontSize: "0.42rem", color: d === MAX_DEPTH ? "rgba(0,240,255,0.9)" : "rgba(0,240,255,0.45)", letterSpacing: "0.12em", whiteSpace: "nowrap" }}>
                    {d}m
                  </span>
                )}
              </div>
            );
          })}
        </div>

        {/* Milestone: 40m — Archana Sankaranarayanan (left) */}
        <div ref={milestone40Ref} style={{ ...milestoneBase, left: "1.5rem", top: "38%", transform: "translateX(-20px)" }}>
          <div style={milestoneCard}>
            <div style={{ fontFamily: "var(--font-headline)", fontSize: "0.44rem", letterSpacing: "0.25em", color: "rgba(0,240,255,0.6)", textTransform: "uppercase", marginBottom: "0.4rem" }}>
              Milestone · 40m
            </div>
            <div style={{ fontFamily: "var(--font-headline)", fontSize: "1.5rem", fontWeight: 800, color: "#8ff5ff", lineHeight: 1, marginBottom: "0.25rem" }}>
              Archana Sankaranarayanan
            </div>
            <div style={{ fontFamily: "var(--font-body)", fontSize: "0.7rem", color: "rgba(163,171,189,0.8)", lineHeight: 1.4 }}>
              First Indian woman to reach 40m in CWT
            </div>
          </div>
        </div>

        {/* Milestone: 45m — Archana Thiagarajan (left) */}
        <div ref={milestone45Ref} style={{ ...milestoneBase, left: "1.5rem", top: "45%", transform: "translateX(-20px)" }}>
          <div style={{ ...milestoneCard, border: "1px solid rgba(0,240,255,0.4)", boxShadow: "0 0 30px rgba(0,240,255,0.1)" }}>
            <div style={{ fontFamily: "var(--font-headline)", fontSize: "0.44rem", letterSpacing: "0.25em", color: "rgba(0,240,255,0.6)", textTransform: "uppercase", marginBottom: "0.4rem" }}>
              Indian Women&apos;s National Record · 45m
            </div>
            <div style={{ fontFamily: "var(--font-headline)", fontSize: "1.5rem", fontWeight: 800, color: "#00F0FF", lineHeight: 1, marginBottom: "0.25rem" }}>
              Archana Thiagarajan
            </div>
            <div style={{ fontFamily: "var(--font-body)", fontSize: "0.7rem", color: "rgba(163,171,189,0.8)", lineHeight: 1.4 }}>
              AIDA Women&apos;s National Record — Constant Weight (CWT)
            </div>
          </div>
        </div>

        {/* Milestone: 73m — Bux Khurana (right) */}
        <div ref={milestoneBuxRef} style={{ ...milestoneBase, right: "1.5rem", top: "40%", transform: "translateX(20px)" }}>
          <div style={{ ...milestoneCard, border: "1px solid rgba(0,240,255,0.45)", boxShadow: "0 0 30px rgba(0,240,255,0.14)" }}>
            <div style={{ fontFamily: "var(--font-headline)", fontSize: "0.44rem", letterSpacing: "0.25em", color: "rgba(0,240,255,0.6)", textTransform: "uppercase", marginBottom: "0.4rem" }}>
              Indian Men&apos;s National Record · 73m
            </div>
            <div style={{ fontFamily: "var(--font-headline)", fontSize: "1.5rem", fontWeight: 800, color: "#00F0FF", lineHeight: 1, marginBottom: "0.25rem" }}>
              Bux Khurana
            </div>
            <div style={{ fontFamily: "var(--font-body)", fontSize: "0.7rem", color: "rgba(163,171,189,0.8)", lineHeight: 1.4 }}>
              AIDA Men&apos;s National Record — Constant Weight (CWT)
            </div>
          </div>
        </div>

        {/* HUD */}
        <div ref={hudRef} style={{ position: "relative", zIndex: 10, height: "100%", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "0 5rem", transition: "opacity 0.7s ease" }}>

          <div style={{ fontFamily: "var(--font-headline)", fontSize: "0.6rem", letterSpacing: "0.28em", color: "rgba(0,240,255,0.5)", textTransform: "uppercase", marginBottom: "1.25rem" }}>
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
            <div className="glass" style={{ padding: "1.25rem 1.75rem", minWidth: 158, border: "1px solid rgba(0,240,255,0.12)" }}>
              <div style={{ fontFamily: "var(--font-headline)", fontSize: "0.44rem", letterSpacing: "0.22em", color: "rgba(0,240,255,0.55)", textTransform: "uppercase", marginBottom: "0.5rem" }}>
                Ambient Pressure
              </div>
              <div style={{ display: "flex", alignItems: "baseline", gap: "0.35rem" }}>
                <span ref={pressValRef} style={{ fontFamily: "var(--font-headline)", fontSize: "2rem", fontWeight: 700, color: "#00F0FF", lineHeight: 1 }}>1.0</span>
                <span style={{ fontFamily: "var(--font-body)", fontSize: "0.65rem", color: "rgba(163,171,189,0.6)" }}>ATM</span>
              </div>
              <div style={{ marginTop: "0.75rem", height: 3, background: "rgba(0,240,255,0.1)", borderRadius: 2 }}>
                <div ref={pressBarRef} style={{ height: "100%", width: "0%", background: "linear-gradient(90deg,#006a71,#00F0FF)", borderRadius: 2 }} />
              </div>
            </div>

            <div className="glass" style={{ padding: "1.25rem 1.75rem", minWidth: 158, border: "1px solid rgba(0,240,255,0.12)" }}>
              <div style={{ fontFamily: "var(--font-headline)", fontSize: "0.44rem", letterSpacing: "0.22em", color: "rgba(0,240,255,0.55)", textTransform: "uppercase", marginBottom: "0.5rem" }}>
                Lung Volume
              </div>
              <div style={{ display: "flex", alignItems: "baseline", gap: "0.35rem" }}>
                <span ref={volValRef} style={{ fontFamily: "var(--font-headline)", fontSize: "2rem", fontWeight: 700, color: "#8ff5ff", lineHeight: 1 }}>100.0</span>
                <span style={{ fontFamily: "var(--font-body)", fontSize: "0.65rem", color: "rgba(163,171,189,0.6)" }}>%</span>
              </div>
              <div style={{ marginTop: "0.75rem", height: 3, background: "rgba(0,240,255,0.1)", borderRadius: 2 }}>
                <div ref={volBarRef} style={{ height: "100%", width: "100%", background: "linear-gradient(90deg,#005e64,#8ff5ff)", borderRadius: 2 }} />
              </div>
            </div>
          </div>

          {/* Lung compression sphere */}
          <div style={{ position: "relative", width: 76, height: 76, marginBottom: "1.5rem" }}>
            <div style={{ position: "absolute", inset: 0, border: "1px solid rgba(0,240,255,0.18)", borderRadius: "50%" }} />
            <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>
              <div
                ref={lungCircRef}
                style={{ borderRadius: "50%", background: "radial-gradient(circle,rgba(0,240,255,0.45),rgba(0,110,113,0.1))", boxShadow: "0 0 18px rgba(0,240,255,0.25)", width: "100%", height: "100%", transition: "background 0.5s, box-shadow 0.5s" }}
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

        {/* National record celebration overlay */}
        <div
          ref={recordRef}
          style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", zIndex: 20, pointerEvents: "none", opacity: 0, transform: "translateY(40px) scale(0.92)", transition: "opacity 0.7s ease, transform 0.7s ease", background: "rgba(0,0,4,0.72)" }}
        >
          <div className="glass" style={{ padding: "2.5rem 3rem", textAlign: "center", border: "1px solid rgba(0,240,255,0.4)", boxShadow: "0 0 70px rgba(0,240,255,0.22),0 0 140px rgba(0,240,255,0.08)", maxWidth: 460 }}>
            <div style={{ fontFamily: "var(--font-headline)", fontSize: "0.54rem", letterSpacing: "0.32em", color: "rgba(0,240,255,0.75)", textTransform: "uppercase", marginBottom: "0.9rem" }}>
              Indian National Record
            </div>
            <div className="glow" style={{ fontFamily: "var(--font-headline)", fontSize: "clamp(2.8rem,7vw,4.5rem)", fontWeight: 900, color: "#00F0FF", lineHeight: 1, marginBottom: "0.4rem" }}>
              73m
            </div>
            <div style={{ fontFamily: "var(--font-headline)", fontSize: "1.1rem", fontWeight: 700, color: "#e0e8fb", marginBottom: "0.2rem" }}>
              Bux Khurana
            </div>
            <div style={{ fontFamily: "var(--font-body)", fontSize: "0.78rem", color: "rgba(163,171,189,0.65)", marginBottom: "1.5rem" }}>
              Constant Weight (CWT)
            </div>
            <div style={{ display: "flex", gap: "1.75rem", justifyContent: "center", alignItems: "center" }}>
              <div>
                <div style={{ fontFamily: "var(--font-headline)", fontSize: "1.35rem", fontWeight: 700, color: "#8ff5ff" }}>8.3</div>
                <div style={{ fontFamily: "var(--font-body)", fontSize: "0.52rem", color: "rgba(163,171,189,0.55)", textTransform: "uppercase", letterSpacing: "0.1em" }}>ATM Pressure</div>
              </div>
              <div style={{ width: 1, height: 30, background: "rgba(0,240,255,0.15)" }} />
              <div>
                <div style={{ fontFamily: "var(--font-headline)", fontSize: "1.35rem", fontWeight: 700, color: "#ff716c" }}>12%</div>
                <div style={{ fontFamily: "var(--font-body)", fontSize: "0.52rem", color: "rgba(163,171,189,0.55)", textTransform: "uppercase", letterSpacing: "0.1em" }}>Lung Capacity</div>
              </div>
              <div style={{ width: 1, height: 30, background: "rgba(0,240,255,0.15)" }} />
              <div>
                <div style={{ fontFamily: "var(--font-headline)", fontSize: "1.35rem", fontWeight: 700, color: "#65afff" }}>CWT</div>
                <div style={{ fontFamily: "var(--font-body)", fontSize: "0.52rem", color: "rgba(163,171,189,0.55)", textTransform: "uppercase", letterSpacing: "0.1em" }}>Discipline</div>
              </div>
            </div>
          </div>
        </div>

        {/* Right depth gauge: 0m (top) → 73m (bottom) */}
        <div style={{ position: "absolute", right: "1.5rem", top: "50%", transform: "translateY(-50%)", display: "flex", flexDirection: "column", alignItems: "center", height: "55vh", zIndex: 15 }}>
          <div style={{ fontFamily: "var(--font-headline)", fontSize: "0.42rem", letterSpacing: "0.15em", color: "rgba(0,240,255,0.45)", textTransform: "uppercase", marginBottom: 6 }}>0m</div>
          <div style={{ position: "relative", width: 2, flex: 1, background: "rgba(0,240,255,0.08)" }}>
            <div ref={gaugeLineRef} style={{ position: "absolute", top: 0, left: 0, right: 0, height: "0%", background: "linear-gradient(180deg,rgba(0,240,255,0.55),rgba(0,240,255,0.18))" }} />
            <div
              ref={gaugeDotRef}
              style={{ position: "absolute", left: "50%", transform: "translateX(-50%) translateY(-50%)", width: 9, height: 9, borderRadius: "50%", background: "#00F0FF", boxShadow: "0 0 10px #00F0FF, 0 0 20px rgba(0,240,255,0.4)", top: "0%" }}
            />
          </div>
          <div style={{ fontFamily: "var(--font-headline)", fontSize: "0.42rem", letterSpacing: "0.15em", color: "rgba(0,240,255,0.45)", textTransform: "uppercase", marginTop: 6 }}>73m</div>
        </div>
      </div>
    </section>
  );
}
