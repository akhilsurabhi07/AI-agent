"use client";

import { useRef } from "react";
import {
  motion,
  useMotionValue,
  useSpring,
  useTransform,
  useReducedMotion,
} from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import Section from "../ui/Section";
import Reveal from "../ui/Reveal";
import { sceneFor } from "@/lib/colors";
import type { ProjectItem, ResumeData } from "@/lib/types";

function ProjectCard({ project, index }: { project: ProjectItem; index: number }) {
  const reduce = useReducedMotion();
  const scene = sceneFor(project.theme, index);
  const ref = useRef<HTMLDivElement>(null);

  const x = useMotionValue(0.5);
  const y = useMotionValue(0.5);
  const rx = useSpring(useTransform(y, [0, 1], [6, -6]), { stiffness: 150, damping: 18 });
  const ry = useSpring(useTransform(x, [0, 1], [-6, 6]), { stiffness: 150, damping: 18 });

  function onMove(e: React.PointerEvent) {
    if (reduce || !ref.current) return;
    const r = ref.current.getBoundingClientRect();
    x.set((e.clientX - r.left) / r.width);
    y.set((e.clientY - r.top) / r.height);
  }
  function onLeave() {
    x.set(0.5);
    y.set(0.5);
  }

  const Wrapper = project.url ? "a" : "div";

  return (
    <Reveal delay={index * 0.06}>
      <motion.div
        ref={ref}
        onPointerMove={onMove}
        onPointerLeave={onLeave}
        style={reduce ? undefined : { rotateX: rx, rotateY: ry, transformPerspective: 1000 }}
        className="group relative h-full"
      >
        <Wrapper
          {...(project.url ? { href: project.url, target: "_blank", rel: "noopener noreferrer" } : {})}
          className="relative block h-full overflow-hidden rounded-2xl border border-line p-6"
        >
          {/* themed scene background */}
          <div
            className="absolute inset-0 -z-10 opacity-70 transition-opacity duration-500 group-hover:opacity-100"
            style={{
              background: `radial-gradient(120% 120% at 0% 0%, ${scene.from}33 0%, transparent 45%), radial-gradient(120% 120% at 100% 0%, ${scene.via}33 0%, transparent 50%), linear-gradient(160deg, ${scene.to} 30%, #0B0E1A 100%)`,
            }}
          />
          <div
            className="absolute -right-10 -top-10 h-40 w-40 rounded-full opacity-40 blur-3xl transition-opacity duration-500 group-hover:opacity-70"
            style={{ background: scene.glow }}
          />

          <div className="flex items-start justify-between gap-4">
            <div>
              <h3 className="card-title">{project.name}</h3>
              {project.tagline && (
                <p className="mt-2 small-text font-medium" style={{ color: scene.glow }}>
                  {project.tagline}
                </p>
              )}
            </div>
            {project.url && (
              <span className="rounded-full border border-line/80 bg-ink/40 p-2 text-fg/70 transition-all group-hover:rotate-45 group-hover:text-fg">
                <ArrowUpRight size={16} />
              </span>
            )}
          </div>

          <p className="mt-4 body-text text-fg/75">{project.description}</p>

          {project.tech?.length > 0 && (
            <div className="mt-6 flex flex-wrap gap-2">
              {project.tech.map((t, i) => (
                <span
                  key={i}
                  className="rounded-md bg-ink/40 px-3 py-1.5 font-mono small-text text-fg/80"
                >
                  {t}
                </span>
              ))}
            </div>
          )}
        </Wrapper>
      </motion.div>
    </Reveal>
  );
}

export default function Projects({ data }: { data: ResumeData }) {
  if (data.projects.length === 0) return null;

  return (
    <Section id="projects" eyebrow="Selected Work" title="Things I've built">
      <div className="grid gap-6 md:grid-cols-2">
        {data.projects.map((p, i) => (
          <ProjectCard key={i} project={p} index={i} />
        ))}
      </div>
    </Section>
  );
}
