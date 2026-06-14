'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useDropzone } from 'react-dropzone';
import { useEditorStore } from '@/store/editor-store';
import { useAuth, useAuthHeader } from '@/lib/auth-context';
import { resumeToText } from '@/lib/resume-to-text';
import SectionEditor from '@/components/editor/SectionEditor';
import PortfolioCanvas from '@/components/renderer/PortfolioCanvas';
import ThemeSwitcher from '@/components/renderer/ThemeSwitcher';
import GifPreviewModal from '@/components/renderer/GifPreviewModal';
import PublishPanel from '@/components/publish/PublishPanel';
import TemplateCard from '@/components/onboarding/TemplateCard';
import Navbar from '@/components/landing/Navbar';
import { Sparkles, UploadCloud, ChevronRight, Eye, Send, FileText } from 'lucide-react';

const STEPS = [
  { label: 'Upload', desc: 'Import your resume' },
  { label: 'Analyze', desc: 'Structuring details' },
  { label: 'Template', desc: 'Select layout style' },
  { label: 'Customize', desc: 'Refine and publish' },
];

const LOADING_TEXTS = [
  'Reading your resume...',
  'Extracting experience details...',
  'Crafting your storytelling about text...',
  'Choosing premium entrance animations...',
  'Assembling your sections...',
  'Almost ready...',
];

const TONES = [
  { key: 'professional', label: '👔 Professional', desc: 'Corporate, structured, clean phrasing' },
  { key: 'creative', label: '🎨 Creative', desc: 'Bold, innovative, conversational style' },
  { key: 'casual', label: '☕ Casual', desc: 'Friendly, personal, approachable narrative' },
];

