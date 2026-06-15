"use client";

import { motion, useInView } from "framer-motion";
import { useRef, useState } from "react";
import { ArrowDown, MapPin, ExternalLink } from "lucide-react";
import type { ResumeData } from "@/lib/types";

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------
const VIOLET = "#7C5CFF";
const AQUA = "#36E0C8";

// ---------------------------------------------------------------------------
// Film Grain Overlay
// ---------------------------------------------------------------------------
function FilmGrain() {
  return (
    <div
      aria-hidden
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 9999,
        pointerEvents: "none",
        opacity: 0.035,
      }}
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width="100%"
        height="100%"
        style={{ position: "absolute", inset: 0 }}
      >
        <filter id="grain">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.75"
            numOctaves="4"
            stitchTiles="stitch"
          />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="100%" height="100%" filter="url(#grain)" />
      </svg>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Navigation
// ---------------------------------------------------------------------------
function Navigation({ name, onReset, onPublish, isPublic }: { name: string; onReset: () => void; onPublish?: () => void; isPublic?: boolean }) {
  const initial = name.charAt(0).toUpperCase();

  return (
    <motion.nav
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, delay: 0.2 }}
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        right: 0,
        zIndex: 50,
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        padding: "20px 32px",
      }}
    >
      {/* Backdrop blur strip */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: "linear-gradient(to bottom, rgba(0,0,0,0.6), transparent)",
          backdropFilter: "blur(2px)",
        }}
      />

      {/* Logo initial */}
      <div
        style={{
          position: "relative",
          width: 32,
          height: 32,
          border: "1px solid rgba(255,255,255,0.2)",
          borderRadius: "50%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontSize: 13,
          fontWeight: 700,
          letterSpacing: "0.15em",
          color: "white",
        }}
      >
        {initial}
      </div>

      {/* Right controls */}
      <div style={{ position: "relative", display: "flex", alignItems: "center", gap: 16 }}>
        {!isPublic && onPublish && (
          <button
            onClick={onPublish}
            style={{
              fontSize: 11,
              letterSpacing: "0.15em",
              color: "white",
              background: "linear-gradient(90deg,#7C5CFF,#5B3ECC)",
              border: "none",
              cursor: "pointer",
              textTransform: "uppercase",
              padding: "6px 16px",
              borderRadius: 20,
              fontWeight: 600,
            }}
          >
            Publish
          </button>
        )}
        {!isPublic && (
          <button
            onClick={onReset}
            style={{
              fontSize: 11,
              letterSpacing: "0.3em",
              color: "rgba(255,255,255,0.4)",
              background: "none",
              border: "none",
              cursor: "pointer",
              transition: "color 0.2s",
              textTransform: "uppercase",
            }}
            onMouseEnter={(e) => ((e.target as HTMLElement).style.color = "white")}
            onMouseLeave={(e) =>
              ((e.target as HTMLElement).style.color = "rgba(255,255,255,0.4)")
            }
          >
            Template
          </button>
        )}
      </div>
    </motion.nav>
  );
}

