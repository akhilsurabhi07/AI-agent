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
      <motion.div
        className="fixed left-0 top-0 z-50 h-[2px] w-full origin-left bg-gradient-to-r from-violet via-aqua to-coral"
        style={{ scaleX: scrollYProgress }}
      />
      <header className="fixed inset-x-0 top-0 z-40 mt-[2px]">
        <div className="container-x flex h-16 items-center justify-between">
          <a
            href="#top"
            className="glass flex h-10 w-10 items-center justify-center rounded-xl font-display text-sm font-bold"
          >
            {initials || "•"}
          </a>

          <nav className="glass hidden items-center gap-1 rounded-full px-2 py-1.5 md:flex">
            {links.map((l) => (
              <a
                key={l.id}
                href={`#${l.id}`}
                className="rounded-full px-3 py-1.5 text-sm text-muted transition-colors hover:bg-surface-2 hover:text-fg"
              >
                {l.label}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            {!isPublic && onPublish && (
              <button
                type="button"
                onClick={onPublish}
                className="flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#7C5CFF] to-[#5B3ECC] px-4 py-2 text-xs font-semibold text-white shadow-lg shadow-[#7C5CFF]/30 transition hover:shadow-[#7C5CFF]/50"
              >
                <Globe size={12} />
                Publish
              </button>
            )}
            {!isPublic && (
              <button
                type="button"
                onClick={onReset}
                className="glass flex items-center gap-2 rounded-full px-3 py-2 text-xs text-muted transition-colors hover:text-fg"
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
