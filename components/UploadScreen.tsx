"use client";

import { useRef, useState, useEffect } from "react";
import { motion } from "framer-motion";
import { UploadCloud, FileText, Sparkles, AlertCircle } from "lucide-react";
import Link from "next/link";
import AuroraBackground from "./AuroraBackground";

interface Props {
  onFile: (file: File) => void;
  onDemo: () => void;
  error?: string;
}

export default function UploadScreen({ onFile, onDemo, error }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [showGrid, setShowGrid] = useState(false);

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (
        e.key.toLowerCase() === "g" &&
        (e.target as HTMLElement).tagName !== "INPUT" &&
        (e.target as HTMLElement).tagName !== "TEXTAREA"
      ) {
        setShowGrid((prev) => !prev);
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  function pick(files: FileList | null) {
    const file = files?.[0];
    if (!file) return;
    if (file.type !== "application/pdf" && !file.name.endsWith(".pdf")) {
      alert("Please upload a PDF resume.");
      return;
    }
    onFile(file);
  }

  return (
    <motion.main
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="relative w-full overflow-hidden"
      style={{ minHeight: "100vh" }}
    >
      {/* ── Background ─────────────────────────────────────────────── */}
      <div className="absolute inset-0 z-0 pointer-events-none">
        <AuroraBackground />
      </div>

      {/* ── Content ────────────────────────────────────────────────── */}
      {/*
        Single flex column that fills the viewport and centers everything
        on one shared vertical axis. No absolute positioning on children.
      */}
      
      {/* ── Back Button ────────────────────────────────────────────── */}
      <div className="absolute top-6 left-6 z-20">
        <Link 
          href="/dashboard"
          className="flex items-center gap-2 px-4 py-2 text-sm font-medium transition-colors bg-white/5 hover:bg-white/10 rounded-full border border-white/10 text-white/80 hover:text-white backdrop-blur-md"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m12 19-7-7 7-7"/><path d="M19 12H5"/></svg>
          Back to Dashboard
        </Link>
      </div>

      <div
        className="relative z-10 flex flex-col items-center justify-center text-center"
        style={{ minHeight: "100vh", padding: "clamp(48px, 8vw, 96px) 0" }}
      >
        {/* Constrained content box — everything shares this width */}
        <div
          style={{
            width: "100%",
            maxWidth: 680,
            paddingLeft: "clamp(16px, 4vw, 32px)",
            paddingRight: "clamp(16px, 4vw, 32px)",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
          }}
        >
          {/* ── Eyebrow ──────────────────────────────────────────── */}
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="eyebrow"
            style={{ marginBottom: 24 }}
          >
            Resume → Portfolio
          </motion.p>

          {/* ── Heading ──────────────────────────────────────────── */}
          <motion.h1
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.18, duration: 0.7 }}
            className="hero-title"
            style={{
              lineHeight: 1.1,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 8,
              marginBottom: 24,
              width: "100%",
              textAlign: "center",
            }}
          >
            <span>Drop your resume.</span>
            <span className="gradient-text">Get a portfolio.</span>
          </motion.h1>

          {/* ── Description ──────────────────────────────────────── */}
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="body-text text-muted"
            style={{
              maxWidth: 520,
              textAlign: "center",
              marginBottom: 40,
            }}
          >
            Upload a PDF and an AI reads it, then builds an animated
            single-page site — hero, experience, skills, projects, and contact.
          </motion.p>

          {/* ── Upload Card ──────────────────────────────────────── */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4, duration: 0.7 }}
            style={{ width: "100%", display: "flex", flexDirection: "column", alignItems: "center" }}
          >
            <div
              role="button"
              tabIndex={0}
              onClick={() => inputRef.current?.click()}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  inputRef.current?.click();
                }
              }}
              onDragOver={(e) => {
                e.preventDefault();
                setDragging(true);
              }}
              onDragLeave={() => setDragging(false)}
              onDrop={(e) => {
                e.preventDefault();
                setDragging(false);
                pick(e.dataTransfer.files);
              }}
              style={{ width: "100%" }}
              className={`group relative flex w-full cursor-pointer flex-col items-center gap-4 rounded-3xl border-2 border-dashed transition-all ${
                dragging
                  ? "border-aqua bg-aqua/5"
                  : "border-line portfolio-glass hover:border-violet/60"
              }`}
              /* Remove portfolio-glass border-radius override conflict */
              data-upload-zone
            >
              <input
                ref={inputRef}
                type="file"
                accept="application/pdf,.pdf"
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                onChange={(e) => pick(e.target.files)}
                title="Upload PDF Resume"
              />
              {/* padding applied via inline to avoid !important conflicts */}
              <div className="flex flex-col items-center gap-4 w-full" style={{ padding: "clamp(32px, 5vw, 56px) clamp(24px, 4vw, 48px)" }}>
                <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-violet/15 text-violet transition-transform group-hover:scale-110">
                  <UploadCloud size={28} />
                </span>
                <span className="font-display text-lg font-semibold text-center">
                  {dragging ? "Drop it here" : "Click or drag a PDF here"}
                </span>
                <span className="flex items-center justify-center gap-2 font-mono text-xs text-muted">
                  <FileText size={14} /> PDF only · processed in your browser
                </span>
              </div>
            </div>



            {/* ── Error ────────────────────────────────────────── */}
            {error && (
              <p
                className="flex items-center justify-center gap-2 text-sm text-coral"
                style={{ marginTop: 16 }}
              >
                <AlertCircle size={15} /> {error}
              </p>
            )}

            {/* ── Sample Data Button ───────────────────────────── */}
            <button
              type="button"
              onClick={onDemo}
              className="btn-secondary"
              style={{ marginTop: 20 }}
            >
              <Sparkles size={13} className="text-aqua" /> Or preview with sample data
            </button>
          </motion.div>
        </div>
      </div>

      {/* ── Grid Overlay (dev, press G) ─────────────────────────── */}
      {showGrid && (
        <div className="pointer-events-none fixed inset-y-0 left-1/2 -translate-x-1/2 w-full max-w-[1200px] px-4 md:px-6 lg:px-8 z-50 grid grid-cols-12 gap-4">
          {Array.from({ length: 12 }).map((_, i) => (
            <div key={i} className="h-full bg-cyan-400/5 border-x border-cyan-400/10" />
          ))}
        </div>
      )}
    </motion.main>
  );
}
