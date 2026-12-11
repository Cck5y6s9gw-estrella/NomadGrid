"use client";

import { useEffect, useRef, useState } from "react";

// Christmas decoration: falling snow plus a string of lights at the top.
// Only shown from 1 December to 6 January, and disabled for users who
// prefer reduced motion.
function isChristmasSeason(d: Date) {
  const m = d.getMonth();
  const day = d.getDate();
  return m === 11 || (m === 0 && day <= 6);
}

const BULB_COLORS = ["#ff6e28", "#34d399", "#fbbf24", "#60a5fa", "#f472b6"];
const BULB_SPACING = 46;

export default function ChristmasEffects() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [active, setActive] = useState(false);
  const [bulbs, setBulbs] = useState(0);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!isChristmasSeason(new Date()) || reduce) return;
    setActive(true);
    const updateBulbs = () => setBulbs(Math.ceil(window.innerWidth / BULB_SPACING) + 1);
    updateBulbs();
    window.addEventListener("resize", updateBulbs);
    return () => window.removeEventListener("resize", updateBulbs);
  }, []);

  useEffect(() => {
    if (!active) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    type Flake = { x: number; y: number; r: number; vy: number; vx: number; phase: number; a: number };
    let w = 0;
    let h = 0;
    let flakes: Flake[] = [];
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const make = (randomY: boolean): Flake => ({
      x: Math.random() * w,
      y: randomY ? Math.random() * h : -10,
      r: 1 + Math.random() * 2.6,
      vy: 0.35 + Math.random() * 0.9,
      vx: -0.2 + Math.random() * 0.4,
      phase: Math.random() * Math.PI * 2,
      a: 0.45 + Math.random() * 0.5,
    });

    const resize = () => {
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const target = Math.min(w < 640 ? 45 : 110, Math.round((w * h) / 14000));
      while (flakes.length < target) flakes.push(make(true));
      flakes = flakes.slice(0, target);
    };
    resize();
    window.addEventListener("resize", resize);

    let raf = 0;
    let t = 0;
    const tick = () => {
      t += 0.01;
      ctx.clearRect(0, 0, w, h);
      const light = document.documentElement.getAttribute("data-theme") === "light";
      const rgb = light ? "148,163,184" : "255,255,255";
      for (const f of flakes) {
        f.y += f.vy;
        f.x += f.vx + Math.sin(t + f.phase) * 0.3;
        if (f.y > h + 10 || f.x < -10 || f.x > w + 10) Object.assign(f, make(false));
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${rgb},${f.a})`;
        ctx.fill();
      }
      raf = requestAnimationFrame(tick);
    };
    const onVisibility = () => {
      cancelAnimationFrame(raf);
      if (!document.hidden) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [active]);

  if (!active) return null;

  return (
    <>
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-40"
      />
      <div aria-hidden="true" className="xmas-lights pointer-events-none fixed left-0 right-0 top-0 z-[60] h-6 overflow-hidden">
        <svg className="absolute left-0 top-0 h-6 w-full" preserveAspectRatio="none">
          <defs>
            <pattern id="xmas-wire" width={BULB_SPACING} height="24" patternUnits="userSpaceOnUse">
              <path d={`M0 2 Q ${BULB_SPACING / 2} 12 ${BULB_SPACING} 2`} fill="none" stroke="rgba(120,130,150,0.7)" strokeWidth="1.5" />
            </pattern>
          </defs>
          <rect width="100%" height="24" fill="url(#xmas-wire)" />
        </svg>
        {Array.from({ length: bulbs }).map((_, i) => (
          <span
            key={i}
            className="xmas-bulb"
            style={{
              left: i * BULB_SPACING + BULB_SPACING / 2 - 4,
              background: BULB_COLORS[i % BULB_COLORS.length],
              color: BULB_COLORS[i % BULB_COLORS.length],
              animationDelay: `${(i % 4) * 0.45}s`,
            }}
          />
        ))}
      </div>
    </>
  );
}