// ---------------------------------------------------------------------------
// Hero Section
// ---------------------------------------------------------------------------
function HeroSection({ data }: { data: ResumeData }) {
  const chars = data.name.split("");

  return (
    <section
      style={{
        minHeight: "100vh",
        backgroundColor: "#000",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        paddingLeft: "clamp(32px, 5vw, 80px)",
        paddingRight: "clamp(32px, 5vw, 80px)",
        position: "relative",
        overflow: "hidden",
      }}
    >
      {/* Subtle violet radial glow */}
      <div
        aria-hidden
        style={{
          position: "absolute",
          top: "30%",
          left: "-10%",
          width: "60vw",
          height: "60vw",
          borderRadius: "50%",
          background: `radial-gradient(circle, ${VIOLET}18 0%, transparent 70%)`,
          pointerEvents: "none",
        }}
      />

      {/* Reel badge top-left */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.8, delay: 0.1 }}
        style={{
          fontFamily: "var(--font-mono), monospace",
          position: "absolute",
          top: 96,
          left: "clamp(32px, 5vw, 80px)",
          fontSize: 10,
          letterSpacing: "0.4em",
          color: "rgba(54,224,200,0.6)",
          fontWeight: 600,
          textTransform: "uppercase",
        }}
      >
        Reel No. 001
      </motion.div>

      {/* Name: char-by-char blur-to-sharp */}
      <div
        style={{
          fontFamily: "var(--font-display), system-ui, sans-serif",
          fontSize: "clamp(52px, 12vw, 160px)",
          fontWeight: 900,
          lineHeight: 1,
          letterSpacing: "-0.04em",
          display: "flex",
          flexWrap: "wrap",
          gap: "0.02em",
          marginTop: 20,
        }}
      >
        {chars.map((char, i) => (
          <motion.span
            key={i}
            initial={{ opacity: 0, filter: "blur(12px)" }}
            animate={{ opacity: 1, filter: "blur(0px)" }}
            transition={{
              duration: 0.55,
              delay: 0.4 + i * 0.04,
              ease: [0.25, 0.46, 0.45, 0.94],
            }}
            style={{
              display: "inline-block",
              color: "white",
              whiteSpace: char === " " ? "pre" : "normal",
            }}
          >
            {char === " " ? " " : char}
          </motion.span>
        ))}
      </div>

      {/* Animated violet rule */}
      <motion.div
        initial={{ width: "0%" }}
        animate={{ width: "60%" }}
        transition={{ duration: 0.9, delay: 1.2, ease: [0.25, 0.46, 0.45, 0.94] }}
        style={{
          height: 1,
          backgroundColor: VIOLET,
          marginTop: 28,
          maxWidth: 700,
        }}
      />

      {/* Title */}
      <motion.p
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, delay: 1.5 }}
        style={{
          fontFamily: "var(--font-display), system-ui, sans-serif",
          fontSize: "clamp(20px, 2.5vw, 36px)",
          fontWeight: 300,
          background: "linear-gradient(90deg, #7C5CFF, #36E0C8)",
          WebkitBackgroundClip: "text",
          WebkitTextFillColor: "transparent",
          backgroundClip: "text",
          marginTop: 24,
          letterSpacing: "-0.01em",
        }}
      >
        {data.title}
      </motion.p>

      {/* Tagline */}
      {data.tagline && (
        <motion.p
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 1.7 }}
          style={{
            fontSize: 16,
            color: "rgba(255,255,255,0.65)",
            maxWidth: 560,
            marginTop: 12,
            lineHeight: 1.7,
          }}
        >
          {data.tagline}
        </motion.p>
      )}

      {/* Location badge */}
      {data.location && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 1.9 }}
          style={{
            marginTop: 28,
            display: "inline-flex",
            alignItems: "center",
            gap: 6,
            border: "1px solid rgba(255,255,255,0.2)",
            borderRadius: 999,
            padding: "5px 14px",
            width: "fit-content",
          }}
        >
          <MapPin size={11} color="rgba(255,255,255,0.5)" />
          <span
            style={{
              fontSize: 11,
              color: "rgba(255,255,255,0.5)",
              letterSpacing: "0.05em",
            }}
          >
            {data.location}
          </span>
        </motion.div>
      )}

      {/* CTA buttons */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, delay: 2.05 }}
        style={{ display: "flex", gap: 14, marginTop: 36, flexWrap: "wrap" }}
      >
        {data.email && (
          <a
            href={`mailto:${data.email}`}
            style={{
              border: "1px solid rgba(255,255,255,0.3)",
              borderRadius: 999,
              padding: "12px 28px",
              fontSize: 13,
              color: "white",
              textDecoration: "none",
              letterSpacing: "0.05em",
              transition: "background 0.25s, color 0.25s",
            }}
            onMouseEnter={(e) => {
              (e.currentTarget as HTMLElement).style.background = "white";
              (e.currentTarget as HTMLElement).style.color = "#000";
            }}
            onMouseLeave={(e) => {
              (e.currentTarget as HTMLElement).style.background = "transparent";
              (e.currentTarget as HTMLElement).style.color = "white";
            }}
          >
            Get in Touch
          </a>
        )}
        {data.website && (
          <a
            href={data.website}
            target="_blank"
            rel="noopener noreferrer"
            style={{
              border: "1px solid rgba(255,255,255,0.3)",
              borderRadius: 999,
              padding: "12px 28px",
              fontSize: 13,
              color: "white",
              textDecoration: "none",
              letterSpacing: "0.05em",
              transition: "background 0.25s, color 0.25s",
            }}
            onMouseEnter={(e) => {
              (e.currentTarget as HTMLElement).style.background = "white";
              (e.currentTarget as HTMLElement).style.color = "#000";
            }}
            onMouseLeave={(e) => {
              (e.currentTarget as HTMLElement).style.background = "transparent";
              (e.currentTarget as HTMLElement).style.color = "white";
            }}
          >
            View Website
          </a>
        )}
      </motion.div>

      {/* Bouncing arrow bottom-right */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 2.4 }}
        style={{
          position: "absolute",
          bottom: 40,
          right: "clamp(32px, 5vw, 80px)",
        }}
      >
        <motion.div
          animate={{ y: [0, 10, 0] }}
          transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
          style={{ color: "rgba(255,255,255,0.3)" }}
        >
          <ArrowDown size={24} />
        </motion.div>
      </motion.div>
    </section>
  );
}

