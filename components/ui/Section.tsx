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
    <section id={id} className="relative scroll-mt-24 py-24">
      <div className="container-x flex flex-col items-center">
        <Reveal>
          <div className="flex flex-col items-center text-center">
            <p className="eyebrow mb-4">{eyebrow}</p>
            <h2 className="section-title mb-12 max-w-3xl">
              {title}
            </h2>
          </div>
        </Reveal>
        <div className="w-full text-left">
          {children}
        </div>
      </div>
    </section>
  );
}
