"use client";

import { useEffect, useState } from "react";
import { AnimatePresence } from "framer-motion";
import type { AppView, ResumeData, TemplateId } from "@/lib/types";
import { sampleData } from "@/lib/sampleData";
import { extractPdfText } from "@/lib/pdf";
import { parseResumeText } from "@/lib/parse";
import UploadScreen from "@/components/UploadScreen";
import Loader from "@/components/Loader";
import Portfolio from "@/components/Portfolio";
import TemplateSelector from "@/components/TemplateSelector";

const STORAGE_KEY = "aurora-portfolio-data";
const TEMPLATE_KEY = "aurora-portfolio-template";

export default function Page() {
  const [view, setView] = useState<AppView>("upload");
  const [data, setData] = useState<ResumeData | null>(null);
  const [template, setTemplate] = useState<TemplateId>("aurora");
  const [error, setError] = useState<string>("");

  // Restore the last generated portfolio on load.
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      const savedTemplate = localStorage.getItem(TEMPLATE_KEY) as TemplateId | null;
      if (saved) {
        setData(JSON.parse(saved));
        setTemplate(savedTemplate ?? "aurora");
        setView("portfolio");
      }
    } catch {
      /* ignore */
    }
  }, []);

  async function handleFile(file: File) {
    setError("");
    setView("loading");
    try {
      const text = await extractPdfText(file);
      const parsed = await parseResumeText(text);
      setData(parsed);
      try { localStorage.setItem(STORAGE_KEY, JSON.stringify(parsed)); } catch { /* ignore */ }
      setView("template");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong.");
      setView("upload");
    }
  }

  function handleDemo() {
    setData(sampleData);
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(sampleData)); } catch { /* ignore */ }
    setView("template");
  }

  function handleSelectTemplate(id: TemplateId) {
    setTemplate(id);
    try { localStorage.setItem(TEMPLATE_KEY, id); } catch { /* ignore */ }
    setView("portfolio");
  }

  function reset() {
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem(TEMPLATE_KEY);
    setData(null);
    setTemplate("aurora");
    setView("upload");
  }

  return (
    <div className="bg-ink text-fg min-h-screen font-body antialiased selection:bg-violet/35">
      <AnimatePresence mode="wait">
        {view === "loading" && <Loader key="loader" />}

        {view === "template" && data && (
          <TemplateSelector key="template" data={data} onSelect={handleSelectTemplate} />
        )}

        {view === "portfolio" && data && (
          <Portfolio key="portfolio" data={data} onReset={reset} templateId={template} />
        )}

        {(view === "upload" || view === "error") && (
          <UploadScreen key="upload" onFile={handleFile} onDemo={handleDemo} error={error} />
        )}
      </AnimatePresence>
    </div>
  );
}