// ---------------------------------------------------------------------------
// Section Wrapper
// ---------------------------------------------------------------------------
interface SectionWrapperProps {
  sceneLabel: string;
  title: string;
  children: React.ReactNode;
  id?: string;
}

function SectionWrapper({ sceneLabel, title, children, id }: SectionWrapperProps) {
  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref, { once: true, margin: "-80px 0px" });

  return (
    <section
      ref={ref}
      id={id}
      style={{
        padding: "clamp(64px, 7vw, 112px) clamp(32px, 5vw, 80px)",
        borderTop: "1px solid rgba(255,255,255,0.1)",
      }}
    >
      <motion.div
        initial={{ opacity: 0, y: 32 }}
        animate={inView ? { opacity: 1, y: 0 } : {}}
        transition={{ duration: 0.75, ease: [0.25, 0.46, 0.45, 0.94] }}
      >
        {/* Scene label */}
        <p
          style={{
            fontFamily: "var(--font-mono), monospace",
            fontSize: 10,
            letterSpacing: "0.4em",
            color: "#36E0C8",
            marginBottom: 6,
            textTransform: "uppercase",
            fontWeight: 600,
          }}
        >
          {sceneLabel}
        </p>

        {/* Section title with violet left border */}
        <div
          style={{
            borderLeft: `2px solid ${VIOLET}`,
            paddingLeft: 16,
            marginBottom: "clamp(48px, 5vw, 64px)",
          }}
        >
          <h2
            style={{
              fontFamily: "var(--font-display), system-ui, sans-serif",
              fontSize: "clamp(28px, 4vw, 52px)",
              fontWeight: 700,
              color: "white",
              letterSpacing: "-0.02em",
              lineHeight: 1.1,
            }}
          >
            {title}
          </h2>
        </div>

        {children}
      </motion.div>
    </section>
  );
}

