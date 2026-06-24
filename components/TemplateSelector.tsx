"use client";

import { motion } from "framer-motion";
import type { ResumeData, TemplateId } from "@/lib/types";
import AuroraBackground from "./AuroraBackground";

interface Props {
  data: ResumeData;
  onSelect: (id: TemplateId) => void;
}

const templates: {
  id: TemplateId;
  name: string;
  tag: string;
  description: string;
  keywords: string[];
  preview: React.ReactNode;
}[] = [
  {
    id: "aurora",
    name: "Aurora",
    tag: "Default",
    description: "Glassmorphism cards on a living aurora gradient background",
    keywords: ["Dark", "Glass", "Animated"],
    preview: <AuroraPreview />,
  },
  {
    id: "cinematic",
    name: "Cinematic",
    tag: "Dramatic",
    description: "Pure black with a film-reel reveal and letter-by-letter hero",
    keywords: ["Black", "Cinematic", "Bold"],
    preview: <CinematicPreview />,
  },
  {
    id: "minimal",
    name: "Minimal",
    tag: "Editorial",
    description: "Warm off-white, generous whitespace, Swiss typography",
    keywords: ["Light", "Clean", "Modern"],
    preview: <MinimalPreview />,
  },
  {
    id: "creative",
    name: "Creative",
    tag: "Energetic",
    description: "Dark purple base with bold gradients, section numbers and skill bars",
    keywords: ["Bold", "Colorful", "Dynamic"],
    preview: <CreativePreview />,
  },
];

/* ── Tiny CSS mockups for each template ─────────────────────────────────── */

function AuroraPreview() {
  return (
    <div className="relative h-full w-full overflow-hidden" style={{ background: "#0B0E1A" }}>
      {/* blobs */}
      <div className="absolute -left-6 -top-6 h-24 w-24 rounded-full blur-xl opacity-70" style={{ background: "radial-gradient(#7C5CFF,transparent)" }} />
      <div className="absolute -right-4 top-4 h-20 w-20 rounded-full blur-xl opacity-50" style={{ background: "radial-gradient(#36E0C8,transparent)" }} />
      <div className="absolute bottom-0 left-1/3 h-16 w-16 rounded-full blur-xl opacity-40" style={{ background: "radial-gradient(#FF8A5C,transparent)" }} />
      {/* nav */}
      <div className="absolute left-3 right-3 top-3 h-6 rounded-full" style={{ background: "rgba(20,26,48,0.7)", border: "1px solid rgba(42,51,88,0.7)" }} />
      {/* content */}
      <div className="absolute left-5" style={{ bottom: 52 }}>
        <div className="mb-1.5 h-5 rounded" style={{ background: "#E8ECF8", width: 120 }} />
        <div className="mb-1.5 h-3 rounded" style={{ background: "linear-gradient(90deg,#7C5CFF,#36E0C8,#FF8A5C)", width: 80 }} />
        <div className="h-2 rounded" style={{ background: "rgba(232,236,248,0.3)", width: 100 }} />
      </div>
      {/* buttons */}
      <div className="absolute bottom-4 left-5 flex gap-2">
        <div className="rounded-full" style={{ background: "#E8ECF8", width: 52, height: 16 }} />
        <div className="rounded-full" style={{ border: "1px solid rgba(42,51,88,0.9)", width: 60, height: 16 }} />
      </div>
    </div>
  );
}

function CinematicPreview() {
  return (
    <div className="relative h-full w-full overflow-hidden bg-black">
      {/* scene label */}
      <p className="absolute left-4 top-3 text-[7px] tracking-widest" style={{ color: "rgba(255,255,255,0.25)" }}>REEL NO. 001</p>
      {/* giant name */}
      <div className="absolute" style={{ left: 16, bottom: 52 }}>
        <div className="mb-1 font-black" style={{ color: "#fff", fontSize: 28, lineHeight: 1, letterSpacing: "-0.04em" }}>NAME</div>
        {/* violet line */}
        <div style={{ height: 1, width: 90, background: "#7C5CFF", marginBottom: 6 }} />
        <div style={{ height: 10, width: 110, background: "rgba(255,255,255,0.2)", borderRadius: 2 }} />
        <div style={{ height: 8, width: 80, background: "rgba(255,255,255,0.1)", borderRadius: 2, marginTop: 4 }} />
      </div>
      {/* buttons */}
      <div className="absolute bottom-4 left-4 flex gap-2">
        <div style={{ border: "1px solid rgba(255,255,255,0.3)", borderRadius: 999, width: 52, height: 14 }} />
        <div style={{ border: "1px solid rgba(255,255,255,0.15)", borderRadius: 999, width: 60, height: 14 }} />
      </div>
    </div>
  );
}

