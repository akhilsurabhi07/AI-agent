"use client";

import { motion } from "framer-motion";
import { ArrowDown, MapPin } from "lucide-react";
import type { ResumeData } from "@/lib/types";

export default function Hero({ data }: { data: ResumeData }) {
  const container = {
    hidden: {},
    show: { transition: { staggerChildren: 0.12, delayChildren: 0.1 } },
  };
  const item = {
    hidden: { opacity: 0, y: 24 },
    show: { opacity: 1, y: 0, transition: { duration: 0.8, ease: [0.22, 1, 0.36, 1] as any } },
  };

  return (
    <section className="relative flex min-h-screen items-center">
      <motion.div
        variants={container}
        initial="hidden"
        animate="show"
        className="container-x"
      >
        {data.location && (
          <motion.p
            variants={item}
            className="eyebrow mb-6 flex items-center gap-2"
          >
            <MapPin size={13} /> {data.location}
          </motion.p>
        )}

        <motion.h1
          variants={item}
          className="font-display text-5xl font-bold leading-[1.02] tracking-tight md:text-8xl"
        >
          {data.name}
        </motion.h1>

        {data.title && (
          <motion.p
            variants={item}
            className="mt-4 font-display text-2xl font-medium text-muted md:text-4xl"
          >
            <span className="gradient-text">{data.title}</span>
          </motion.p>
        )}

        {data.tagline && (
          <motion.p
            variants={item}
            className="mt-8 max-w-2xl text-lg leading-relaxed text-fg/80 md:text-xl"
          >
            {data.tagline}
          </motion.p>
        )}

        <motion.div variants={item} className="mt-10 flex flex-wrap gap-4">
          <a
            href="#projects"
            className="rounded-full bg-fg px-6 py-3 font-medium text-ink transition-transform hover:scale-[1.03]"
          >
            View work
          </a>
          <a
            href="#contact"
            className="glass rounded-full px-6 py-3 font-medium transition-colors hover:bg-surface-2"
          >
            Get in touch
          </a>
        </motion.div>
      </motion.div>

      <motion.a
        href="#about"
        aria-label="Scroll to about"
        className="absolute bottom-10 left-1/2 -translate-x-1/2 text-muted"
        animate={{ y: [0, 8, 0] }}
        transition={{ repeat: Infinity, duration: 1.8 }}
      >
        <ArrowDown size={22} />
      </motion.a>
    </section>
  );
}