// ---------------------------------------------------------------------------
// About Section
// ---------------------------------------------------------------------------
function AboutSection({ data }: { data: ResumeData }) {
  return (
    <SectionWrapper sceneLabel="Scene I" title="About" id="about">
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
          gap: 48,
          alignItems: "start",
        }}
      >
        {/* About paragraph */}
        <p
          style={{
            fontSize: "clamp(16px, 1.4vw, 19px)",
            color: "rgba(255,255,255,0.82)",
            lineHeight: 1.8,
            maxWidth: 580,
          }}
        >
          {data.about}
        </p>

        {/* Education box */}
        {data.education.length > 0 && (
          <div
            style={{
              border: "1px solid rgba(255,255,255,0.1)",
              borderRadius: 16,
              padding: "28px 32px",
              background: "rgba(255,255,255,0.02)",
            }}
          >
            <p
              style={{
                fontSize: 10,
                letterSpacing: "0.35em",
                color: AQUA,
                marginBottom: 20,
                textTransform: "uppercase",
                fontWeight: 600,
              }}
            >
              Education
            </p>
            <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
              {data.education.map((edu, i) => (
                <div key={i}>
                  <p
                    style={{
                      fontSize: 15,
                      fontWeight: 600,
                      color: "white",
                      marginBottom: 4,
                    }}
                  >
                    {edu.degree}
                  </p>
                  <p style={{ fontSize: 13, color: "rgba(255,255,255,0.5)" }}>
                    {edu.institution}
                    {edu.year ? ` · ${edu.year}` : ""}
                  </p>
                </div>
              ))}
            </div>

            {/* Other skills */}
            {data.otherSkills.length > 0 && (
              <div style={{ marginTop: 28, paddingTop: 24, borderTop: "1px solid rgba(255,255,255,0.08)" }}>
                <p
                  style={{
                    fontSize: 10,
                    letterSpacing: "0.35em",
                    color: AQUA,
                    marginBottom: 14,
                    textTransform: "uppercase",
                    fontWeight: 600,
                  }}
                >
                  Also
                </p>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                  {data.otherSkills.map((s, i) => (
                    <span
                      key={i}
                      style={{
                        fontSize: 11,
                        color: "rgba(255,255,255,0.45)",
                        border: "1px solid rgba(255,255,255,0.12)",
                        borderRadius: 6,
                        padding: "3px 10px",
                        fontFamily: "monospace",
                      }}
                    >
                      {s}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </SectionWrapper>
  );
}

// ---------------------------------------------------------------------------
// Experience Section
// ---------------------------------------------------------------------------
function ExperienceSection({ data }: { data: ResumeData }) {
  return (
    <SectionWrapper sceneLabel="Scene II" title="Experience" id="experience">
      <div style={{ display: "flex", flexDirection: "column", gap: 0 }}>
        {data.experience.map((exp, i) => {
          const year = exp.start.split(/[-\/]/).pop() ?? exp.start;
          const isLast = i === data.experience.length - 1;

          return (
            <ExperienceItem
              key={i}
              exp={exp}
              year={year}
              isLast={isLast}
              delay={i * 0.1}
            />
          );
        })}
      </div>
    </SectionWrapper>
  );
}

function ExperienceItem({
  exp,
  year,
  isLast,
  delay,
}: {
  exp: ResumeData["experience"][number];
  year: string;
  isLast: boolean;
  delay: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-60px 0px" });

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, x: -20 }}
      animate={inView ? { opacity: 1, x: 0 } : {}}
      transition={{ duration: 0.6, delay, ease: [0.25, 0.46, 0.45, 0.94] }}
      style={{
        display: "grid",
        gridTemplateColumns: "clamp(80px, 10vw, 140px) 1fr",
        gap: "clamp(24px, 3vw, 48px)",
        padding: "40px 0",
        borderBottom: isLast ? "none" : "1px solid rgba(255,255,255,0.08)",
        alignItems: "start",
      }}
    >
      {/* Large ghost year */}
      <div
        style={{
          fontSize: "clamp(40px, 6vw, 72px)",
          fontWeight: 900,
          color: "rgba(255,255,255,0.06)",
          lineHeight: 1,
          fontVariantNumeric: "tabular-nums",
          letterSpacing: "-0.04em",
          userSelect: "none",
          paddingTop: 4,
        }}
      >
        {year}
      </div>

      {/* Content */}
      <div>
        <div style={{ display: "flex", alignItems: "baseline", gap: 12, flexWrap: "wrap" }}>
          <h3
            style={{
              fontFamily: "var(--font-display), system-ui, sans-serif",
              fontSize: "clamp(17px, 1.6vw, 21px)",
              fontWeight: 700,
              color: "white",
              letterSpacing: "-0.01em",
            }}
          >
            {exp.role}
          </h3>
          <span
            style={{
              fontSize: 13,
              color: AQUA,
              fontWeight: 500,
            }}
          >
            {exp.company}
          </span>
        </div>

        <p
          style={{
            fontFamily: "var(--font-mono), monospace",
            fontSize: 12,
            color: "rgba(255,255,255,0.5)",
            marginTop: 4,
            marginBottom: 16,
            letterSpacing: "0.03em",
          }}
        >
          {exp.start} – {exp.end}
          {exp.location ? ` · ${exp.location}` : ""}
        </p>

        {exp.summary && (
          <p
            style={{
              fontSize: 14,
              color: "rgba(255,255,255,0.72)",
              lineHeight: 1.7,
              marginBottom: 14,
            }}
          >
            {exp.summary}
          </p>
        )}

        <ul style={{ display: "flex", flexDirection: "column", gap: 8, margin: 0, padding: 0, listStyle: "none" }}>
          {exp.highlights.map((h, j) => (
            <li
              key={j}
              style={{
                display: "flex",
                gap: 10,
                fontSize: 14,
                color: "rgba(255,255,255,0.78)",
                lineHeight: 1.6,
                alignItems: "flex-start",
              }}
            >
              <span style={{ color: VIOLET, flexShrink: 0, marginTop: 2, fontSize: 12, fontWeight: 700 }}>—</span>
              <span>{h}</span>
            </li>
          ))}
        </ul>
      </div>
    </motion.div>
  );
}

// ---------------------------------------------------------------------------
// Skills Section
// ---------------------------------------------------------------------------
function SkillsSection({ data }: { data: ResumeData }) {
  return (
    <SectionWrapper sceneLabel="Scene III" title="Skills" id="skills">
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))",
          gap: 40,
        }}
      >
        {data.skills.map((group, i) => (
          <SkillGroup key={i} group={group} delay={i * 0.08} />
        ))}
      </div>
    </SectionWrapper>
  );
}

