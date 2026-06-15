"use client";

import { Mail, Phone, Globe, ArrowUpRight } from "lucide-react";
import Reveal from "../ui/Reveal";
import type { ResumeData } from "@/lib/types";

export default function Contact({ data }: { data: ResumeData }) {
  const hasContact =
    data.email || data.phone || data.website || data.socials.length > 0;

  return (
    <footer id="contact" className="relative scroll-mt-24 pb-16 pt-24 md:pt-32">
      <div className="container-x">
        <Reveal>
          <p className="eyebrow mb-4">Contact</p>
          <h2 className="max-w-3xl font-display text-4xl font-bold leading-tight md:text-6xl">
            Let's build something{" "}
            <span className="gradient-text">worth shipping.</span>
          </h2>
        </Reveal>

        {data.email && (
          <Reveal delay={0.1}>
            <a
              href={`mailto:${data.email}`}
              className="mt-8 inline-flex items-center gap-3 font-display text-2xl font-medium underline-offset-8 transition-all hover:text-aqua hover:underline md:text-4xl"
            >
              {data.email}
              <ArrowUpRight className="opacity-60" />
            </a>
          </Reveal>
        )}

        {hasContact && (
          <Reveal delay={0.15}>
            <div className="mt-10 flex flex-wrap items-center gap-3">
              {data.phone && (
                <a
                  href={`tel:${data.phone}`}
                  className="glass inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm transition-colors hover:bg-surface-2"
                >
                  <Phone size={14} /> {data.phone}
                </a>
              )}
              {data.website && (
                <a
                  href={data.website}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="glass inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm transition-colors hover:bg-surface-2"
                >
                  <Globe size={14} /> Website
                </a>
              )}
              {data.email && (
                <a
                  href={`mailto:${data.email}`}
                  className="glass inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm transition-colors hover:bg-surface-2"
                >
                  <Mail size={14} /> Email
                </a>
              )}
              {data.socials.map((s, i) => (
                <a
                  key={i}
                  href={s.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="glass inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm transition-colors hover:bg-surface-2"
                >
                  {s.label} <ArrowUpRight size={13} className="opacity-60" />
                </a>
              ))}
            </div>
          </Reveal>
        )}

        <div className="mt-20 flex flex-col items-start justify-between gap-4 border-t border-line pt-8 text-sm text-muted md:flex-row md:items-center">
          <p>
            © {new Date().getFullYear()} {data.name}
          </p>
          <p className="font-mono text-xs">Built from a resume</p>
        </div>
      </div>
    </footer>
  );
}