export default function CreateWizardPage() {
  const { user } = useAuth();
  const authHeader = useAuthHeader();
  const { portfolio, setPortfolio, previewMode, setPreviewMode } = useEditorStore();

  const [step, setStep] = useState(1);
  const [resumeText, setResumeText] = useState('');
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [tone, setTone] = useState('professional');
  const [selectedTemplate, setSelectedTemplate] = useState('minimal');
  const [error, setError] = useState('');

  // Modals & Panels
  const [showGifModal, setShowGifModal] = useState(false);
  const [showPublishPanel, setShowPublishPanel] = useState(false);

  // Loading text cycler
  const [loadingTextIdx, setLoadingTextIdx] = useState(0);

  useEffect(() => {
    if (step !== 2) return;
    const interval = setInterval(() => {
      setLoadingTextIdx((prev) => (prev + 1) % LOADING_TEXTS.length);
    }, 1500);
    return () => clearInterval(interval);
  }, [step]);

  // Lock body scroll when editor is active (step === 4)
  useEffect(() => {
    if (step === 4) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [step]);

  // Auto-load if resumeId is in query params
  useEffect(() => {
    if (typeof window === 'undefined' || !authHeader) return;
    const params = new URLSearchParams(window.location.search);
    const resumeId = params.get('resumeId');
    if (!resumeId) return;

    let active = true;

    async function autoLoadAndGenerate() {
      setStep(2); // Loading step
      try {
        const res = await fetch(`/api/resume/${resumeId}`, {
          headers: { Authorization: authHeader },
        });
        const data = await res.json();
        if (!active) return;

        if (res.ok && data.resume) {
          const text = resumeToText(data.resume.data, data.resume.title);
          setResumeText(text);

          const genRes = await fetch('/api/parse-resume', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              resumeText: text,
              tone: 'professional',
              template: 'minimal',
            }),
          });
          const genData = await genRes.json();
          if (!active) return;

          if (genRes.ok && genData.portfolio) {
            const enrichedPortfolio = {
              ...genData.portfolio,
              userId: user?.id || 'guest',
            };
            setPortfolio(enrichedPortfolio);
            setStep(3); // Pick template step
          } else {
            setError(genData.error || 'Failed to auto-generate portfolio');
            setStep(1);
          }
        } else {
          setError(data.error || 'Failed to load referenced resume');
          setStep(1);
        }
      } catch (err) {
        if (active) {
          setError('Auto-generation failed.');
          setStep(1);
        }
      }
    }

    autoLoadAndGenerate();

    return () => {
      active = false;
    };
  }, [authHeader, user]);

  // Dropzone file uploader
  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    accept: { 'application/pdf': ['.pdf'], 'text/plain': ['.txt'] },
    maxFiles: 1,
    onDrop: async (acceptedFiles) => {
      const file = acceptedFiles[0];
      if (!file) return;

      setUploadedFile(file);
      if (file.name.endsWith('.txt')) {
        const reader = new FileReader();
        reader.onload = (e) => {
          setResumeText(e.target?.result as string || '');
        };
        reader.readAsText(file);
      } else {
        setResumeText(`[File uploaded: ${file.name}]`);
      }
    },
  });

  const handleGenerate = async () => {
    const isFileUpload = uploadedFile && resumeText === `[File uploaded: ${uploadedFile.name}]`;

    if (!isFileUpload && (!resumeText.trim() || resumeText.length < 100)) {
      setError('Resume text must be at least 100 characters long');
      return;
    }

    setError('');
    setStep(2); // Loading step

    try {
      let res;
      if (isFileUpload) {
        const fd = new FormData();
        fd.append('file', uploadedFile);
        fd.append('tone', tone);
        fd.append('template', selectedTemplate);
        
        res = await fetch('/api/parse-resume', {
          method: 'POST',
          body: fd,
        });
      } else {
        res = await fetch('/api/parse-resume', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            resumeText,
            tone,
            template: selectedTemplate,
          }),
        });
      }

      const data = await res.json();

      if (res.ok && data.portfolio) {
        const enrichedPortfolio = {
          ...data.portfolio,
          userId: user?.id || 'guest',
        };
        
        setPortfolio(enrichedPortfolio);
        localStorage.setItem('last_uploaded_resume_text', isFileUpload ? '[Binary PDF file contents]' : resumeText);
        setStep(3); // Pick template step
      } else {
        setError(data.error || 'Failed to parse resume');
        setStep(1);
      }
    } catch (err) {
      setError('Connection to parsing API failed.');
      setStep(1);
    }
  };

  return (
    <div style={{ 
      background: '#f8fafc', 
      height: step === 4 ? '100vh' : 'auto', 
      minHeight: step === 4 ? '0px' : '100vh', 
      display: 'flex', 
      flexDirection: 'column', 
      overflow: step === 4 ? 'hidden' : 'auto',
      paddingTop: step === 4 ? '68px' : '0px'
    }}>
      <Navbar />

      {/* Top Wizard Steps Tracker */}
      {step < 4 && (
        <div style={{ background: 'white', borderBottom: '1px solid #e2e8f0', paddingTop: 90, paddingBottom: 16 }}>
          <div style={{ maxWidth: 640, margin: '0 auto', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 24px' }}>
            {STEPS.map((s, idx) => {
              const active = step === idx + 1;
              const completed = step > idx + 1;
              return (
                <div key={idx} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, flex: 1, position: 'relative' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <motion.div
                      layout
                      style={{
                        width: active ? 28 : 20,
                        height: active ? 28 : 20,
                        borderRadius: '50%',
                        background: active ? '#5b52e8' : completed ? '#10b981' : '#e2e8f0',
                        color: 'white',
                        fontSize: active ? 13 : 10,
                        fontWeight: 700,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      {completed ? '✓' : idx + 1}
                    </motion.div>
                    <span style={{ fontSize: 13, fontWeight: active ? 700 : 500, color: active ? '#1e293b' : '#94a3b8' }}>
                      {s.label}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Main Container Panels */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', height: step === 4 ? '100%' : 'auto', overflow: 'hidden' }}>
        <AnimatePresence mode="wait">
          {/* STEP 1: Upload resume */}
          {step === 1 && (
            <motion.div
              key="step1"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              style={{ maxWidth: 600, margin: '100px auto 40px', width: '100%', padding: '0 24px' }}
            >
              <div style={{ background: 'white', padding: 36, borderRadius: 24, border: '1px solid #e2e8f0', boxShadow: '0 4px 30px rgba(0,0,0,0.02)' }}>
                <h2 style={{ fontFamily: 'Syne, sans-serif', fontSize: 24, fontWeight: 800, color: '#0f172a', marginBottom: 6 }}>
                  Upload Your Resume
                </h2>
                <p style={{ fontSize: 14, color: '#64748b', marginBottom: 28 }}>
                  Our AI Job Agent will parse, rewrite narrative experience summaries, and auto-build your portfolio web layout.
                </p>

                {error && (
                  <div style={{ padding: '12px 16px', background: '#fef2f2', border: '1px solid #fecaca', borderRadius: 8, color: '#ef4444', fontSize: 13, marginBottom: 20 }}>
                    {error}
                  </div>
                )}

                {/* Upload Zone */}
                <div
                  {...getRootProps()}
                  style={{
                    border: `2px dashed ${isDragActive ? '#5b52e8' : '#e2e8f0'}`,
                    background: isDragActive ? 'rgba(91,82,232,0.02)' : '#f8fafc',
                    borderRadius: 16,
                    padding: '36px 20px',
                    textAlign: 'center',
                    cursor: 'pointer',
                    transition: 'all 0.2s',
                    marginBottom: 20,
                  }}
                >
                  <input {...getInputProps()} />
                  <UploadCloud size={32} style={{ color: '#94a3b8', margin: '0 auto 12px' }} />
                  <p style={{ fontSize: 14, fontWeight: 600, color: '#334155' }}>
                    {isDragActive ? 'Drop your PDF here' : 'Drag & drop your PDF/TXT resume here'}
                  </p>
                  <p style={{ fontSize: 12, color: '#94a3b8', marginTop: 4 }}>or click to browse from files</p>
                </div>

                {uploadedFile && (
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 14px', background: '#ede9fe', border: '1px solid #c7d2fe', borderRadius: 10, color: '#5b52e8', fontSize: 13, marginBottom: 20 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <FileText size={16} />
                      <span>Ready to parse: <strong>{uploadedFile.name}</strong></span>
                    </div>
                    <button 
                      onClick={() => {
                        setUploadedFile(null);
                        setResumeText('');
                      }}
                      style={{ background: 'none', border: 'none', color: '#ef4444', fontWeight: 700, cursor: 'pointer', outline: 'none' }}
                    >
                      Clear
                    </button>
                  </div>
                )}

                {/* Textarea Manual paste fallback */}
                <div style={{ marginBottom: 20 }}>
                  <label style={{ fontSize: 12, fontWeight: 600, color: '#475569', display: 'block', marginBottom: 6 }}>
                    Or paste/type resume details manually
                  </label>
                  <textarea
                    rows={6}
                    placeholder="Paste your resume content or type your work experience, projects, skills, and details here..."
                    value={resumeText}
                    onChange={(e) => {
                      setResumeText(e.target.value);
                      if (!e.target.value.trim()) {
                        setUploadedFile(null);
                      }
                    }}
                    style={{ width: '100%', padding: '12px 16px', border: '1px solid #e2e8f0', borderRadius: 12, fontSize: 13, outline: 'none' }}
                  />
                </div>

                {/* Tone Select Card */}
                <div style={{ marginBottom: 28 }}>
                  <label style={{ fontSize: 12, fontWeight: 600, color: '#475569', display: 'block', marginBottom: 8 }}>
                    Select Writing Tone
                  </label>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10 }}>
                    {TONES.map((t) => (
                      <div
                        key={t.key}
                        onClick={() => setTone(t.key)}
                        style={{
                          padding: '12px 10px',
                          border: `2px solid ${tone === t.key ? '#5b52e8' : '#e2e8f0'}`,
                          borderRadius: 12,
                          cursor: 'pointer',
                          textAlign: 'center',
                          background: tone === t.key ? 'rgba(91,82,232,0.02)' : 'white',
                          transition: 'all 0.15s',
                        }}
                      >
                        <span style={{ fontSize: 14, fontWeight: 700, display: 'block', marginBottom: 4 }}>{t.label}</span>
                        <span style={{ fontSize: 10, color: '#64748b', lineHeight: 1.2, display: 'block' }}>{t.desc}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <button
                  onClick={handleGenerate}
                  disabled={!resumeText.trim()}
                  style={{
                    width: '100%',
                    padding: 14,
                    borderRadius: 12,
                    background: 'linear-gradient(135deg, #5b52e8, #7c3aed)',
                    color: 'white',
                    fontWeight: 700,
                    fontSize: 15,
                    border: 'none',
                    cursor: 'pointer',
                    boxShadow: '0 4px 16px rgba(91,82,232,0.25)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 8,
                  }}
                >
                  <Sparkles size={16} />
                  Analyze & Generate Portfolio
                </button>
              </div>
            </motion.div>
          )}

          {/* STEP 2: Loading / Generating state */}
          {step === 2 && (
            <motion.div
              key="step2"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 24, padding: 24 }}
            >
              <div style={{ position: 'relative', width: 64, height: 64 }}>
                <div style={{ position: 'absolute', inset: 0, border: '4px solid #e2e8f0', borderRadius: '50%' }} />
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                  style={{ position: 'absolute', inset: 0, border: '4px solid #5b52e8', borderTopColor: 'transparent', borderRadius: '50%' }}
                />
              </div>
              <div style={{ textAlign: 'center' }}>
                <h3 style={{ fontSize: 18, fontWeight: 700, color: '#1e293b' }}>Generating Portfolio</h3>
                <AnimatePresence mode="wait">
                  <motion.p
                    key={loadingTextIdx}
                    initial={{ opacity: 0, y: 5 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -5 }}
                    style={{ fontSize: 13, color: '#64748b', marginTop: 6 }}
                  >
                    {LOADING_TEXTS[loadingTextIdx]}
                  </motion.p>
                </AnimatePresence>
              </div>
            </motion.div>
          )}

          {/* STEP 3: Template Selector */}
          {step === 3 && (
            <motion.div
              key="step3"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              style={{ maxWidth: 800, margin: '100px auto 40px', width: '100%', padding: '0 24px', textAlign: 'center' }}
            >
              <h2 style={{ fontFamily: 'Syne, sans-serif', fontSize: 24, fontWeight: 800, color: '#0f172a', marginBottom: 6 }}>
                Select Design Style Template
              </h2>
              <p style={{ fontSize: 14, color: '#64748b', marginBottom: 36 }}>
                Choose a structured visual layout to showcase your narrative portfolio content.
              </p>

              {/* Grid cards */}
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 20, justifyContent: 'center', marginBottom: 40 }}>
                {[
                  { id: 'minimal', name: 'Minimal Inter' },
                  { id: 'bold', name: 'Bold Cabinet' },
                  { id: 'creative', name: 'Creative Satoshi' },
                  { id: 'terminal', name: 'Obsidian Code' },
                ].map((tpl) => (
                  <TemplateCard
                    key={tpl.id}
                    templateId={tpl.id}
                    name={tpl.name}
                    isSelected={selectedTemplate === tpl.id}
                    onSelect={() => setSelectedTemplate(tpl.id)}
                  />
                ))}
              </div>

              <button
                onClick={() => {
                  if (portfolio) {
                    useEditorStore.getState().updateTemplate(selectedTemplate);
                  }
                  setStep(4);
                }}
                style={{
                  padding: '14px 36px',
                  borderRadius: 12,
                  background: '#5b52e8',
                  color: 'white',
                  fontWeight: 700,
                  fontSize: 15,
                  border: 'none',
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 8,
                  boxShadow: '0 4px 16px rgba(91,82,232,0.25)',
                }}
              >
                Continue to Editor
                <ChevronRight size={16} />
              </button>
            </motion.div>
          )}

          {/* STEP 4: Live split Editor View */}
          {step === 4 && portfolio && (
            <motion.div
              key="step4"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              style={{ flex: 1, display: 'flex', overflow: 'hidden' }}
            >
              {/* Left Panel Sidebar */}
              <div style={{ width: 320, background: 'white', borderRight: '1px solid #e2e8f0', display: 'flex', flexDirection: 'column', height: '100%', zIndex: 10 }}>
                <SectionEditor />
              </div>

              {/* Right Panel Canvas Preview */}
              <div style={{ flex: 1, position: 'relative', display: 'flex', flexDirection: 'column', background: '#f1f5f9', overflow: 'hidden' }}>
                
                {/* Editor top header controls */}
                <div style={{ padding: '12px 24px', background: 'white', borderBottom: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 16 }}>
                  <span style={{ fontSize: 13, fontWeight: 700, color: '#64748b' }}>
                    Previewing: <span style={{ color: '#1e293b', textTransform: 'capitalize' }}>{portfolio.template} Template</span>
                  </span>
                  
                  <div style={{ display: 'flex', gap: 10 }}>
                    <button
                      onClick={() => setShowGifModal(true)}
                      style={{
                        padding: '8px 14px',
                        border: '1px solid #e2e8f0',
                        borderRadius: 8,
                        background: 'white',
                        fontSize: 12,
                        fontWeight: 600,
                        color: '#475569',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: 6,
                      }}
                    >
                      <Eye size={14} />
                      GIF Preview Reel
                    </button>
                    <button
                      onClick={() => setShowPublishPanel(true)}
                      style={{
                        padding: '8px 16px',
                        border: 'none',
                        borderRadius: 8,
                        background: 'linear-gradient(135deg, #5b52e8, #7c3aed)',
                        fontSize: 12,
                        fontWeight: 700,
                        color: 'white',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: 6,
                        boxShadow: '0 4px 12px rgba(91,82,232,0.2)',
                      }}
                    >
                      <Send size={14} />
                      Publish Site
                    </button>
                  </div>
                </div>

                {/* Scaled Live Portfolio Canvas Preview */}
                <div style={{ flex: 1, overflowY: 'auto', padding: 24, display: 'flex', justifyContent: 'center', alignItems: 'flex-start' }}>
                  <div style={{ width: '100%', maxWidth: 800, background: 'white', borderRadius: 16, overflow: 'hidden', boxShadow: '0 4px 20px rgba(0,0,0,0.03)' }}>
                    <PortfolioCanvas portfolio={portfolio} isPreview={true} />
                  </div>
                </div>

                {/* Floating Bottom Theme Switcher */}
                <div style={{ position: 'absolute', bottom: 24, left: '50%', transform: 'translateX(-50%)', zIndex: 50 }}>
                  <ThemeSwitcher />
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Sequential Animation preview reel Modal */}
      {showGifModal && portfolio && (
        <GifPreviewModal portfolio={portfolio} onClose={() => setShowGifModal(false)} />
      )}

      {/* Publish configuration Slide-up Sheet Panel */}
      {showPublishPanel && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(15, 23, 42, 0.4)',
            backdropFilter: 'blur(4px)',
            zIndex: 1000,
            display: 'flex',
            alignItems: 'flex-end',
            justifyContent: 'center',
          }}
          onClick={() => setShowPublishPanel(false)}
        >
          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            onClick={(e) => e.stopPropagation()}
            style={{
              width: '100%',
              maxWidth: 900,
              background: 'white',
              borderRadius: '24px 24px 0 0',
              padding: 24,
              boxShadow: '0 -10px 40px rgba(0,0,0,0.1)',
              border: '1px solid #e2e8f0',
              maxHeight: '85vh',
              overflowY: 'auto',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={{ fontSize: 20 }}>🚀</span>
                <span style={{ fontSize: 18, fontWeight: 800, color: '#0f172a', fontFamily: 'Syne, sans-serif' }}>
                  Publish Portfolio
                </span>
              </div>
              <button
                onClick={() => setShowPublishPanel(false)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 18, color: '#64748b' }}
              >
                ✕
              </button>
            </div>
            <PublishPanel />
          </motion.div>
        </div>
      )}
    </div>
  );
}