function SkillGroup({ group, delay }: { group: ResumeData["skills"][number]; delay: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-60px 0px" });

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 20 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.55, delay, ease: [0.25, 0.46, 0.45, 0.94] }}
    >
      <p
        style={{
          fontFamily: "var(--font-mono), monospace",
          fontSize: 10,
          letterSpacing: "0.35em",
          color: VIOLET,
          marginBottom: 14,
          textTransform: "uppercase",
          fontWeight: 700,
        }}
      >
        {group.category}
      </p>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
        {group.items.map((item, j) => (
          <SkillTag key={j} item={item} />
        ))}
      </div>
    </motion.div>
  );
}

function SkillTag({ item }: { item: string }) {
  const [hovered, setHovered] = useState(false);

  return (
    <span
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        fontFamily: "monospace",
        fontSize: 13,
        border: hovered
          ? `1px solid ${VIOLET}99`
          : "1px solid rgba(255,255,255,0.15)",
        borderRadius: 6,
        padding: "5px 10px",
        color: hovered ? "rgba(255,255,255,0.9)" : "rgba(255,255,255,0.6)",
        transition: "border-color 0.2s, color 0.2s",
        cursor: "default",
        userSelect: "none",
      }}
    >
      {item}
    </span>
  );
}

// ---------------------------------------------------------------------------
// Projects Section
// ---------------------------------------------------------------------------
function ProjectsSection({ data }: { data: ResumeData }) {
  return (
    <SectionWrapper sceneLabel="Scene IV" title="Projects" id="projects">
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))",
          gap: 24,
        }}
      >
        {data.projects.map((project, i) => (
          <ProjectCard key={i} project={project} delay={i * 0.1} />
        ))}
      </div>
    </SectionWrapper>
  );
}

