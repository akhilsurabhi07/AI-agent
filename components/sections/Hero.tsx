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
    <section className="relative flex min-h-screen items-center justify-center">
      <motion.div
        variants={container}
        initial="hidden"
        animate="show"
        className="container-x flex flex-col items-center text-center"
      >
        {data.location && (
          <motion.p
            variants={item}
            className="eyebrow mb-6 flex items-center justify-center gap-2"
          >
            <MapPin size={13} /> {data.location}
          </motion.p>
        )}

        <motion.h1
          variants={item}
          className="hero-title"
        >
          {data.name}
        </motion.h1>

        {data.title && (
          <motion.p
            variants={item}
            className="mt-6 font-display text-2xl font-medium text-muted md:text-4xl"
          >
            <span className="gradient-text">{data.title}</span>
          </motion.p>
        )}

        {data.tagline && (
          <motion.p
            variants={item}
            className="mt-8 max-w-2xl body-text text-fg/80"
          >
            {data.tagline}
          </motion.p>
        )}

        <motion.div variants={item} className="mt-12 flex flex-wrap justify-center gap-4">
          <a
            href="#projects"
            className="btn-primary"
          >
            View work
          </a>
          <a
            href="#contact"
            className="btn-secondary"
          >
            Get in touch
          </a>
        </motion.div>
      </motion.div>

      <motion.a
        href="#about"
        aria-label="Scroll to about"
        className="absolute bottom-12 left-1/2 -translate-x-1/2 text-muted"
        animate={{ y: [0, 8, 0] }}
        transition={{ repeat: Infinity, duration: 1.8 }}
      >
        <ArrowDown size={22} />
      </motion.a>
    </section>
  );
}

