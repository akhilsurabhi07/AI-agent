"use client";

import { useEffect, useRef, useMemo } from "react";
import {
  motion,
  useMotionValue,
  useSpring,
  useTransform,
  useReducedMotion,
} from "framer-motion";

/* ─── Canvas: drifting particle network ─────────────────────────────────── */
function ParticleCanvas({ reduce }: { reduce: boolean | null }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (reduce) return;
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d")!;
    if (!ctx) return;

    let W = (canvas.width = window.innerWidth);
    let H = (canvas.height = window.innerHeight);

    const COLORS = ["#7C5CFF", "#36E0C8", "#FF8A5C"];
    const N = 90;
    const MAX = 165;

    const pts = Array.from({ length: N }, () => ({
      x: Math.random() * W,
      y: Math.random() * H,
      vx: (Math.random() - 0.5) * 0.38,
      vy: (Math.random() - 0.5) * 0.38,
      r: Math.random() * 1.9 + 0.5,
      color: COLORS[Math.floor(Math.random() * 3)],
      alpha: Math.random() * 0.55 + 0.2,
    }));

    let raf: number;

    function tick() {
      ctx.clearRect(0, 0, W, H);

      for (const p of pts) {
        p.x = (p.x + p.vx + W) % W;
        p.y = (p.y + p.vy + H) % H;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.globalAlpha = p.alpha;
        ctx.fill();
      }

      for (let i = 0; i < N; i++) {
        for (let j = i + 1; j < N; j++) {
          const dx = pts[i].x - pts[j].x;
          const dy = pts[i].y - pts[j].y;
          const d = Math.sqrt(dx * dx + dy * dy);
          if (d < MAX) {
            ctx.beginPath();
            ctx.moveTo(pts[i].x, pts[i].y);
            ctx.lineTo(pts[j].x, pts[j].y);
            ctx.strokeStyle = "#7C5CFF";
            ctx.globalAlpha = (1 - d / MAX) * 0.13;
            ctx.lineWidth = 0.7;
            ctx.stroke();
          }
        }
      }

      ctx.globalAlpha = 1;
      raf = requestAnimationFrame(tick);
    }

    tick();

    const onResize = () => {
      W = canvas.width = window.innerWidth;
      H = canvas.height = window.innerHeight;
    };
    window.addEventListener("resize", onResize);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", onResize);
    };
  }, [reduce]);

  return <canvas ref={ref} className="absolute inset-0 opacity-55" />;
}