function ProjectCard({
  project,
  delay,
}: {
  project: ResumeData["projects"][number];
  delay: number;
}) {
  const [hovered, setHovered] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-60px 0px" });

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 24 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.6, delay, ease: [0.25, 0.46, 0.45, 0.94] }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        background: hovered ? "rgba(255,255,255,0.07)" : "rgba(255,255,255,0.04)",
        border: hovered
          ? `1px solid ${VIOLET}55`
          : "1px solid rgba(255,255,255,0.1)",
        borderRadius: 20,
        padding: 32,
        transition: "background 0.3s, border-color 0.3s",
        cursor: project.url ? "pointer" : "default",
        display: "flex",
        flexDirection: "column",
        height: "100%",
        minHeight: 240,
      }}
    >
      {/* Header */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 10 }}>
        <h3
          style={{
            fontSize: "clamp(18px, 1.5vw, 22px)",
            fontWeight: 700,
            color: "white",
            letterSpacing: "-0.02em",
            lineHeight: 1.2,
            flex: 1,
          }}
        >
          {project.name}
        </h3>

        {/* Arrow icon on hover */}
        {project.url && (
          <motion.a
            href={project.url}
            target="_blank"
            rel="noopener noreferrer"
            initial={{ opacity: 0, x: -6 }}
            animate={hovered ? { opacity: 1, x: 0 } : { opacity: 0, x: -6 }}
            transition={{ duration: 0.2 }}
            onClick={(e) => e.stopPropagation()}
            style={{
              color: VIOLET,
              marginLeft: 12,
              flexShrink: 0,
              display: "flex",
              alignItems: "center",
            }}
          >
            <ExternalLink size={17} />
          </motion.a>
        )}
      </div>

      {/* Tagline */}
      {project.tagline && (
        <p
          style={{
            fontSize: 13,
            color: "rgba(255,255,255,0.5)",
            marginBottom: 12,
            fontStyle: "italic",
          }}
        >
          {project.tagline}
        </p>
      )}

      {/* Description */}
      <p
        style={{
          fontSize: 14,
          color: "rgba(255,255,255,0.68)",
          lineHeight: 1.7,
          flex: 1,
          marginBottom: 20,
        }}
      >
        {project.description}
      </p>

      {/* Tech tags */}
      <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
        {project.tech.map((t, i) => (
          <span
            key={i}
            style={{
              fontFamily: "var(--font-mono), monospace",
              fontSize: 10,
              background: "rgba(124,92,255,0.12)",
              border: "1px solid rgba(124,92,255,0.2)",
              borderRadius: 4,
              padding: "3px 8px",
              color: "rgba(255,255,255,0.7)",
              letterSpacing: "0.03em",
            }}
          >
            {t}
          </span>
        ))}
      </div>
    </motion.div>
  );
}

// ---------------------------------------------------------------------------
// Achievements Section
// ---------------------------------------------------------------------------
function AchievementsSection({ data }: { data: ResumeData }) {
  if (!data.achievements || data.achievements.length === 0) return null;

  return (
    <SectionWrapper sceneLabel="Scene V" title="Achievements" id="achievements">
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))",
          gap: 24,
        }}
      >
        {data.achievements.map((ach, i) => (
          <AchievementCard key={i} ach={ach} delay={i * 0.08} />
        ))}
      </div>
    </SectionWrapper>
  );
}

