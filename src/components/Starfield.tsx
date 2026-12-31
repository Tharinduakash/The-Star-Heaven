"use client";

import { useEffect, useRef } from "react";

type Star = { x: number; y: number; z: number; r: number; tw: number; sp: number; gold: boolean };
type Meteor = { x: number; y: number; vx: number; vy: number; life: number };

/**
 * Fixed, full-page night sky behind every section: twinkling stars in three
 * depth layers that drift with the pointer and scroll, plus the odd shooting
 * star. Static when the visitor prefers reduced motion; paused in hidden tabs.
 */
export function Starfield() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let w = 0, h = 0, dpr = 1;
    let stars: Star[] = [];
    const meteors: Meteor[] = [];
    let px = 0, py = 0, tx = 0, ty = 0; // pointer parallax (eased)
    let raf = 0, last = 0, nextMeteor = 2500;

    const build = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = Math.round(Math.min(260, (w * h) / 5200));
      stars = Array.from({ length: count }, () => {
        const z = Math.random(); // 0 far … 1 near
        return {
          x: Math.random() * w,
          y: Math.random() * h,
          z,
          r: 0.35 + z * 1.25,
          tw: Math.random() * Math.PI * 2,
          sp: 0.6 + Math.random() * 1.6,
          gold: Math.random() < 0.12,
        };
      });
    };

    const draw = (t: number) => {
      const dt = Math.min(64, t - last || 16);
      last = t;
      px += (tx - px) * 0.04;
      py += (ty - py) * 0.04;
      const scroll = window.scrollY;

      ctx.clearRect(0, 0, w, h);
      for (const s of stars) {
        const depth = 0.15 + s.z * 0.85;
        let x = s.x + px * 18 * depth;
        let y = s.y - ((scroll * 0.06 * depth) % h) + py * 18 * depth;
        x = ((x % w) + w) % w;
        y = ((y % h) + h) % h;
        const a = reduce ? 0.75 : 0.45 + 0.55 * Math.abs(Math.sin(s.tw + (t / 1000) * s.sp));
        ctx.globalAlpha = a * (0.45 + s.z * 0.55);
        ctx.fillStyle = s.gold ? "#f2deaa" : "#eee9ff";
        ctx.beginPath();
        ctx.arc(x, y, s.r, 0, Math.PI * 2);
        ctx.fill();
        if (s.z > 0.9) {
          // a soft cross-glint on the brightest stars
          ctx.globalAlpha = a * 0.35;
          ctx.fillRect(x - s.r * 3, y - 0.25, s.r * 6, 0.5);
          ctx.fillRect(x - 0.25, y - s.r * 3, 0.5, s.r * 6);
        }
      }

      if (!reduce) {
        nextMeteor -= dt;
        if (nextMeteor <= 0) {
          nextMeteor = 4000 + Math.random() * 7000;
          meteors.push({ x: Math.random() * w * 0.8 + w * 0.2, y: Math.random() * h * 0.4, vx: -(0.5 + Math.random() * 0.4), vy: 0.22 + Math.random() * 0.15, life: 1 });
        }
        for (let i = meteors.length - 1; i >= 0; i--) {
          const m = meteors[i];
          m.x += m.vx * dt;
          m.y += m.vy * dt;
          m.life -= dt / 1300;
          if (m.life <= 0) { meteors.splice(i, 1); continue; }
          const len = 90;
          const g = ctx.createLinearGradient(m.x, m.y, m.x - m.vx * len, m.y - m.vy * len);
          g.addColorStop(0, `rgba(255,246,220,${0.9 * m.life})`);
          g.addColorStop(1, "rgba(127,98,255,0)");
          ctx.globalAlpha = 1;
          ctx.strokeStyle = g;
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.moveTo(m.x, m.y);
          ctx.lineTo(m.x - m.vx * len, m.y - m.vy * len);
          ctx.stroke();
        }
      }
      ctx.globalAlpha = 1;
      if (!reduce) raf = requestAnimationFrame(draw);
    };

    const onPointer = (e: PointerEvent) => {
      tx = e.clientX / w - 0.5;
      ty = e.clientY / h - 0.5;
    };
    const onResize = () => { build(); if (reduce) draw(0); };
    const onVisibility = () => {
      cancelAnimationFrame(raf);
      if (!document.hidden && !reduce) raf = requestAnimationFrame(draw);
    };
    const onScrollStatic = () => draw(0);

    build();
    if (reduce) {
      draw(0);
      window.addEventListener("scroll", onScrollStatic, { passive: true });
    } else {
      raf = requestAnimationFrame(draw);
      window.addEventListener("pointermove", onPointer, { passive: true });
    }
    window.addEventListener("resize", onResize);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onPointer);
      window.removeEventListener("scroll", onScrollStatic);
      window.removeEventListener("resize", onResize);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  return (
    <div className="pointer-events-none fixed inset-0 z-0" aria-hidden>
      {/* deep-space base with faint nebula haze */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_20%_10%,rgb(43_31_99/0.55),transparent_55%),radial-gradient(ellipse_at_85%_75%,rgb(228_134_220/0.12),transparent_50%),radial-gradient(ellipse_at_60%_40%,rgb(127_98_255/0.1),transparent_60%)]" />
      <canvas ref={ref} className="absolute inset-0" />
    </div>
  );
}

/** Feeds the pointer position to any `.spotlight` card under the cursor. */
export function PointerEffects() {
  useEffect(() => {
    if (!window.matchMedia("(hover: hover)").matches) return;
    const onMove = (e: PointerEvent) => {
      const el = (e.target as Element | null)?.closest?.<HTMLElement>(".spotlight");
      if (!el) return;
      const r = el.getBoundingClientRect();
      el.style.setProperty("--mx", `${e.clientX - r.left}px`);
      el.style.setProperty("--my", `${e.clientY - r.top}px`);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, []);
  return null;
}

/** Four-point gold star, echoing the salon's logo. */
export function StarMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden>
      <defs>
        <linearGradient id="star-gold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#f2deaa" />
          <stop offset="0.5" stopColor="#dcb76f" />
          <stop offset="1" stopColor="#b8893f" />
        </linearGradient>
      </defs>
      <path d="M24 2c1.4 11 4.6 18.6 22 22-17.4 3.4-20.6 11-22 22-1.4-11-4.6-18.6-22-22C19.4 20.6 22.6 13 24 2z" fill="url(#star-gold)" />
      <circle cx="38" cy="9" r="1.6" fill="#f2deaa" />
      <circle cx="9" cy="39" r="1.1" fill="#f2deaa" opacity="0.8" />
    </svg>
  );
}