function MinimalPreview() {
  return (
    <div className="relative h-full w-full overflow-hidden" style={{ background: "#F5F4EF" }}>
      {/* nav */}
      <div className="absolute left-0 right-0 top-0 flex items-center justify-between px-4 py-2" style={{ borderBottom: "1px solid rgba(0,0,0,0.1)", background: "#F5F4EF" }}>
        <div style={{ height: 7, width: 50, background: "#111", borderRadius: 2 }} />
        <div className="flex gap-1.5">
          {[36, 44, 32, 40].map((w, i) => <div key={i} style={{ height: 5, width: w, background: "rgba(0,0,0,0.2)", borderRadius: 2 }} />)}
        </div>
      </div>
      {/* hero */}
      <div className="absolute left-4" style={{ top: 36 }}>
        <div style={{ height: 24, width: 130, background: "#111", borderRadius: 3, marginBottom: 6 }} />
        <div style={{ height: 1, width: "calc(100% - 32px)", background: "rgba(0,0,0,0.15)", marginBottom: 8 }} />
        <div style={{ height: 9, width: 90, background: "rgba(0,0,0,0.3)", borderRadius: 2, marginBottom: 5 }} />
        <div style={{ height: 7, width: 120, background: "rgba(0,0,0,0.15)", borderRadius: 2 }} />
      </div>
      {/* buttons */}
      <div className="absolute bottom-4 left-4 flex gap-2">
        <div style={{ background: "#111", borderRadius: 999, width: 52, height: 16 }} />
        <div style={{ border: "1px solid rgba(0,0,0,0.2)", borderRadius: 999, width: 60, height: 16 }} />
      </div>
    </div>
  );
}

