"use client";

import Section from "../ui/Section";
import Reveal from "../ui/Reveal";
import type { ResumeData } from "@/lib/types";

export default function Experience({ data }: { data: ResumeData }) {
  if (data.experience.length === 0) return null;

  return (
    <Section id="experience" eyebrow="Experience" title="Where I've made an impact">
      <div className="relative border-l border-line pl-8 md:pl-12">
        {data.experience.map((job, i) => (
          <Reveal key={i} delay={i * 0.05}>
            <div className="relative mb-12 last:mb-0">
              {/* node */}
              <span className="absolute -left-[34px] top-1.5 h-3 w-3 rounded-full bg-aqua ring-4 ring-aqua/15 md:-left-[50px]" />

              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h3 className="font-display text-xl font-semibold md:text-2xl">
                  {job.role}{" "}
                  <span className="text-violet">@ {job.company}</span>
                </h3>
                <span className="font-mono text-xs text-muted">
                  {job.start} — {job.end}
                </span>
              </div>

              {job.location && (
                <p className="mt-1 text-sm text-muted">{job.location}</p>
              )}
              {job.summary && (
                <p className="mt-3 text-fg/80">{job.summary}</p>
              )}

              {job.highlights?.length > 0 && (
                <ul className="mt-4 space-y-2">
                  {job.highlights.map((h, j) => (
                    <li key={j} className="flex gap-3 text-fg/75">
                      <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-coral" />
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </Reveal>
        ))}
      </div>
    </Section>
  );
}
