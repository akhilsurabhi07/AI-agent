"use client";

import { motion } from "framer-motion";
import Section from "../ui/Section";
import Reveal from "../ui/Reveal";
import type { ResumeData } from "@/lib/types";

export default function Skills({ data }: { data: ResumeData }) {
  if (data.skills.length === 0) return null;

  return (
    <Section id="skills" eyebrow="Skills & Tech" title="The tools I reach for">
      <div className="grid gap-6 md:grid-cols-3">
        {data.skills.map((group, gi) => (
          <Reveal key={gi} delay={gi * 0.08}>
            <div className="portfolio-glass p-6 h-full">
              <p className="eyebrow mb-6">{group.category}</p>
              <motion.ul
                className="flex flex-wrap gap-2"
                initial="hidden"
                whileInView="show"
                viewport={{ once: true, margin: "-60px" }}
                variants={{
                  hidden: {},
                  show: { transition: { staggerChildren: 0.04 } },
                }}
              >
                {group.items.map((item, i) => (
                  <motion.li
                    key={i}
                    variants={{
                      hidden: { opacity: 0, scale: 0.8 },
                      show: { opacity: 1, scale: 1 },
                    }}
                    className="rounded-full border border-line bg-surface/60 px-4 py-2 small-text text-fg/90 transition-colors hover:border-violet/60 hover:text-fg"
                  >
                    {item}
                  </motion.li>
                ))}
              </motion.ul>
            </div>
          </Reveal>
        ))}
      </div>
    </Section>
  );
}
