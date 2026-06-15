"use client";

import { useRef, useState } from "react";
import { motion } from "framer-motion";
import { UploadCloud, FileText, Sparkles, AlertCircle } from "lucide-react";
import AuroraBackground from "./AuroraBackground";

interface Props {
  onFile: (file: File) => void;
  onDemo: () => void;
  error?: string;
}

export default function UploadScreen({ onFile, onDemo, error }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);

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
      className="relative flex min-h-screen items-center justify-center px-6"
    >
      <AuroraBackground />

      <div className="w-full max-w-xl text-center">
        <motion.p
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="eyebrow mb-5"
        >
          Resume → Portfolio
        </motion.p>

        <motion.h1
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.18, duration: 0.7 }}
          className="font-display text-4xl font-bold leading-[1.05] md:text-6xl"
        >
          Drop your resume.
          <br />
          <span className="gradient-text">Get a portfolio.</span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="mx-auto mt-5 max-w-md text-muted"
        >
          Upload a PDF and an AI reads it, then builds an animated single-page
          site — hero, experience, skills, projects, and contact.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, duration: 0.7 }}
          className="mt-10"
        >
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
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
            className={`group flex w-full flex-col items-center gap-4 rounded-3xl border-2 border-dashed p-12 transition-all ${
              dragging
                ? "border-aqua bg-aqua/5"
                : "border-line glass hover:border-violet/60"
            }`}
          >
            <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-violet/15 text-violet transition-transform group-hover:scale-110">
              <UploadCloud size={28} />
            </span>
            <span className="font-display text-lg font-semibold">
              {dragging ? "Drop it here" : "Click or drag a PDF here"}
            </span>
            <span className="flex items-center gap-2 font-mono text-xs text-muted">
              <FileText size={14} /> PDF only · processed in your browser
            </span>
          </button>

          <input
            ref={inputRef}
            type="file"
            accept="application/pdf,.pdf"
            className="hidden"
            onChange={(e) => pick(e.target.files)}
          />

          {error && (
            <p className="mt-4 flex items-center justify-center gap-2 text-sm text-coral">
              <AlertCircle size={15} /> {error}
            </p>
          )}

          <button
            type="button"
            onClick={onDemo}
            className="mt-6 inline-flex items-center gap-2 rounded-2xl border border-line bg-white/5 px-5 py-2.5 text-xs font-semibold text-muted transition-all hover:border-violet/40 hover:bg-white/10 hover:text-fg"
          >
            <Sparkles size={13} className="text-aqua" /> Or preview with sample data
          </button>
        </motion.div>
      </div>
    </motion.main>
  );
}
