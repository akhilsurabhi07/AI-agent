"use client";

import type { ResumeData, TemplateId } from "@/lib/types";
import AuroraBackground from "./AuroraBackground";
import Hero from "./sections/Hero";
import About from "./sections/About";
import Experience from "./sections/Experience";
import Skills from "./sections/Skills";
import Projects from "./sections/Projects";
import Achievements from "./sections/Achievements";
import Contact from "./sections/Contact";
import CinematicTemplate from "./templates/CinematicTemplate";
import MinimalTemplate from "./templates/MinimalTemplate";
import CreativeTemplate from "./templates/CreativeTemplate";

interface Props {
  data: ResumeData;
  templateId: TemplateId;
}

// Renders a published portfolio — no nav controls, no reset button, no publish modal.
export default function PublicPortfolio({ data, templateId }: Props) {
  if (templateId === "cinematic") return <CinematicTemplate data={data} onReset={() => {}} isPublic />;
  if (templateId === "minimal")   return <MinimalTemplate   data={data} onReset={() => {}} isPublic />;
  if (templateId === "creative")  return <CreativeTemplate  data={data} onReset={() => {}} isPublic />;

  return (
    <div id="top">
      <AuroraBackground />
      <main className="relative">
        <Hero data={data} />
        <About data={data} />
        <Experience data={data} />
        <Skills data={data} />
        <Projects data={data} />
        <Achievements data={data} />
        <Contact data={data} />
      </main>
    </div>
  );
}
