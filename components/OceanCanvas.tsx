"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";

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
  const layerBaseRef     = useRef<HTMLDivElement>(null);
  const layerCausticsRef = useRef<HTMLDivElement>(null);
  const layerBloomRef    = useRef<HTMLDivElement>(null);
  const layerAbyssRef    = useRef<HTMLDivElement>(null);
  const gaugeDepthRef    = useRef<HTMLDivElement>(null);
  const gaugeDotRef      = useRef<HTMLDivElement>(null);
  const bubblesRef       = useRef<HTMLDivElement>(null);
  const particleLayerRef = useRef<HTMLDivElement>(null);

  // ── Three.js particles ────────────────────────────────────────────────────
  useEffect(() => {
    const container = particleLayerRef.current;
    if (!container) return;

    const isMobile = window.innerWidth <= 768;

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x050510, 0.004);

    const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 1, 1000);
    camera.position.set(0, 0, 160);

    const renderer = new THREE.WebGLRenderer({ antialias: !isMobile, alpha: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, isMobile ? 1 : 2));
    renderer.setClearColor(0x000000, 0);
    renderer.domElement.style.cssText = "position:absolute;inset:0;width:100%;height:100%";
    container.appendChild(renderer.domElement);

    const count = isMobile ? 4000 : 20000;
    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(count * 3);
    const cols      = new Float32Array(count * 3);
    geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute("color",    new THREE.BufferAttribute(cols,      3));

    // Soft circular sprite texture
    const ptCanvas = document.createElement("canvas");
    ptCanvas.width = 32; ptCanvas.height = 32;
    const ptCtx = ptCanvas.getContext("2d")!;
    const ptGrad = ptCtx.createRadialGradient(16, 16, 0, 16, 16, 16);
    ptGrad.addColorStop(0, "rgba(255,255,255,1)");
    ptGrad.addColorStop(1, "rgba(255,255,255,0)");
    ptCtx.fillStyle = ptGrad;
    ptCtx.fillRect(0, 0, 32, 32);

    const material = new THREE.PointsMaterial({
      size: 1.2, vertexColors: true,
      map: new THREE.CanvasTexture(ptCanvas),
      transparent: true, depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    scene.add(new THREE.Points(geometry, material));

    const clock = new THREE.Clock();
    const target = new THREE.Vector3();
    const color  = new THREE.Color();

    const SPEED = 0, SWIRL = 0, DEPTH_COLOR = 0.5;
    const TAG_MOTION = 9.0, PLATE_RADIUS = 12.0, NUM_TAGS = 17, PLATE_HUE = 0.80;

    let rafId: number;

    function animateParticles() {
      rafId = requestAnimationFrame(animateParticles);
      const time   = clock.getElapsedTime();
      const posArr = geometry.attributes.position.array as Float32Array;
      const colArr = geometry.attributes.color.array    as Float32Array;

      const scrollY    = window.scrollY;
      const maxScroll  = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const scrollP    = scrollY / maxScroll;
      const plateVis   = Math.max(0, Math.min(1, (scrollP - 0.82) / 0.13));

      for (let i = 0; i < count; i++) {
        const ratio = i / count;
        let x = 0, y = 0, z = 0;
        let h = 0, s = 0, l = 0;

        if (ratio < 0.02) {
          // PLATE & TAGS (~2%) — visible near bottom
          const relativeIndex = ratio / 0.02;
          const plateY = -80.0;

          if (relativeIndex < 0.4) {
            const pRatio = relativeIndex / 0.4;
            const theta = pRatio * Math.PI * 2 * 15.0;
            const r = Math.sqrt(pRatio) * PLATE_RADIUS;
            x = Math.cos(theta) * r;
            z = Math.sin(theta) * r;
            y = plateY;
            h = PLATE_HUE; s = 0.9; l = 0.8 * plateVis;
          } else {
            const tagRatio      = (relativeIndex - 0.4) / 0.6;
            const tagIndex      = Math.floor(tagRatio * NUM_TAGS);
            const particleInTag = (tagRatio * NUM_TAGS) % 1.0;
            const tagAngle      = (tagIndex / NUM_TAGS) * Math.PI * 2.0;
            const u = ((particleInTag * 37.0) % 1.0) - 0.5;
            const v = particleInTag;
            const tagBaseX = Math.cos(tagAngle) * PLATE_RADIUS;
            const tagBaseZ = Math.sin(tagAngle) * PLATE_RADIUS;
            const tanX = -Math.sin(tagAngle);
            const tanZ =  Math.cos(tagAngle);
            x = tagBaseX + tanX * u * 3.5;
            z = tagBaseZ + tanZ * u * 3.5;
            y = plateY - (v * 8.0);
            const swayPhase  = y * 0.1 + time * 0.5;
            const rigidSwing = Math.sin(swayPhase) * TAG_MOTION * 0.2;
            x += Math.cos(tagAngle) * rigidSwing * v;
            z += Math.sin(tagAngle) * rigidSwing * v;
            h = 0.15; s = 0.05; l = 0.95 * plateVis;
          }
        } else {
          // ABYSS (98%)
          const p1 = Math.abs(Math.sin(i * 13.543 + 1.0));
          const p2 = Math.abs(Math.cos(i * 45.232 + 1.0));
          const p3 = Math.abs(Math.sin(i * 78.981 + 1.0));
          const r     = 5.0 + (120.0 * p1 * p1 * p1);
          const theta = (i * 0.1) + (time * SWIRL * (3.0 / (r + 1.0)));
          const rawY  = (i * 0.1) + (p2 * 300.0) + (time * SPEED * 25.0);
          y = (rawY % 200.0) - 100.0;
          x = Math.cos(theta) * r;
          z = Math.sin(theta) * r;
          x += Math.sin(y * 0.05 + time) * 3.0 * p3;
          z += Math.cos(y * 0.05 + time) * 3.0 * p3;
          h = DEPTH_COLOR + (p1 * 0.1) - 0.05;
          s = 0.7 + (p2 * 0.3);
          l = 0.05 + ((y + 100.0) / 200.0 * 0.35);
          if (p3 > 0.96) { l = 0.7 + (p1 * 0.3); s = 0.9; h = 0.52; }
          if (r > 50.0)   l *= (50.0 / r);
        }

        target.set(x, y, z);
        color.setHSL(h, s, l);
        posArr[i * 3]     = target.x;
        posArr[i * 3 + 1] = target.y;
        posArr[i * 3 + 2] = target.z;
        colArr[i * 3]     = color.r;
        colArr[i * 3 + 1] = color.g;
        colArr[i * 3 + 2] = color.b;
      }

      geometry.attributes.position.needsUpdate = true;
      geometry.attributes.color.needsUpdate    = true;
      renderer.render(scene, camera);
    }

    const onResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    };
    window.addEventListener("resize", onResize);
    animateParticles();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", onResize);
      renderer.dispose();
      geometry.dispose();
      material.dispose();
      container.removeChild(renderer.domElement);
    };
  }, []);

  // ── CSS bubbles ───────────────────────────────────────────────────────────
  useEffect(() => {
    const bubbleContainer = bubblesRef.current;
    if (!bubbleContainer) return;

    const isMobile = window.innerWidth <= 768;
    const BUBBLE_COUNT = isMobile ? 5 : 12;
    for (let i = 0; i < BUBBLE_COUNT; i++) {
      const b = document.createElement("div");
      b.className = "bubble";
      const size     = 4 + Math.random() * 14;
      const dx       = (Math.random() - 0.5) * 120;
      const delay    = Math.random() * 18;
      const duration = 12 + Math.random() * 16;
      const op       = 0.15 + Math.random() * 0.35;
      b.style.cssText = `
        width:${size}px;height:${size}px;
        --dx:${dx}px;--op:${op};
        animation-duration:${duration}s;
        animation-delay:-${delay}s;
        margin-left:${(Math.random() - 0.5) * 200}px;
      `;
      bubbleContainer.appendChild(b);
    }
    return () => { bubbleContainer.innerHTML = ""; };
  }, []);

  // ── Scroll handler ────────────────────────────────────────────────────────
  useEffect(() => {
    const onScroll = () => {
      const scrollTop = window.scrollY;
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      const progress  = maxScroll > 0 ? Math.min(scrollTop / maxScroll, 1) : 0;

      if (layerBaseRef.current)
        layerBaseRef.current.style.background = sampleDepthColor(progress);

      if (layerCausticsRef.current)
        layerCausticsRef.current.style.opacity = String(Math.max(0, 1 - progress / 0.15));

      if (layerBloomRef.current) {
        const bloom =
          progress < 0.3 ? 0 :
          progress < 0.6 ? (progress - 0.3) / 0.3 :
                           1 - (progress - 0.6) / 0.4;
        layerBloomRef.current.style.opacity = String(Math.max(0, bloom));
      }

      if (layerAbyssRef.current)
        layerAbyssRef.current.style.opacity = String(Math.max(0, (progress - 0.7) / 0.3));

      const depthM = Math.round(progress * 73);
      if (gaugeDepthRef.current) gaugeDepthRef.current.textContent = `-${depthM}m`;
      if (gaugeDotRef.current)   gaugeDotRef.current.style.top = `${progress * 100}%`;

      document.querySelectorAll<HTMLElement>(".reveal, .reveal-left, .reveal-right").forEach((el) => {
        if (el.getBoundingClientRect().top < window.innerHeight * 0.88)
          el.classList.add("in");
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
        style={{ position: "fixed", inset: 0, zIndex: 0, background: "rgb(6,14,27)", transition: "background 0.6s ease" }}
      />
      <div
        ref={layerCausticsRef}
        style={{
          position: "fixed", inset: 0, zIndex: 1, pointerEvents: "none",
          background: "radial-gradient(ellipse 90% 40% at 50% -5%, rgba(var(--fai-accent-rgb),0.14) 0%, transparent 65%)",
          transition: "opacity 0.5s ease",
        }}
      />
      <div
        ref={layerBloomRef}
        style={{
          position: "fixed", inset: 0, zIndex: 1, pointerEvents: "none", opacity: 0,
          background: "radial-gradient(ellipse 100% 80% at 50% 50%, rgba(5,30,90,0.6) 0%, transparent 70%)",
          transition: "opacity 0.6s ease",
        }}
      />
      <div
        ref={layerAbyssRef}
        style={{
          position: "fixed", inset: 0, zIndex: 1, pointerEvents: "none", opacity: 0,
          background: "radial-gradient(ellipse 80% 80% at 50% 50%, transparent 20%, rgba(0,0,8,0.7) 100%)",
          transition: "opacity 0.8s ease",
        }}
      />

      {/* Three.js particle layer */}
      <div
        ref={particleLayerRef}
        style={{ position: "fixed", inset: 0, zIndex: 2, pointerEvents: "none", opacity: 0.55 }}
      />

      {/* CSS bubbles */}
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
        <div style={{ fontFamily: "var(--font-headline)", fontSize: "0.5rem", letterSpacing: "0.12em", color: "rgba(var(--fai-accent-rgb),0.5)", textTransform: "uppercase", marginBottom: 6 }}>
          DEPTH
        </div>
        <div style={{ position: "relative", width: 2, flex: 1, background: "rgba(var(--fai-accent-rgb),0.1)" }}>
          <div
            ref={gaugeDotRef}
            style={{
              position: "absolute", left: "50%", transform: "translateX(-50%)",
              width: 10, height: 10, borderRadius: "50%",
              background: "var(--fai-accent)",
              boxShadow: "0 0 10px var(--fai-accent), 0 0 22px rgba(var(--fai-accent-rgb),0.35)",
              transition: "top 0.35s ease", top: "0%",
            }}
          />
        </div>
        <div
          ref={gaugeDepthRef}
          style={{
            fontFamily: "var(--font-headline)", fontSize: "0.6rem", fontWeight: 700,
            letterSpacing: "0.15em", color: "var(--fai-accent)",
            marginTop: 7, minWidth: "2.5rem", textAlign: "center",
          }}
        >
          0m
        </div>
      </div>
    </>
  );
}
