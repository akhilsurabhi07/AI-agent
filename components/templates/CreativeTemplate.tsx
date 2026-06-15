"use client";

import { motion, useInView } from "framer-motion";
import { useRef } from "react";
import { ArrowDown, MapPin, ExternalLink } from "lucide-react";
import type { ResumeData } from "@/lib/types";

// ─── helpers ────────────────────────────────────────────────────────────────

function skillPct(name: string): number {
  let h = 0;
  for (const c of name) h = (h * 31 + c.charCodeAt(0)) & 0xff;
  return 68 + (h % 27);
}

const GRADIENT = "linear-gradient(135deg, #7C5CFF, #36E0C8, #FF8A5C)";
const BAR_GRADIENT = "linear-gradient(90deg, #7C5CFF, #36E0C8)";

function gradientTextStyle(): React.CSSProperties {
  return {
    background: GRADIENT,
    WebkitBackgroundClip: "text",
    WebkitTextFillColor: "transparent",
    backgroundClip: "text",
  };
}

function projectTheme(theme?: string): {
  card: string;
  orb: string;
  glow: string;
} {
  switch (theme) {
    case "ai":
      return {
        card: "from-[#7C5CFF]/20 to-transparent border border-[#7C5CFF]/20",
        orb: "#7C5CFF",
        glow: "rgba(124,92,255,0.3)",
      };
    case "data":
      return {
        card: "from-[#36E0C8]/20 to-transparent border border-cyan-400/20",
        orb: "#36E0C8",
        glow: "rgba(54,224,200,0.3)",
      };
    case "design":
      return {
        card: "from-orange-400/20 to-transparent border border-orange-400/20",
        orb: "#FF8A5C",
        glow: "rgba(255,138,92,0.3)",
      };
    default:
      return {
        card: "from-white/5 to-transparent border border-white/10",
        orb: "#888",
        glow: "rgba(255,255,255,0.1)",
      };
  }
}

// ─── sub-components ─────────────────────────────────────────────────────────

function SectionWrapper({
  num,
  eyebrow,
  heading,
  children,
}: {
  num: string;
  eyebrow: string;
  heading: string;
  children: React.ReactNode;
}) {
  const words = heading.split(" ");
  return (
    <section className="relative py-20 md:py-28 px-8 border-t border-white/5">
      <div className="max-w-7xl mx-auto">
        {/* huge faded number */}
        <span
          aria-hidden
          className="absolute -top-4 right-8 text-[180px] md:text-[220px] font-black text-white/[0.025] select-none pointer-events-none leading-none"
        >
          {num}
        </span>

        <p className="text-xs font-mono tracking-[0.4em] text-[#7C5CFF] uppercase mb-2">
          {eyebrow}
        </p>
        <h2 className="text-4xl md:text-6xl font-black mb-12 md:mb-16">
          <span style={gradientTextStyle()}>{words[0]}</span>
          {words.length > 1 && (
            <span className="text-white/80"> {words.slice(1).join(" ")}</span>
          )}
        </h2>
        {children}
      </div>
    </section>
  );
}

function AnimatedBar({ name }: { name: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true });
  const pct = skillPct(name);

  return (
    <div className="mb-4">
      <div className="flex justify-between items-center mb-1">
        <span className="text-sm text-white/70">{name}</span>
        <span className="text-xs font-mono text-white/30">{pct}%</span>
      </div>
      <div className="h-1 w-full bg-white/5 rounded-full overflow-hidden" ref={ref}>
        <motion.div
          className="h-full rounded-full"
          style={{ background: BAR_GRADIENT }}
          initial={{ width: 0 }}
          animate={inView ? { width: `${pct}%` } : { width: 0 }}
          transition={{ duration: 1.2, ease: "easeOut" }}
        />
      </div>
    </div>
  );
}

// ─── main component ─────────────────────────────────────────────────────────

