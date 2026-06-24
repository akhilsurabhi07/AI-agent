"use client";

import { Mail, Phone, Globe, ArrowUpRight } from "lucide-react";
import Reveal from "../ui/Reveal";
import type { ResumeData } from "@/lib/types";

export default function Contact({ data }: { data: ResumeData }) {
  const hasContact =
    data.email || data.phone || data.website || data.socials.length > 0;

  return (
    <footer id="contact" className="relative scroll-mt-24 pb-16 pt-24 md:pt-32">
      <div className="container-x flex flex-col items-center">
        <Reveal>
          <div className="flex flex-col items-center text-center">
            <p className="eyebrow mb-4">Contact</p>
            <h2 className="section-title max-w-3xl">
              Let's build something{" "}
              <span className="gradient-text">worth shipping.</span>
            </h2>
          </div>
        </Reveal>

        {data.email && (
          <Reveal delay={0.1}>
            <div className="flex justify-center mt-8">
              <a
                href={`mailto:${data.email}`}
                className="inline-flex items-center gap-3 font-display text-2xl font-medium underline-offset-8 transition-all hover:text-aqua hover:underline md:text-4xl"
              >
                {data.email}
                <ArrowUpRight className="opacity-60" />
              </a>
            </div>
          </Reveal>
        )}

        {hasContact && (
          <Reveal delay={0.15}>
            <div className="mt-12 flex flex-wrap items-center justify-center gap-3">
              {data.phone && (
                <a
                  href={`tel:${data.phone}`}
                  className="btn-chip"
                >
                  <Phone size={14} /> {data.phone}
                </a>
              )}
              {data.website && (
                <a
                  href={data.website}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-chip"
                >
                  <Globe size={14} /> Website
                </a>
              )}
              {data.email && (
                <a
                  href={`mailto:${data.email}`}
                  className="btn-chip"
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
                  className="btn-chip"
                >
                  {s.label} <ArrowUpRight size={13} className="opacity-60" />
                </a>
              ))}
            </div>
          </Reveal>
        )}

        <div className="mt-16 w-full flex flex-col items-center justify-between gap-4 border-t border-line pt-8 small-text text-muted md:flex-row md:items-center">
          <p>
            © {new Date().getFullYear()} {data.name}
          </p>
          <p className="font-mono text-xs">Built from a resume</p>
        </div>
      </div>
    </footer>
  );
}
