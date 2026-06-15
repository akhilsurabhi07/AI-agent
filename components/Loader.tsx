"use client";

import { motion } from "framer-motion";
import AuroraBackground from "./AuroraBackground";

const steps = ["Reading the PDF", "Understanding your story", "Designing your page"];

export default function Loader() {
  return (
    <motion.main
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="relative flex min-h-screen items-center justify-center px-6"
    >
      <AuroraBackground />
      <div className="text-center">
        <div className="mx-auto mb-8 h-14 w-14">
          <motion.div
            className="h-full w-full rounded-full border-2 border-line border-t-aqua"
            animate={{ rotate: 360 }}
            transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
          />
        </div>
        <div className="space-y-2">
          {steps.map((s, i) => (
            <motion.p
              key={s}
              initial={{ opacity: 0.3 }}
              animate={{ opacity: [0.3, 1, 0.3] }}
              transition={{
                repeat: Infinity,
                duration: 1.8,
                delay: i * 0.5,
              }}
              className="font-mono text-sm text-muted"
            >
              {s}
            </motion.p>
          ))}
        </div>
      </div>
    </motion.main>
  );
}
