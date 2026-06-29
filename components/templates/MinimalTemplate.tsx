"use client";

import { motion, useInView } from "framer-motion";
import { useRef } from "react";
import { ExternalLink, MapPin, ArrowDown, RotateCcw, Globe } from "lucide-react";
import type { ResumeData } from "@/lib/types";

function Reveal({
  children,
  delay = 0,
  className,
}: {
  children: React.ReactNode;
  delay?: number;
  className?: string;
}) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-60px" });
  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 20 }}
      animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
      transition={{ duration: 0.55, delay, ease: [0.22, 1, 0.36, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export default function MinimalTemplate({
  data,
  onReset,
  isPublic,
  onPublish,
}: {
  data: ResumeData;
  onReset: () => void;
  isPublic?: boolean;
  onPublish?: () => void;
}) {
  const scrollTo = (id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: "smooth" });
  };

  const navLinks = [
    { label: "About", id: "about" },
    { label: "Experience", id: "experience" },
    { label: "Skills", id: "skills" },
    { label: "Projects", id: "projects" },
    ...(data.achievements.length > 0
      ? [{ label: "Achievements", id: "achievements" }]
      : []),
    { label: "Contact", id: "contact" },
  ];

  return (
    <div className="min-h-screen bg-[#F5F4EF] text-[#111111]">
      {/* Navigation */}
      <nav className="bg-[#F5F4EF] border-b border-black/10 sticky top-0 z-50">
        <div style={{ maxWidth: 1024, margin: "0 auto", padding: "20px 32px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <span className="text-sm font-medium tracking-wide">{data.name}</span>
          <div className="flex items-center gap-6">
            {navLinks.map((link) => (
              <button
                key={link.id}
                onClick={() => scrollTo(link.id)}
                className="text-xs text-[#666] hover:text-black tracking-wide uppercase transition-colors hidden md:block"
              >
                {link.label}
              </button>
            ))}
            {!isPublic && onPublish && (
              <button
                onClick={onPublish}
                className="inline-flex items-center gap-1.5 bg-[var(--accent-primary)] text-var(--text-primary) hover:bg-[var(--accent-primary)]/90 px-4 py-2 rounded-full text-xs font-medium transition-all"
              >
                <Globe size={12} />
                Publish
              </button>
            )}
            {!isPublic && (
              <button
                onClick={onReset}
                className="inline-flex items-center gap-1.5 border border-black/25 hover:border-black/40 text-black px-4 py-2 rounded-full text-xs font-medium transition-all"
              >
                <RotateCcw size={12} />
                New resume
              </button>
            )}
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section style={{ maxWidth: 1024, margin: "0 auto", padding: "112px 32px 80px" }}>
        {data.location && (
          <Reveal>
            <p className="text-xs uppercase tracking-widest text-[#999] mb-6 flex items-center gap-2">
              <MapPin size={11} />
              {data.location}
            </p>
          </Reveal>
        )}

        <motion.h1
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
          className="text-7xl md:text-9xl font-display font-bold leading-[0.9] text-[#111] tracking-tight"
        >
          {data.name}
        </motion.h1>

        <Reveal delay={0.15}>
          <div className="mt-6 h-px bg-black/20 w-full" />
        </Reveal>

        <Reveal delay={0.2}>
          <p className="mt-8 text-lg text-[#555] font-light">{data.title}</p>
        </Reveal>

        {data.tagline && (
          <Reveal delay={0.28}>
            <p className="mt-4 text-2xl md:text-3xl text-[#111] font-display font-medium max-w-2xl leading-snug">
              {data.tagline}
            </p>
          </Reveal>
        )}

        <Reveal delay={0.36}>
          <div className="mt-10 flex gap-4 flex-wrap">
            <button
              onClick={() => scrollTo("contact")}
              className="inline-flex items-center justify-center bg-[#111111] text-var(--text-primary) hover:bg-black/90 px-6 py-3 rounded-full text-sm font-medium transition-all hover:-translate-y-0.5"
            >
              Get in touch
            </button>
            <button
              onClick={() => scrollTo("experience")}
              className="inline-flex items-center justify-center border border-black/25 hover:border-black/40 text-[#111111] px-6 py-3 rounded-full text-sm font-medium transition-all hover:-translate-y-0.5"
            >
              View work <ArrowDown size={13} className="ml-1" />
            </button>
          </div>
        </Reveal>
      </section>

      {/* About */}
      <section id="about" className="border-t border-black/10">
        <div style={{ maxWidth: 1024, margin: "0 auto", padding: "80px 32px" }}>
          <div className="flex flex-col items-center text-center">
            <Reveal>
              <p className="text-xs uppercase tracking-[0.3em] text-[var(--accent-primary)] mb-8 font-mono">
                About
              </p>
            </Reveal>
            <Reveal delay={0.05}>
              <h2 className="text-4xl md:text-5xl font-display font-bold mb-12">
                Who I am
              </h2>
            </Reveal>
          </div>

          <div className="md:grid md:grid-cols-[1.5fr_1fr] gap-16">
            <Reveal delay={0.1}>
              <p className="text-xl leading-relaxed text-[#333]">{data.about}</p>

              {data.otherSkills.length > 0 && (
                <div className="mt-8">
                  <p className="text-xs uppercase tracking-[0.3em] text-[#999] mb-3 font-mono">
                    Also into
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {data.otherSkills.map((s) => (
                      <span
                        key={s}
                        className="border border-black/15 rounded-full text-sm px-3 py-1 text-[#444]"
                      >
                        {s}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </Reveal>

            <Reveal delay={0.18}>
              <div className="mt-10 md:mt-0 space-y-4">
                {data.education.length > 0 && (
                  <div className="border border-black/10 rounded-xl p-6 bg-var(--text-primary)/60">
                    <p className="text-xs uppercase tracking-[0.3em] text-[var(--green)] mb-4 font-mono">
                      Education
                    </p>
                    <div className="space-y-4">
                      {data.education.map((edu, i) => (
                        <div key={i}>
                          <p className="font-semibold text-sm">{edu.degree}</p>
                          <p className="text-[#666] text-sm mt-0.5">
                            {edu.institution}
                          </p>
                          {edu.year && (
                            <p className="text-[#999] text-xs font-mono mt-0.5">
                              {edu.year}
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {(data.email || data.phone || data.website) && (
                  <div className="border border-black/10 rounded-xl p-6 bg-var(--text-primary)/60">
                    <p className="text-xs uppercase tracking-[0.3em] text-[var(--green)] mb-4 font-mono">
                      Contact
                    </p>
                    <div className="space-y-2 text-sm">
                      {data.email && (
                        <a
                          href={`mailto:${data.email}`}
                          className="block text-[#333] hover:text-[var(--accent-primary)] transition-colors truncate"
                        >
                          {data.email}
                        </a>
                      )}
                      {data.phone && (
                        <a
                          href={`tel:${data.phone}`}
                          className="block text-[#333] hover:text-[var(--accent-primary)] transition-colors"
                        >
                          {data.phone}
                        </a>
                      )}
                      {data.website && (
                        <a
                          href={data.website}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="block text-[#333] hover:text-[var(--accent-primary)] transition-colors truncate"
                        >
                          {data.website}
                        </a>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Experience */}
      <section id="experience" className="border-t border-black/10">
        <div style={{ maxWidth: 1024, margin: "0 auto", padding: "80px 32px" }}>
          <div className="flex flex-col items-center text-center">
            <Reveal>
              <p className="text-xs uppercase tracking-[0.3em] text-[var(--accent-primary)] mb-8 font-mono">
                Experience
              </p>
            </Reveal>
            <Reveal delay={0.05}>
              <h2 className="text-4xl md:text-5xl font-display font-bold mb-12">
                Work history
              </h2>
            </Reveal>
          </div>

          <div>
            {data.experience.map((exp, i) => (
              <Reveal key={i} delay={0.05 * i}>
                <div className="py-8 border-b border-black/10 last:border-0">
                  <div className="flex justify-between items-start gap-4">
                    <div>
                      <p className="font-semibold text-xl">{exp.role}</p>
                      <p className="text-[#666] mt-1">
                        {exp.company}
                        {exp.location ? ` · ${exp.location}` : ""}
                      </p>
                    </div>
                    <span className="text-sm text-[#999] font-mono whitespace-nowrap shrink-0">
                      {exp.start} — {exp.end}
                    </span>
                  </div>

                  {exp.summary && (
                    <p className="mt-3 text-[#555] text-sm leading-relaxed">
                      {exp.summary}
                    </p>
                  )}

                  {exp.highlights.length > 0 && (
                    <ul className="mt-4 space-y-2">
                      {exp.highlights.map((h, j) => (
                        <li
                          key={j}
                          className="text-[#444] text-sm before:content-['→'] before:mr-2 before:text-[var(--accent-primary)] flex"
                        >
                          <span>{h}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Skills */}
      <section id="skills" className="border-t border-black/10">
        <div style={{ maxWidth: 1024, margin: "0 auto", padding: "80px 32px" }}>
          <div className="flex flex-col items-center text-center">
            <Reveal>
              <p className="text-xs uppercase tracking-[0.3em] text-[var(--accent-primary)] mb-8 font-mono">
                Skills
              </p>
            </Reveal>
            <Reveal delay={0.05}>
              <h2 className="text-4xl md:text-5xl font-display font-bold mb-12">
                Toolkit
              </h2>
            </Reveal>
          </div>

          <div className="space-y-10">
            {data.skills.map((group, i) => (
              <Reveal key={i} delay={0.05 * i}>
                <div>
                  <p className="text-xs uppercase tracking-widest text-[var(--green)] mb-3 font-mono">
                    {group.category}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {group.items.map((item) => (
                      <span
                        key={item}
                        className="border border-black/15 rounded-full text-sm px-3 py-1 hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)] transition-colors cursor-default"
                      >
                        {item}
                      </span>
                    ))}
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Projects */}
      <section id="projects" className="border-t border-black/10">
        <div style={{ maxWidth: 1024, margin: "0 auto", padding: "80px 32px" }}>
          <div className="flex flex-col items-center text-center">
            <Reveal>
              <p className="text-xs uppercase tracking-[0.3em] text-[var(--accent-primary)] mb-8 font-mono">
                Projects
              </p>
            </Reveal>
            <Reveal delay={0.05}>
              <h2 className="text-4xl md:text-5xl font-display font-bold mb-12">
                Selected work
              </h2>
            </Reveal>
          </div>

          <div className="md:grid md:grid-cols-2 gap-6 space-y-6 md:space-y-0">
            {data.projects.map((project, i) => (
              <Reveal key={i} delay={0.06 * i}>
                <div className="bg-var(--text-primary) border border-black/10 rounded-2xl p-8 hover:shadow-lg hover:border-[var(--accent-primary)]/30 transition-all group h-full flex flex-col">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <h3 className="font-display font-bold text-2xl group-hover:text-[var(--accent-primary)] transition-colors">
                        {project.name}
                      </h3>
                      {project.tagline && (
                        <p className="text-[#999] text-sm mt-1">
                          {project.tagline}
                        </p>
                      )}
                    </div>
                    {project.url && (
                      <a
                        href={project.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[#999] hover:text-[var(--accent-primary)] transition-colors shrink-0 mt-1"
                      >
                        <ExternalLink size={16} />
                      </a>
                    )}
                  </div>

                  <p className="text-[#555] mt-4 text-sm leading-relaxed flex-1">
                    {project.description}
                  </p>

                  {project.tech.length > 0 && (
                    <div className="mt-6 flex flex-wrap gap-1.5">
                      {project.tech.map((t) => (
                        <span
                          key={t}
                          className="font-mono text-[11px] bg-black/5 rounded px-2 py-0.5 text-[#555]"
                        >
                          {t}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Achievements */}
      {data.achievements.length > 0 && (
        <section id="achievements" className="border-t border-black/10">
          <div style={{ maxWidth: 1024, margin: "0 auto", padding: "80px 32px" }}>
            <div className="flex flex-col items-center text-center">
              <Reveal>
                <p className="text-xs uppercase tracking-[0.3em] text-[var(--accent-primary)] mb-8 font-mono">
                  Achievements
                </p>
              </Reveal>
              <Reveal delay={0.05}>
                <h2 className="text-4xl md:text-5xl font-display font-bold mb-12">
                  By the numbers
                </h2>
              </Reveal>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {data.achievements.map((ach, i) => (
                <Reveal key={i} delay={0.07 * i}>
                  <div className="bg-var(--text-primary) border border-black/10 rounded-xl p-6 text-center">
                    {ach.metric !== undefined ? (
                      <p className="text-4xl font-display font-black text-[var(--accent-primary)]">
                        {ach.metric}
                        {ach.metricSuffix ?? ""}
                      </p>
                    ) : (
                      <p className="text-4xl font-display font-black text-[var(--accent-primary)]">
                        ✦
                      </p>
                    )}
                    <p className="text-sm text-[#666] mt-2 leading-snug">
                      {ach.title}
                    </p>
                    {ach.detail && (
                      <p className="text-xs text-[#999] mt-1">{ach.detail}</p>
                    )}
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Contact / Footer */}
      <section id="contact" className="border-t border-black/10">
        <div style={{ maxWidth: 1024, margin: "0 auto", padding: "80px 32px" }}>
          <Reveal>
            <div className="bg-[#111111] text-var(--text-primary) rounded-3xl p-16 mt-0 text-center">
              <p className="text-xs uppercase tracking-[0.3em] text-var(--text-primary)/40 mb-4 font-mono">
                Let's connect
              </p>
              <h2 className="text-4xl md:text-5xl font-display font-bold mb-6">
                Got a project in mind?
              </h2>
              <p className="text-var(--text-primary)/60 mb-8 text-lg max-w-md mx-auto">
                I&apos;m always open to interesting conversations and new
                opportunities.
              </p>

              {data.email && (
                <a
                  href={`mailto:${data.email}`}
                  className="text-2xl text-[#ccc] hover:text-var(--text-primary) border-b border-var(--text-primary)/20 hover:border-var(--text-primary) transition-colors pb-0.5 inline-block"
                >
                  {data.email}
                </a>
              )}

              {data.socials.length > 0 && (
                <div className="mt-10 flex flex-wrap justify-center gap-3">
                  {data.socials.map((social) => (
                    <a
                      key={social.label}
                      href={social.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-chip"
                    >
                      {social.label}
                    </a>
                  ))}
                </div>
              )}

              <div className="mt-12 pt-8 border-t border-var(--text-primary)/10 flex justify-between items-center text-xs text-var(--text-primary)/30 flex-wrap gap-3">
                <span>{data.name}</span>
                <button
                  onClick={onReset}
                  className="hover:text-var(--text-primary)/60 transition-colors cursor-pointer"
                >
                  ← Change template
                </button>
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
