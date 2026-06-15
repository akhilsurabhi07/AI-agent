"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import type { ResumeData, TemplateId } from "@/lib/types";
import AuroraBackground from "./AuroraBackground";
import Nav from "./Nav";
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
import PublishModal from "./PublishModal";

interface Props {
  data: ResumeData;
  onReset: () => void;
  templateId: TemplateId;
  isPublic?: boolean;
}

export default function Portfolio({ data, onReset, templateId, isPublic }: Props) {
  const [showPublish, setShowPublish] = useState(false);

  if (templateId === "cinematic") {
    return (
      <>
        <CinematicTemplate data={data} onReset={onReset} isPublic={isPublic} onPublish={() => setShowPublish(true)} />
        {showPublish && <PublishModal data={data} templateId={templateId} onClose={() => setShowPublish(false)} />}
      </>
    );
  }
  if (templateId === "minimal") {
    return (
      <>
        <MinimalTemplate data={data} onReset={onReset} isPublic={isPublic} onPublish={() => setShowPublish(true)} />
        {showPublish && <PublishModal data={data} templateId={templateId} onClose={() => setShowPublish(false)} />}
      </>
    );
  }
  if (templateId === "creative") {
    return (
      <>
        <CreativeTemplate data={data} onReset={onReset} isPublic={isPublic} onPublish={() => setShowPublish(true)} />
        {showPublish && <PublishModal data={data} templateId={templateId} onClose={() => setShowPublish(false)} />}
      </>
    );
  }

  // Aurora (default)
  return (
    <>
      <motion.div
        id="top"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5 }}
      >
        <AuroraBackground />
        <Nav name={data.name} onReset={onReset} onPublish={() => setShowPublish(true)} isPublic={isPublic} />
        <main className="relative">
          <Hero data={data} />
          <About data={data} />
          <Experience data={data} />
          <Skills data={data} />
          <Projects data={data} />
          <Achievements data={data} />
          <Contact data={data} />
        </main>
      </motion.div>
      {showPublish && <PublishModal data={data} templateId={templateId} onClose={() => setShowPublish(false)} />}
    </>
  );
}