function AchievementCard({
  ach,
  delay,
}: {
  ach: ResumeData["achievements"][number];
  delay: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-60px 0px" });

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, scale: 0.95 }}
      animate={inView ? { opacity: 1, scale: 1 } : {}}
      transition={{ duration: 0.55, delay, ease: [0.25, 0.46, 0.45, 0.94] }}
      style={{
        border: "1px solid rgba(255,255,255,0.1)",
        borderRadius: 16,
        padding: "28px 28px 24px",
        background: "rgba(255,255,255,0.025)",
        position: "relative",
        overflow: "hidden",
      }}
    >
      {/* Subtle top accent line */}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          height: 2,
          background: `linear-gradient(90deg, ${VIOLET}80, transparent)`,
        }}
      />

      {/* Metric */}
      {ach.metric !== undefined && (
        <p
          style={{
            fontSize: "clamp(36px, 4vw, 52px)",
            fontWeight: 900,
            color: VIOLET,
            letterSpacing: "-0.04em",
            lineHeight: 1,
            marginBottom: 8,
          }}
        >
          {ach.metric}
          {ach.metricSuffix && (
            <span style={{ fontSize: "0.55em", color: AQUA }}>{ach.metricSuffix}</span>
          )}
        </p>
      )}

      <h4
        style={{
          fontSize: 15,
          fontWeight: 700,
          color: "white",
          marginBottom: ach.detail ? 8 : 0,
          lineHeight: 1.3,
        }}
      >
        {ach.title}
      </h4>

      {ach.detail && (
        <p
          style={{
            fontSize: 13,
            color: "rgba(255,255,255,0.45)",
            lineHeight: 1.6,
          }}
        >
          {ach.detail}
        </p>
      )}
    </motion.div>
  );
}