export default function CreativeTemplate({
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
  const nameWords = data.name.split(" ");

  const navLinks = [
    { label: "About", href: "#about" },
    { label: "Experience", href: "#experience" },
    { label: "Skills", href: "#skills" },
    { label: "Projects", href: "#projects" },
    { label: "Contact", href: "#contact" },
  ];

  const fadeUp = {
    hidden: { opacity: 0, y: 40 },
    visible: (i: number) => ({
      opacity: 1,
      y: 0,
      transition: { delay: i * 0.12, duration: 0.7, ease: "easeOut" as any },
    }),
  };

  return (
    <div className="bg-[#080818] text-[#E8ECF8] min-h-screen">
      {/* ──────────────────────── NAVIGATION ──────────────────────────── */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-[#080818]/80 backdrop-blur-xl border-b border-white/5">
        <div className="max-w-7xl mx-auto px-8 py-4 flex justify-between items-center">
          {/* left: name with violet dot */}
          <a href="#top" className="flex items-center gap-2 group">
            <span className="text-[#7C5CFF] text-lg leading-none">●</span>
            <span className="text-sm font-semibold tracking-wide text-white/80 group-hover:text-white transition-colors">
              {data.name}
            </span>
          </a>

          {/* center: nav links */}
          <ul className="hidden md:flex items-center gap-8">
            {navLinks.map((l) => (
              <li key={l.href}>
                <a
                  href={l.href}
                  className="text-sm text-white/50 hover:text-white transition-colors"
                >
                  {l.label}
                </a>
              </li>
            ))}
          </ul>

          {/* right: controls */}
          <div className="flex items-center gap-3">
            {!isPublic && onPublish && (
              <button
                onClick={onPublish}
                className="bg-gradient-to-r from-[#7C5CFF] to-[#5B3ECC] text-white text-xs font-semibold px-4 py-2 rounded-full shadow-lg shadow-[#7C5CFF]/30 hover:shadow-[#7C5CFF]/50 transition-shadow"
              >
                Publish
              </button>
            )}
            {!isPublic && (
              <button
                onClick={onReset}
                className="border border-[#7C5CFF]/40 hover:border-[#7C5CFF] text-[#7C5CFF] text-xs px-4 py-2 rounded-full transition-colors"
              >
                ← Reset
              </button>
            )}
          </div>
        </div>
      </nav>

      {/* ──────────────────────── HERO ────────────────────────────────── */}
      <section
        id="top"
        className="flex flex-col items-center justify-center text-center min-h-screen relative overflow-hidden"
      >
        {/* Background orbs */}
        <div
          aria-hidden
          className="absolute top-[-20%] left-[-10%] w-[600px] h-[600px] rounded-full opacity-20 blur-[120px] pointer-events-none"
          style={{ background: "#7C5CFF", animation: "drift 18s ease-in-out infinite alternate" }}
        />
        <div
          aria-hidden
          className="absolute bottom-[-10%] right-[-5%] w-[500px] h-[500px] rounded-full opacity-15 blur-[100px] pointer-events-none"
          style={{ background: "#36E0C8", animation: "drift 22s ease-in-out infinite alternate-reverse" }}
        />
        <div
          aria-hidden
          className="absolute top-[40%] left-[60%] w-[300px] h-[300px] rounded-full opacity-10 blur-[80px] pointer-events-none"
          style={{ background: "#FF8A5C", animation: "drift 15s ease-in-out infinite alternate" }}
        />

        <div className="relative z-10 px-8">
          {/* Location */}
          {data.location && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="text-xs tracking-widest text-white/40 uppercase mb-6 flex items-center justify-center gap-2"
            >
              <MapPin className="w-3 h-3" />
              {data.location}
            </motion.div>
          )}

          {/* Name — each word staggered */}
          <h1 className="text-[15vw] md:text-[10vw] font-black leading-none tracking-tighter mb-4">
            {nameWords.map((word, i) => (
              <motion.div
                key={i}
                custom={i}
                variants={fadeUp}
                initial="hidden"
                animate="visible"
                className="inline-block mr-[0.15em]"
                style={gradientTextStyle()}
              >
                {word}
              </motion.div>
            ))}
          </h1>

          {/* Title */}
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5, duration: 0.7 }}
            className="text-lg md:text-2xl text-white/50 font-light mt-4"
          >
            {data.title}
          </motion.p>

          {/* Tagline */}
          {data.tagline && (
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.65, duration: 0.7 }}
              className="text-sm text-white/40 max-w-xl mx-auto mt-3 leading-relaxed"
            >
              {data.tagline}
            </motion.p>
          )}

          {/* CTAs */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.8, duration: 0.7 }}
            className="flex flex-wrap items-center justify-center gap-4 mt-10"
          >
            <a
              href="#projects"
              className="bg-gradient-to-r from-[#7C5CFF] to-[#36E0C8] text-black font-bold rounded-full px-7 py-3 hover:scale-105 transition-transform"
            >
              View Projects
            </a>
            <a
              href="#contact"
              className="border border-white/20 rounded-full px-7 py-3 hover:border-[#7C5CFF] transition-colors text-white/80"
            >
              Get in Touch
            </a>
          </motion.div>
        </div>

        {/* Scroll indicator */}
        <motion.div
          className="absolute bottom-10 left-1/2 -translate-x-1/2 text-white/20"
          animate={{ y: [0, 10, 0] }}
          transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
        >
          <ArrowDown className="w-5 h-5" />
        </motion.div>
      </section>

      {/* ──────────────────────── ABOUT ───────────────────────────────── */}
      <div id="about">
        <SectionWrapper num="01" eyebrow="Who I Am" heading="About Me">
          <div className="grid md:grid-cols-2 gap-12 items-start">
            {/* left: bio */}
            <motion.p
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.7 }}
              className="text-xl leading-relaxed text-white/70"
            >
              {data.about}
            </motion.p>

            {/* right: education + other skills */}
            <motion.div
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.7, delay: 0.1 }}
              className="space-y-6"
            >
              {data.education.length > 0 && (
                <div className="border border-[#7C5CFF]/20 rounded-2xl p-6 bg-[#7C5CFF]/5">
                  <p className="text-xs font-mono tracking-widest text-[#7C5CFF] uppercase mb-4">
                    Education
                  </p>
                  {data.education.map((edu, i) => (
                    <div key={i} className="mb-3 last:mb-0">
                      <p className="font-semibold text-white/90">{edu.degree}</p>
                      <p className="text-sm text-white/50">
                        {edu.institution}
                        {edu.year && ` · ${edu.year}`}
                      </p>
                    </div>
                  ))}
                </div>
              )}

              {data.otherSkills.length > 0 && (
                <div>
                  <p className="text-xs font-mono tracking-widest text-[#7C5CFF] uppercase mb-3">
                    Also good at
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {data.otherSkills.map((s, i) => (
                      <span
                        key={i}
                        className="text-xs border border-white/10 rounded-full px-3 py-1 text-white/50"
                      >
                        {s}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Quick info */}
              <div className="space-y-2 text-sm">
                {data.email && (
                  <div className="flex items-center gap-2 text-white/40">
                    <span className="text-[#7C5CFF]">✉</span>
                    <a href={`mailto:${data.email}`} className="hover:text-white transition-colors">
                      {data.email}
                    </a>
                  </div>
                )}
                {data.phone && (
                  <div className="flex items-center gap-2 text-white/40">
                    <span className="text-[#7C5CFF]">✆</span>
                    <span>{data.phone}</span>
                  </div>
                )}
                {data.website && (
                  <div className="flex items-center gap-2 text-white/40">
                    <span className="text-[#7C5CFF]">⌘</span>
                    <a
                      href={data.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hover:text-white transition-colors"
                    >
                      {data.website}
                    </a>
                  </div>
                )}
              </div>
            </motion.div>
          </div>
        </SectionWrapper>
      </div>

      {/* ──────────────────────── EXPERIENCE ──────────────────────────── */}
      <div id="experience">
        <SectionWrapper num="02" eyebrow="Career" heading="Experience">
          {data.experience.map((exp, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: i * 0.08 }}
              className="border-l-4 border-[#7C5CFF] pl-6 py-6 mb-8 last:mb-0"
            >
              <div className="flex flex-wrap items-start justify-between gap-2 mb-1">
                <h3 className="text-xl font-bold text-white">{exp.role}</h3>
                <span className="font-mono text-xs text-white/40">
                  {exp.start} — {exp.end}
                </span>
              </div>
              <p className="text-[#36E0C8] text-sm mb-1">
                {exp.company}
                {exp.location && (
                  <span className="text-white/30 ml-2">· {exp.location}</span>
                )}
              </p>
              {exp.summary && (
                <p className="text-white/50 text-sm mt-2 mb-3">{exp.summary}</p>
              )}
              {exp.highlights.length > 0 && (
                <ul className="space-y-2 mt-4">
                  {exp.highlights.map((h, j) => (
                    <li key={j} className="text-sm text-white/60 flex items-start gap-2">
                      <span className="text-[#FF8A5C] text-xs mt-0.5 shrink-0">◆</span>
                      {h}
                    </li>
                  ))}
                </ul>
              )}
            </motion.div>
          ))}
        </SectionWrapper>
      </div>

      {/* ──────────────────────── SKILLS ──────────────────────────────── */}
      <div id="skills">
        <SectionWrapper num="03" eyebrow="Expertise" heading="Skills">
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-10">
            {data.skills.map((group, gi) => (
              <motion.div
                key={gi}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: gi * 0.07 }}
              >
                <p className="text-xs tracking-widest text-[#36E0C8] font-mono uppercase mb-4">
                  {group.category}
                </p>
                {group.items.map((item, ii) => (
                  <AnimatedBar key={ii} name={item} />
                ))}
              </motion.div>
            ))}
          </div>
        </SectionWrapper>
      </div>

      {/* ──────────────────────── PROJECTS ────────────────────────────── */}
      <div id="projects">
        <SectionWrapper num="04" eyebrow="Work" heading="Projects">
          <div className="grid md:grid-cols-2 gap-6">
            {data.projects.map((proj, i) => {
              const theme = projectTheme(proj.theme);
              return (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.6, delay: i * 0.08 }}
                  className={`group rounded-3xl p-8 overflow-hidden relative bg-gradient-to-br hover:scale-[1.02] transition-transform ${theme.card}`}
                >
                  {/* glow orb top-right */}
                  <div
                    aria-hidden
                    className="absolute top-0 right-0 w-32 h-32 rounded-full blur-[60px] opacity-40 pointer-events-none"
                    style={{ background: theme.orb }}
                  />

                  <div className="relative z-10">
                    <div className="flex items-start justify-between gap-4 mb-1">
                      <h3 className="text-2xl font-bold text-white">{proj.name}</h3>
                      {proj.url && (
                        <a
                          href={proj.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-white/30 hover:text-white transition-colors shrink-0 mt-1"
                        >
                          <ExternalLink className="w-4 h-4" />
                        </a>
                      )}
                    </div>
                    {proj.tagline && (
                      <p className="text-white/50 text-sm mt-1">{proj.tagline}</p>
                    )}
                    <p className="text-white/60 mt-3 text-sm leading-relaxed">
                      {proj.description}
                    </p>
                    <div className="flex flex-wrap gap-2 mt-5">
                      {proj.tech.map((t, ti) => (
                        <span
                          key={ti}
                          className="font-mono text-[10px] border border-white/20 rounded px-2 py-0.5 text-white/50"
                        >
                          {t}
                        </span>
                      ))}
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </SectionWrapper>
      </div>

      {/* ──────────────────────── ACHIEVEMENTS ────────────────────────── */}
      {data.achievements.length > 0 && (
        <SectionWrapper num="05" eyebrow="Impact" heading="Achievements">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {data.achievements.map((ach, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: i * 0.07 }}
                className="bg-gradient-to-br from-[#7C5CFF]/10 to-[#36E0C8]/5 border border-[#7C5CFF]/20 rounded-2xl p-6 text-center"
              >
                {ach.metric !== undefined ? (
                  <div className="text-5xl font-black" style={gradientTextStyle()}>
                    {ach.metric}
                    {ach.metricSuffix && (
                      <span className="text-2xl">{ach.metricSuffix}</span>
                    )}
                  </div>
                ) : (
                  <div className="text-3xl font-black" style={gradientTextStyle()}>
                    ★
                  </div>
                )}
                <p className="text-sm text-white/60 mt-2 leading-snug">{ach.title}</p>
                {ach.detail && (
                  <p className="text-xs text-white/30 mt-1">{ach.detail}</p>
                )}
              </motion.div>
            ))}
          </div>
        </SectionWrapper>
      )}

      {/* ──────────────────────── CONTACT ─────────────────────────────── */}
      <div id="contact" className="px-8 py-20 md:py-28 max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
          className="bg-gradient-to-br from-[#7C5CFF]/20 via-[#36E0C8]/5 to-[#FF8A5C]/10 border border-[#7C5CFF]/20 rounded-3xl p-16 md:p-24 text-center mt-16"
        >
          <p className="text-xs font-mono tracking-[0.4em] text-[#7C5CFF] uppercase mb-4">
            Get in Touch
          </p>
          <h2
            className="text-5xl md:text-7xl font-black mb-8"
            style={gradientTextStyle()}
          >
            Let&apos;s Create
          </h2>

          {data.email && (
            <a
              href={`mailto:${data.email}`}
              className="inline-block text-xl md:text-2xl text-white/70 hover:text-white transition-colors mb-10 hover:[text-shadow:0_0_30px_rgba(124,92,255,0.6)]"
            >
              {data.email}
            </a>
          )}

          {data.socials.length > 0 && (
            <div className="flex flex-wrap items-center justify-center gap-3 mt-4">
              {data.socials.map((s, i) => (
                <a
                  key={i}
                  href={s.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="border border-white/20 hover:border-[#7C5CFF] hover:text-[#7C5CFF] text-white/50 transition-colors rounded-full px-5 py-2 text-sm flex items-center gap-2"
                >
                  {s.label}
                  <ExternalLink className="w-3 h-3" />
                </a>
              ))}
            </div>
          )}
        </motion.div>
      </div>

      {/* ──────────────────────── FOOTER ──────────────────────────────── */}
      <footer className="text-center py-8 text-xs text-white/20 border-t border-white/5">
        <span style={gradientTextStyle()}>{data.name}</span> — Built with passion
      </footer>
    </div>
  );
}