function CreativePreview() {
  return (
    <div className="relative h-full w-full overflow-hidden" style={{ background: "#080818" }}>
      {/* nav */}
      <div className="absolute left-0 right-0 top-0 flex items-center justify-between px-4 py-2" style={{ borderBottom: "1px solid rgba(255,255,255,0.05)" }}>
        <div className="flex items-center gap-1">
          <div style={{ width: 5, height: 5, borderRadius: 999, background: "#7C5CFF" }} />
          <div style={{ height: 6, width: 45, background: "rgba(232,236,248,0.7)", borderRadius: 2 }} />
        </div>
        <div style={{ border: "1px solid rgba(124,92,255,0.4)", borderRadius: 999, width: 40, height: 14 }} />
      </div>
      {/* gradient orbs */}
      <div className="absolute rounded-full blur-2xl opacity-40" style={{ background: "radial-gradient(#7C5CFF,transparent)", width: 80, height: 80, top: 30, left: "30%" }} />
      {/* huge name gradient */}
      <div className="absolute font-black" style={{
        top: 44, left: 4, right: 4, fontSize: 26, lineHeight: 1, letterSpacing: "-0.04em",
        background: "linear-gradient(135deg,#7C5CFF,#36E0C8,#FF8A5C)",
        WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent",
      }}>
        YOUR NAME
      </div>
      {/* skill bars */}
      <div className="absolute" style={{ bottom: 28, left: 12, right: 12 }}>
        {[90, 75, 85, 60].map((w, i) => (
          <div key={i} className="mb-1.5">
            <div style={{ height: 3, borderRadius: 999, background: "rgba(255,255,255,0.07)", overflow: "hidden" }}>
              <div style={{ height: "100%", width: `${w}%`, borderRadius: 999, background: "linear-gradient(90deg,#7C5CFF,#36E0C8)" }} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ── Card animation ──────────────────────────────────────────────────────── */

const cardVariants = {
  hidden: { opacity: 0, y: 32 },
  show: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: 0.15 + i * 0.1, duration: 0.6, ease: [0.22, 1, 0.36, 1] as any },
  }),
};

/* ── Main selector ───────────────────────────────────────────────────────── */

export default function TemplateSelector({ data, onSelect }: Props) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="relative min-h-screen"
    >
      <AuroraBackground />

      {/* ── Page layout: full-height flex column, vertically centered ── */}
      <div
        className="relative z-10 flex flex-col items-center justify-center"
        style={{
          minHeight: "100vh",
          padding: "clamp(48px, 8vw, 96px) clamp(16px, 4vw, 48px)",
        }}
      >
        {/* ── Inner container: max 1280px, centered ─── */}
        <div style={{ width: "100%", maxWidth: 1280 }}>

          {/* ── Header ─────────────────────────────── */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            style={{ textAlign: "center", marginBottom: "clamp(40px, 5vw, 64px)" }}
          >
            <p className="eyebrow" style={{ marginBottom: 16 }}>Portfolio ready</p>
            <h1 className="hero-title" style={{ lineHeight: 1.1 }}>
              Choose your{" "}
              <span className="gradient-text">style</span>
            </h1>
            <p
              className="body-text text-muted"
              style={{ marginTop: 20, maxWidth: 480, marginLeft: "auto", marginRight: "auto" }}
            >
              Hi <span className="text-fg font-medium">{data.name}</span> — pick how the world sees you.
            </p>
          </motion.div>

          {/* ── Template grid ──────────────────────── */}
          {/*
            grid-cols-1 → 2 → 4 across breakpoints.
            Each card is a flex column so the button always sticks to the bottom.
            Equal heights enforced by `align-items: stretch` (grid default).
          */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
              gap: "clamp(16px, 2vw, 24px)",
              alignItems: "stretch",
            }}
          >
            {templates.map((t, i) => (
              <motion.div
                key={t.id}
                custom={i}
                variants={cardVariants}
                initial="hidden"
                animate="show"
                whileHover={{ y: -6, transition: { duration: 0.2 } }}
                style={{
                  display: "flex",
                  flexDirection: "column",
                  cursor: "pointer",
                  height: "100%",
                }}
                onClick={() => onSelect(t.id)}
              >
                {/* Card wrapper */}
                <div
                  className="group"
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    height: "100%",
                    overflow: "hidden",
                    borderRadius: 16,
                    border: "1px solid rgba(42, 51, 88, 0.7)",
                    transition: "border-color 0.3s, box-shadow 0.3s",
                  }}
                  onMouseEnter={e => {
                    (e.currentTarget as HTMLDivElement).style.borderColor = "rgba(124,92,255,0.6)";
                    (e.currentTarget as HTMLDivElement).style.boxShadow = "0 0 40px rgba(124,92,255,0.15)";
                  }}
                  onMouseLeave={e => {
                    (e.currentTarget as HTMLDivElement).style.borderColor = "rgba(42, 51, 88, 0.7)";
                    (e.currentTarget as HTMLDivElement).style.boxShadow = "none";
                  }}
                >
                  {/* ── Preview thumbnail ── */}
                  <div style={{ position: "relative", height: 200, flexShrink: 0, width: "100%" }}>
                    {t.preview}
                    {/* Tag badge */}
                    <span
                      style={{
                        position: "absolute",
                        top: 12,
                        right: 12,
                        background: "rgba(124,92,255,0.9)",
                        color: "#fff",
                        fontSize: 10,
                        fontFamily: "monospace",
                        fontWeight: 500,
                        letterSpacing: "0.05em",
                        padding: "3px 10px",
                        borderRadius: 999,
                        backdropFilter: "blur(8px)",
                      }}
                    >
                      {t.tag}
                    </span>
                  </div>

                  {/* ── Card body ── */}
                  <div
                    className="portfolio-glass"
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      flex: 1,
                      padding: "clamp(16px, 2vw, 24px)",
                      borderRadius: "0 0 16px 16px",
                      borderTop: "none",
                    }}
                  >
                    {/* Text content */}
                    <div style={{ flex: 1 }}>
                      <h3
                        style={{
                          fontFamily: "var(--font-display), 'Syne', sans-serif",
                          fontSize: 18,
                          fontWeight: 700,
                          color: "#f8fafc",
                          marginBottom: 8,
                        }}
                      >
                        {t.name}
                      </h3>
                      <p
                        style={{
                          fontSize: 13,
                          lineHeight: 1.6,
                          color: "#94a3b8",
                          marginBottom: 14,
                        }}
                      >
                        {t.description}
                      </p>

                      {/* Keywords */}
                      <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                        {t.keywords.map((k) => (
                          <span
                            key={k}
                            style={{
                              fontSize: 10,
                              fontFamily: "monospace",
                              color: "#94a3b8",
                              border: "1px solid rgba(42, 51, 88, 0.7)",
                              borderRadius: 999,
                              padding: "3px 10px",
                            }}
                          >
                            {k}
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* ── CTA button — always at bottom ── */}
                    <button
                      type="button"
                      onClick={(e) => { e.stopPropagation(); onSelect(t.id); }}
                      className="btn-secondary"
                      style={{
                        marginTop: 20,
                        width: "100%",
                        borderRadius: 12,
                        transition: "background 0.25s, border-color 0.25s, color 0.25s",
                      }}
                      onMouseEnter={e => {
                        const el = e.currentTarget;
                        el.style.background = "#7C5CFF";
                        el.style.borderColor = "#7C5CFF";
                        el.style.color = "#fff";
                      }}
                      onMouseLeave={e => {
                        const el = e.currentTarget;
                        el.style.background = "";
                        el.style.borderColor = "";
                        el.style.color = "";
                      }}
                    >
                      Use this template →
                    </button>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </motion.div>
  );
}
