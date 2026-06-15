"use client";

import { useEffect, useRef, useState } from "react";
import { animate, useInView, motion } from "framer-motion";
import Section from "../ui/Section";
import Reveal from "../ui/Reveal";
import type { AchievementItem, ResumeData } from "@/lib/types";

function Counter({ value, suffix }: { value: number; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    if (!inView) return;
    const controls = animate(0, value, {
      duration: 1.4,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (v) => setDisplay(Math.round(v)),
    });
    return () => controls.stop();
  }, [inView, value]);

  return (
    <span ref={ref}>
      {display}
      {suffix}
    </span>
  );
}

function Card({ item, index }: { item: AchievementItem; index: number }) {
  return (
    <Reveal delay={index * 0.06}>
      <div className="glass h-full rounded-2xl p-6">
        {typeof item.metric === "number" ? (
          <p className="font-display text-4xl font-bold gradient-text md:text-5xl">
            <Counter value={item.metric} suffix={item.metricSuffix} />
          </p>
        ) : (
          <p className="font-display text-2xl font-bold">{item.title}</p>
        )}
        <p className="mt-3 font-display font-semibold">
          {typeof item.metric === "number" ? item.title : ""}
        </p>
        {item.detail && <p className="mt-1 text-sm text-muted">{item.detail}</p>}
      </div>
    </Reveal>
  );
}

export default function Achievements({ data }: { data: ResumeData }) {
  if (data.achievements.length === 0 && data.otherSkills.length === 0) return null;

  return (
    <Section id="achievements" eyebrow="Highlights" title="A few things I'm proud of">
      {data.achievements.length > 0 && (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {data.achievements.map((a, i) => (
            <Card key={i} item={a} index={i} />
          ))}
        </div>
      )}

      {data.otherSkills.length > 0 && (
        <Reveal delay={0.1}>
          <div className="mt-12">
            <p className="eyebrow mb-4">Also</p>
            <motion.div className="flex flex-wrap gap-2">
              {data.otherSkills.map((s, i) => (
                <span
                  key={i}
                  className="rounded-full border border-line px-4 py-2 text-sm text-fg/85"
                >
                  {s}
                </span>
              ))}
            </motion.div>
          </div>
        </Reveal>
      )}
    </Section>
  );
}
