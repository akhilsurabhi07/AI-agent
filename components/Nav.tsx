"use client";

import { motion, useScroll } from "framer-motion";
import { RotateCcw, Globe } from "lucide-react";

const links = [
  { id: "about", label: "About" },
  { id: "experience", label: "Experience" },
  { id: "skills", label: "Skills" },
  { id: "projects", label: "Projects" },
  { id: "achievements", label: "Achievements" },
  { id: "contact", label: "Contact" },
];

interface NavProps {
  name: string;
  onReset: () => void;
  onPublish?: () => void;
  isPublic?: boolean;
}

/* Shared glass style — avoids portfolio-glass !important conflicts */
const glassSurface: React.CSSProperties = {
  background: "rgba(20, 26, 48, 0.72)",
  backdropFilter: "blur(16px)",
  WebkitBackdropFilter: "blur(16px)",
  border: "1px solid rgba(255, 255, 255, 0.08)",
};

export default function Nav({ name, onReset, onPublish, isPublic }: NavProps) {
  const { scrollYProgress } = useScroll();

  const initials = name
    .split(" ")
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <>
      {/* ── Scroll progress bar ──────────────────────────────────── */}
      <motion.div
        style={{
          scaleX: scrollYProgress,
          position: "fixed",
          top: 0,
          left: 0,
          right: 0,
          height: 2,
          zIndex: 60,
          transformOrigin: "left",
          background: "linear-gradient(to right, #7C5CFF, #36E0C8, #FF8A5C)",
        }}
      />

      {/* ── Nav bar ─────────────────────────────────────────────── */}
      <header
        style={{
          position: "fixed",
          top: 2,
          left: 0,
          right: 0,
          zIndex: 50,
        }}
      >
        {/*
          3-column grid:
          left   = logo (fixed width)
          center = nav links (takes remaining space, perfectly centered)
          right  = action buttons (fixed width matching left)
        */}
        <div
          className="flex md:grid md:grid-cols-[1fr_auto_1fr] justify-between items-center w-full"
          style={{
            maxWidth: 1280,
            margin: "0 auto",
            padding: "0 clamp(16px, 3vw, 32px)",
            height: 64,
            gap: 16,
          }}
        >
          {/* ── Left: Logo initials ──────────────────────────── */}
          <div style={{ display: "flex", justifyContent: "flex-start" }}>
            <a
              href="#top"
              style={{
                ...glassSurface,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                width: 40,
                height: 40,
                borderRadius: 12,
                fontFamily: "var(--font-display), 'Syne', sans-serif",
                fontSize: 13,
                fontWeight: 700,
                color: "#f8fafc",
                textDecoration: "none",
                flexShrink: 0,
                letterSpacing: "0.05em",
              }}
            >
              {initials || "•"}
            </a>
          </div>

          {/* ── Center: Nav pill ─────────────────────────────── */}
          <nav
            className="hidden md:flex"
            style={{
              ...glassSurface,
              borderRadius: 999,
              alignItems: "center",
              gap: 2,
              padding: "6px 8px",
            }}
          >
            {links.map((l) => (
              <a
                key={l.id}
                href={`#${l.id}`}
                style={{
                  display: "block",
                  padding: "6px 12px",
                  borderRadius: 999,
                  fontSize: 13,
                  fontWeight: 400,
                  color: "rgba(248,250,252,0.55)",
                  textDecoration: "none",
                  whiteSpace: "nowrap",
                  transition: "background 0.2s, color 0.2s",
                }}
                onMouseEnter={(e) => {
                  (e.currentTarget as HTMLAnchorElement).style.background = "rgba(29,36,63,0.9)";
                  (e.currentTarget as HTMLAnchorElement).style.color = "#f8fafc";
                }}
                onMouseLeave={(e) => {
                  (e.currentTarget as HTMLAnchorElement).style.background = "transparent";
                  (e.currentTarget as HTMLAnchorElement).style.color = "rgba(248,250,252,0.55)";
                }}
              >
                {l.label}
              </a>
            ))}
          </nav>

          {/* ── Right: Action buttons ────────────────────────── */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "flex-end",
              gap: 8,
            }}
          >
            {!isPublic && onPublish && (
              <button
                type="button"
                onClick={onPublish}
                className="btn-accent btn-sm"
              >
                <Globe size={12} />
                Publish
              </button>
            )}
            {!isPublic && (
              <button
                type="button"
                onClick={onReset}
                className="btn-secondary btn-sm"
              >
                <RotateCcw size={13} /> New resume
              </button>
            )}
          </div>
        </div>
      </header>
    </>
  );
}
