"use client";

import type { ReactNode } from "react";
import Reveal from "./Reveal";

interface SectionProps {
  id: string;
  eyebrow: string;
  title: ReactNode;
  children: ReactNode;
}

export default function Section({ id, eyebrow, title, children }: SectionProps) {
  return (
    <section id={id} className="relative scroll-mt-24 py-24 md:py-32">
      <div className="container-x">
        <Reveal>
          <p className="eyebrow mb-4">{eyebrow}</p>
          <h2 className="mb-12 max-w-3xl font-display text-3xl font-bold leading-tight md:text-5xl">
            {title}
          </h2>
        </Reveal>
        {children}
      </div>
    </section>
  );
}
