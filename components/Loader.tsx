"use client";

import { motion } from "framer-motion";
import AuroraBackground from "./AuroraBackground";

const steps = [
  { label: "Reading the PDF", icon: "📄" },
  { label: "Understanding your story", icon: "🧠" },
  { label: "Designing your page", icon: "✨" },
];

export default function Loader() {
  return (
    <motion.main
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      style={{
        position: "relative",
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        overflow: "hidden",
      }}
    >
      <AuroraBackground />

      {/* ── Centered content box ─────────────────────────────────────── */}
      <div
        style={{
          position: "relative",
          zIndex: 10,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          textAlign: "center",
          width: "100%",
          maxWidth: 480,
          padding: "0 clamp(16px, 4vw, 32px)",
        }}
      >
        {/* ── Spinner ─────────────────────────────────────────────── */}
        <div style={{ position: "relative", width: 64, height: 64, marginBottom: 40 }}>
          {/* Outer ring */}
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ repeat: Infinity, duration: 1.4, ease: "linear" }}
            style={{
              position: "absolute",
              inset: 0,
              borderRadius: "50%",
              border: "2px solid rgba(42, 51, 88, 0.4)",
              borderTopColor: "#7C5CFF",
            }}
          />
          {/* Inner ring (counter-rotate) */}
          <motion.div
            animate={{ rotate: -360 }}
            transition={{ repeat: Infinity, duration: 2.2, ease: "linear" }}
            style={{
              position: "absolute",
              inset: 10,
              borderRadius: "50%",
              border: "1.5px solid rgba(42, 51, 88, 0.3)",
              borderBottomColor: "#36E0C8",
            }}
          />
          {/* Center dot */}
          <div
            style={{
              position: "absolute",
              inset: 0,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <motion.div
              animate={{ scale: [1, 1.3, 1], opacity: [0.6, 1, 0.6] }}
              transition={{ repeat: Infinity, duration: 1.6, ease: "easeInOut" }}
              style={{
                width: 8,
                height: 8,
                borderRadius: "50%",
                background: "linear-gradient(135deg, #7C5CFF, #36E0C8)",
              }}
            />
          </div>
        </div>

        {/* ── Heading ─────────────────────────────────────────────── */}
        <motion.p
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.6 }}
          style={{
            fontFamily: "var(--font-display), 'Syne', sans-serif",
            fontSize: "clamp(20px, 3vw, 28px)",
            fontWeight: 700,
            color: "#f8fafc",
            letterSpacing: "-0.02em",
            marginBottom: 8,
          }}
        >
          Building your portfolio
        </motion.p>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.35, duration: 0.6 }}
          style={{
            fontSize: 14,
            color: "#94a3b8",
            marginBottom: 40,
            lineHeight: 1.5,
          }}
        >
          This usually takes about 15–30 seconds
        </motion.p>

        {/* ── Steps ───────────────────────────────────────────────── */}
        <div
          style={{
            width: "100%",
            display: "flex",
            flexDirection: "column",
            gap: 12,
          }}
        >
          {steps.map((step, i) => (
            <motion.div
              key={step.label}
              initial={{ opacity: 0, x: -16 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.4 + i * 0.15, duration: 0.5 }}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 14,
                padding: "14px 20px",
                background: "rgba(20, 26, 48, 0.55)",
                backdropFilter: "blur(16px)",
                WebkitBackdropFilter: "blur(16px)",
                border: "1px solid rgba(255,255,255,0.06)",
                borderRadius: 12,
                textAlign: "left",
              }}
            >
              {/* Animated pulse dot */}
              <motion.div
                animate={{ opacity: [0.4, 1, 0.4] }}
                transition={{
                  repeat: Infinity,
                  duration: 1.8,
                  delay: i * 0.5,
                  ease: "easeInOut",
                }}
                style={{
                  flexShrink: 0,
                  width: 8,
                  height: 8,
                  borderRadius: "50%",
                  background: i === 0 ? "#7C5CFF" : i === 1 ? "#36E0C8" : "#FF8A5C",
                }}
              />

              {/* Label */}
              <motion.p
                animate={{ opacity: [0.4, 1, 0.4] }}
                transition={{
                  repeat: Infinity,
                  duration: 1.8,
                  delay: i * 0.5,
                  ease: "easeInOut",
                }}
                style={{
                  fontFamily: "var(--font-mono), monospace",
                  fontSize: 13,
                  color: "#94a3b8",
                  letterSpacing: "0.02em",
                }}
              >
                {step.label}
              </motion.p>
            </motion.div>
          ))}
        </div>

        {/* ── Progress bar ─────────────────────────────────────────── */}
        <div
          style={{
            marginTop: 32,
            width: "100%",
            height: 2,
            background: "rgba(42, 51, 88, 0.5)",
            borderRadius: 999,
            overflow: "hidden",
          }}
        >
          <motion.div
            initial={{ width: "0%" }}
            animate={{ width: "90%" }}
            transition={{ duration: 25, ease: "easeInOut" }}
            style={{
              height: "100%",
              borderRadius: 999,
              background: "linear-gradient(90deg, #7C5CFF, #36E0C8, #FF8A5C)",
            }}
          />
        </div>
      </div>
    </motion.main>
  );
}