// ---------------------------------------------------------------------------
// Contact / Wrap Section
// ---------------------------------------------------------------------------
function ContactSection({ data, onReset }: { data: ResumeData; onReset: () => void }) {
  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref, { once: true, margin: "-80px 0px" });

  return (
    <section
      ref={ref}
      id="contact"
      style={{
        padding: "clamp(64px, 7vw, 112px) clamp(32px, 5vw, 80px)",
        borderTop: "1px solid rgba(255,255,255,0.1)",
      }}
    >
      <motion.div
        initial={{ opacity: 0, y: 40 }}
        animate={inView ? { opacity: 1, y: 0 } : {}}
        transition={{ duration: 0.9, ease: [0.25, 0.46, 0.45, 0.94] }}
        style={{
          background: "rgba(255,255,255,0.03)",
          border: "1px solid rgba(255,255,255,0.08)",
          borderRadius: 28,
          padding: "clamp(48px, 7vw, 80px)",
          textAlign: "center",
          position: "relative",
          overflow: "hidden",
        }}
      >
        {/* Background glow */}
        <div
          aria-hidden
          style={{
            position: "absolute",
            bottom: "-30%",
            left: "50%",
            transform: "translateX(-50%)",
            width: "80%",
            height: "60%",
            borderRadius: "50%",
            background: `radial-gradient(circle, ${VIOLET}12 0%, transparent 70%)`,
            pointerEvents: "none",
          }}
        />

        <p
          style={{
            fontFamily: "var(--font-mono), monospace",
            fontSize: 10,
            letterSpacing: "0.4em",
            color: "#36E0C8",
            marginBottom: 20,
            textTransform: "uppercase",
            fontWeight: 600,
          }}
        >
          Final Scene
        </p>

        <h2
          style={{
            fontFamily: "var(--font-display), system-ui, sans-serif",
            fontSize: "clamp(40px, 8vw, 90px)",
            fontWeight: 900,
            background: "linear-gradient(135deg, #fff 40%, #7C5CFF)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            backgroundClip: "text",
            letterSpacing: "-0.04em",
            lineHeight: 1,
            marginBottom: 28,
          }}
        >
          That&rsquo;s a Wrap.
        </h2>

        {/* Thin violet rule */}
        <div
          style={{
            width: 64,
            height: 1,
            background: VIOLET,
            margin: "0 auto 32px",
          }}
        />

        {/* Email */}
        {data.email && (
          <a
            href={`mailto:${data.email}`}
            style={{
              display: "block",
              fontSize: "clamp(20px, 3.5vw, 40px)",
              fontWeight: 300,
              color: "rgba(255,255,255,0.8)",
              textDecoration: "none",
              marginBottom: 40,
              transition: "color 0.25s",
              letterSpacing: "-0.01em",
            }}
            onMouseEnter={(e) => ((e.target as HTMLElement).style.color = VIOLET)}
            onMouseLeave={(e) =>
              ((e.target as HTMLElement).style.color = "rgba(255,255,255,0.8)")
            }
          >
            {data.email}
          </a>
        )}

        {/* Social links */}
        {data.socials.length > 0 && (
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              justifyContent: "center",
              gap: 12,
              marginBottom: 48,
            }}
          >
            {data.socials.map((social, i) => (
              <a
                key={i}
                href={social.url}
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  border: "1px solid rgba(255,255,255,0.2)",
                  borderRadius: 999,
                  padding: "9px 22px",
                  fontSize: 12,
                  color: "rgba(255,255,255,0.6)",
                  textDecoration: "none",
                  letterSpacing: "0.05em",
                  transition: "border-color 0.2s, color 0.2s",
                }}
                onMouseEnter={(e) => {
                  (e.currentTarget as HTMLElement).style.borderColor = `${VIOLET}90`;
                  (e.currentTarget as HTMLElement).style.color = "white";
                }}
                onMouseLeave={(e) => {
                  (e.currentTarget as HTMLElement).style.borderColor =
                    "rgba(255,255,255,0.2)";
                  (e.currentTarget as HTMLElement).style.color =
                    "rgba(255,255,255,0.6)";
                }}
              >
                {social.label}
              </a>
            ))}
          </div>
        )}

        {/* New resume button */}
        <button
          onClick={onReset}
          style={{
            background: "none",
            border: "1px solid rgba(255,255,255,0.2)",
            borderRadius: 999,
            padding: "14px 36px",
            fontSize: 13,
            color: "rgba(255,255,255,0.5)",
            cursor: "pointer",
            letterSpacing: "0.08em",
            textTransform: "uppercase",
            transition: "border-color 0.2s, color 0.2s, background 0.2s",
          }}
          onMouseEnter={(e) => {
            const el = e.currentTarget as HTMLElement;
            el.style.background = "white";
            el.style.color = "#000";
            el.style.borderColor = "white";
          }}
          onMouseLeave={(e) => {
            const el = e.currentTarget as HTMLElement;
            el.style.background = "none";
            el.style.color = "rgba(255,255,255,0.5)";
            el.style.borderColor = "rgba(255,255,255,0.2)";
          }}
        >
          New Resume
        </button>
      </motion.div>

      {/* Footer */}
      <p
        style={{
          textAlign: "center",
          fontSize: 11,
          color: "rgba(255,255,255,0.2)",
          letterSpacing: "0.2em",
          textTransform: "uppercase",
          marginTop: 48,
        }}
      >
        {data.name} &mdash; Portfolio
      </p>
    </section>
  );
}

// ---------------------------------------------------------------------------
// Root Component
// ---------------------------------------------------------------------------
export default function CinematicTemplate({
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
  return (
    <div
      style={{
        backgroundColor: "#000",
        color: "white",
        minHeight: "100vh",
        fontFamily: 'var(--font-body), system-ui, sans-serif',
        overflowX: "hidden",
      }}
    >
      <FilmGrain />
      <Navigation name={data.name} onReset={onReset} onPublish={onPublish} isPublic={isPublic} />
      <HeroSection data={data} />
      <AboutSection data={data} />
      <ExperienceSection data={data} />
      <SkillsSection data={data} />
      <ProjectsSection data={data} />
      <AchievementsSection data={data} />
      <ContactSection data={data} onReset={onReset} />
    </div>
  );
}