/* ─── Main background ────────────────────────────────────────────────────── */
export default function AuroraBackground() {
  const reduce = useReducedMotion();
  const mx = useMotionValue(0.5);
  const my = useMotionValue(0.2);
  const sx = useSpring(mx, { stiffness: 40, damping: 20 });
  const sy = useSpring(my, { stiffness: 40, damping: 20 });

  // Cursor glow transforms declared as top-level hooks
  const gx1 = useTransform(sx, (v) => `calc(${v * 100}vw - 25vh)`);
  const gy1 = useTransform(sy, (v) => `calc(${v * 100}vh - 25vh)`);
  const gx2 = useTransform(sx, (v) => `calc(${v * 100}vw - 8vh)`);
  const gy2 = useTransform(sy, (v) => `calc(${v * 100}vh - 8vh)`);

  useEffect(() => {
    if (reduce) return;
    const onMove = (e: PointerEvent) => {
      mx.set(e.clientX / window.innerWidth);
      my.set(e.clientY / window.innerHeight);
    };
    window.addEventListener("pointermove", onMove);
    return () => window.removeEventListener("pointermove", onMove);
  }, [mx, my, reduce]);

  // Pre-generate star data once — Math.random() must not run on re-renders
  const stars = useMemo(
    () =>
      Array.from({ length: 140 }, () => ({
        left: `${Math.random() * 100}%`,
        top: `${Math.random() * 100}%`,
        size: `${Math.random() * 1.6 + 0.3}px`,
        opacity: Math.random() * 0.6 + 0.1,
        dur: `${Math.random() * 5 + 3}s`,
        delay: `${Math.random() * 7}s`,
      })),
    []
  );

  // Pre-generate floating orbs
  const orbs = useMemo(
    () =>
      Array.from({ length: 6 }, (_, i) => ({
        size: `${Math.random() * 6 + 4}px`,
        left: `${10 + i * 15 + Math.random() * 8}%`,
        top: `${20 + Math.random() * 60}%`,
        color: ["#7C5CFF", "#36E0C8", "#FF8A5C"][i % 3],
        dur: `${Math.random() * 6 + 6}s`,
        delay: `${Math.random() * 4}s`,
      })),
    []
  );

  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-ink"
    >
      {/* ── 1. Twinkling star field ─────────────────────────────────────── */}
      {!reduce &&
        stars.map((s, i) => (
          <span
            key={i}
            className="absolute rounded-full bg-white"
            style={{
              left: s.left,
              top: s.top,
              width: s.size,
              height: s.size,
              opacity: s.opacity,
              animation: `twinkle ${s.dur} ease-in-out ${s.delay} infinite`,
            }}
          />
        ))}

      {/* ── 2. 3-D perspective grid (bottom half) ──────────────────────── */}
      {!reduce && (
        <div className="absolute bottom-0 left-0 right-0 h-[55vh] opacity-[0.06]">
          <svg
            viewBox="0 0 1440 500"
            className="h-full w-full"
            preserveAspectRatio="none"
          >
            <defs>
              <linearGradient id="gridGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#7C5CFF" stopOpacity="0" />
                <stop offset="60%" stopColor="#36E0C8" stopOpacity="0.6" />
                <stop offset="100%" stopColor="#36E0C8" stopOpacity="1" />
              </linearGradient>
            </defs>
            {/* Horizontal lines — quadratic spacing for perspective illusion */}
            {Array.from({ length: 16 }, (_, i) => {
              const t = ((i + 1) / 16) ** 1.9;
              const y = 500 * t;
              const hw = 720 * t;
              return (
                <line
                  key={`h${i}`}
                  x1={720 - hw}
                  y1={y}
                  x2={720 + hw}
                  y2={y}
                  stroke="url(#gridGrad)"
                  strokeWidth="0.9"
                />
              );
            })}
            {/* Vertical lines converging to vanishing point */}
            {Array.from({ length: 30 }, (_, i) => (
              <line
                key={`v${i}`}
                x1={720}
                y1={0}
                x2={(1440 * i) / 29}
                y2={500}
                stroke="url(#gridGrad)"
                strokeWidth="0.9"
              />
            ))}
          </svg>
        </div>
      )}

      {/* ── 3. Aurora blobs (richer, deeper) ───────────────────────────── */}
      <div
        className="absolute -left-[20%] -top-[15%] h-[80vh] w-[80vh] rounded-full opacity-55 blur-[110px]"
        style={{
          background: "radial-gradient(circle, #7C5CFF 0%, transparent 70%)",
          animation: reduce ? undefined : "drift 22s ease-in-out infinite",
        }}
      />
      <div
        className="absolute -right-[15%] top-[5%] h-[70vh] w-[70vh] rounded-full opacity-40 blur-[120px]"
        style={{
          background: "radial-gradient(circle, #36E0C8 0%, transparent 70%)",
          animation: reduce
            ? undefined
            : "drift 28s ease-in-out infinite reverse",
        }}
      />
      <div
        className="absolute bottom-[-20%] left-[15%] h-[65vh] w-[65vh] rounded-full opacity-35 blur-[130px]"
        style={{
          background: "radial-gradient(circle, #FF8A5C 0%, transparent 70%)",
          animation: reduce ? undefined : "drift 25s ease-in-out infinite",
        }}
      />
      <div
        className="absolute left-[38%] top-[28%] h-[50vh] w-[50vh] rounded-full opacity-14 blur-[100px]"
        style={{
          background: "radial-gradient(circle, #36E0C8 0%, transparent 70%)",
          animation: reduce
            ? undefined
            : "drift 35s ease-in-out infinite reverse",
        }}
      />
      <div
        className="absolute bottom-[8%] right-[18%] h-[45vh] w-[45vh] rounded-full opacity-20 blur-[95px]"
        style={{
          background: "radial-gradient(circle, #7C5CFF 0%, transparent 70%)",
          animation: reduce ? undefined : "drift 30s ease-in-out infinite",
        }}
      />

      {/* ── 4. Canvas particle network ──────────────────────────────────── */}
      <ParticleCanvas reduce={reduce} />

      {/* ── 5. Floating glowing orbs ────────────────────────────────────── */}
      {!reduce &&
        orbs.map((o, i) => (
          <div
            key={i}
            className="absolute rounded-full blur-[3px]"
            style={{
              width: o.size,
              height: o.size,
              left: o.left,
              top: o.top,
              background: o.color,
              boxShadow: `0 0 12px 4px ${o.color}`,
              opacity: 0.7,
              animation: `floatOrb ${o.dur} ease-in-out ${o.delay} infinite`,
            }}
          />
        ))}

      {/* ── 6. Horizontal scan beam ─────────────────────────────────────── */}
      {!reduce && (
        <div
          className="absolute left-0 right-0 h-px"
          style={{
            background:
              "linear-gradient(90deg,transparent 0%,#36E0C8 25%,#7C5CFF 50%,#36E0C8 75%,transparent 100%)",
            animation: "scanBeam 12s linear infinite",
            top: 0,
            opacity: 0.06,
          }}
        />
      )}

      {/* ── 7. Dual cursor glow ──────────────────────────────────────────── */}
      {!reduce && (
        <>
          <motion.div
            className="absolute left-0 top-0 h-[50vh] w-[50vh] rounded-full opacity-[0.22] blur-[80px]"
            style={{
              background:
                "radial-gradient(circle, #7C5CFF 0%, transparent 65%)",
              x: gx1,
              y: gy1,
            }}
          />
          <motion.div
            className="absolute left-0 top-0 h-[16vh] w-[16vh] rounded-full opacity-45 blur-[22px]"
            style={{
              background:
                "radial-gradient(circle, #36E0C8 0%, transparent 70%)",
              x: gx2,
              y: gy2,
            }}
          />
        </>
      )}

      {/* ── 8. Pulsing rings from center ────────────────────────────────── */}
      {!reduce && (
        <div className="absolute inset-0 flex items-center justify-center">
          {[0, 1, 2, 3].map((i) => (
            <div
              key={i}
              className="absolute rounded-full"
              style={{
                width: `${22 + i * 19}vw`,
                height: `${22 + i * 19}vw`,
                border: "1px solid rgba(124,92,255,0.18)",
                animation: `pulseRing 9s ease-out ${i * 2.2}s infinite`,
              }}
            />
          ))}
        </div>
      )}

      {/* ── 9. Corner accent glows ──────────────────────────────────────── */}
      {!reduce && (
        <>
          <div
            className="absolute -left-16 -top-16 h-48 w-48 rounded-full opacity-30 blur-[60px]"
            style={{ background: "radial-gradient(circle,#7C5CFF,transparent 70%)" }}
          />
          <div
            className="absolute -bottom-16 -right-16 h-48 w-48 rounded-full opacity-25 blur-[60px]"
            style={{ background: "radial-gradient(circle,#36E0C8,transparent 70%)" }}
          />
        </>
      )}

      {/* ── 10. Radial vignette + film grain ────────────────────────────── */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_35%,rgba(5,7,16,0.92)_100%)]" />
      <div
        className="absolute inset-0 opacity-[0.035] mix-blend-soft-light"
        style={{
          backgroundImage:
            "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='120' height='120'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")",
        }}
      />
    </div>
  );
}
