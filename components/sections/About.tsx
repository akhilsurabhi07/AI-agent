"use client";

import Section from "../ui/Section";
import Reveal from "../ui/Reveal";
import type { ResumeData } from "@/lib/types";
import { GraduationCap } from "lucide-react";

export default function About({ data }: { data: ResumeData }) {
  if (!data.about && data.education.length === 0) return null;

  return (
    <Section id="about" eyebrow="About" title="The short version">
      <div className="grid gap-12 md:grid-cols-[1.6fr_1fr]">
        <Reveal>
          <p className="body-text text-fg/85">
            {data.about}
          </p>
        </Reveal>

        {data.education.length > 0 && (
          <Reveal delay={0.15}>
            <div className="portfolio-glass p-6">
              <p className="eyebrow mb-6 flex items-center gap-2">
                <GraduationCap size={14} /> Education
              </p>
              <ul className="space-y-6">
                {data.education.map((e, i) => (
                  <li key={i}>
                    <p className="card-title text-fg">{e.degree}</p>
                    <p className="small-text text-muted mt-2">
                      {e.institution}
                      {e.year ? ` · ${e.year}` : ""}
                    </p>
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>
        )}
      </div>
    </Section>
  );
}
