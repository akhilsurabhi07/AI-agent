'use client';

import { useState, useRef, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { BarChart, Zap, Key, MessageSquare, Target, Paperclip, Clipboard, CheckCircle, FileText, AlertTriangle, Lightbulb, Pencil, Sparkles, Search, TrendingUp, Building2, Check, AlertCircle } from 'lucide-react';
import DashboardHeader from '@/components/dashboard/DashboardHeader';
import { useAuthHeader } from '@/lib/auth-context';
import { supabase } from '@/lib/supabase';
import type { ATSResult } from '@/lib/groq';

function scoreColor(n: number) {
  return n >= 75 ? '#16a34a' : n >= 55 ? '#b45309' : '#dc2626';
}
function scoreLabel(n: number) {
  if (n >= 80) return 'Excellent';
  if (n >= 65) return 'Good';
  if (n >= 50) return 'Average';
  if (n >= 35) return 'Needs Work';
  return 'Poor';
}
function impactStyle(impact: string) {
  if (impact === 'High') return { bg: 'rgba(220,38,38,0.08)', border: 'rgba(220,38,38,0.22)', text: '#dc2626' };
  if (impact === 'Medium') return { bg: 'rgba(180,83,9,0.08)', border: 'rgba(180,83,9,0.22)', text: '#b45309' };
  return { bg: 'rgba(22,163,74,0.08)', border: 'rgba(22,163,74,0.22)', text: '#16a34a' };
}
function hiringTip(role: string): string {
  const tips: Record<string, string> = {
    'Frontend Developer': 'They look for React/Vue/Angular depth, real performance work, project scale (DAU/traffic), CSS expertise, and test coverage. Portfolio links matter greatly.',
    'Backend Developer': 'Show system design experience, DB optimization (indexing/query tuning), API design at scale, security awareness. Specify exact tech — framework and version.',
    'Full Stack Developer': 'Balance of frontend+backend depth. Show full feature ownership end-to-end. Real deployment experience (cloud/CI-CD) is valued highly.',
    'Data Scientist': 'Python depth, ML/statistical modeling, real business impact of models (accuracy %, revenue lift), and data storytelling. Kaggle or publications help.',
    'ML Engineer': 'Production ML experience is key — model serving, MLOps, latency budgets. Show deployed models in production, not just notebook experiments.',
    'DevOps Engineer': 'CI/CD pipeline ownership, IaC (Terraform/Pulumi), incident response, cost optimization. Cloud certifications add immediate credibility.',
    'Product Manager': 'Quantified feature impact, cross-functional leadership, user research background, and GTM experience. Show you understand both users and engineering.',
    'UI/UX Designer': 'Portfolio is everything. Show your process: research → wireframes → prototypes → testing. Figma proficiency is table stakes.',
    'Mobile Developer': 'Native vs cross-platform depth, published apps, performance optimization, and App Store experience. Link to apps on stores.',
    'QA Engineer': 'Test automation frameworks, CI integration, test strategy ownership, and defect metrics. Show you move fast without breaking things.',
  };
  return tips[role] ?? `Hiring managers for ${role} roles prioritize quantified impact, technical depth, and evidence of problem-solving at scale. Every bullet must demonstrate value.`;
}

const RESULT_TABS = [
  { id: 'overview', label: <><BarChart size={14} style={{ display: 'inline', marginRight: 4, verticalAlign: 'text-bottom' }} /> Overview</> },
  { id: 'fixes', label: <><Zap size={14} style={{ display: 'inline', marginRight: 4, verticalAlign: 'text-bottom' }} /> Quick Fixes</> },
  { id: 'keywords', label: <><Key size={14} style={{ display: 'inline', marginRight: 4, verticalAlign: 'text-bottom' }} /> Keywords</> },
  { id: 'bullets', label: <><MessageSquare size={14} style={{ display: 'inline', marginRight: 4, verticalAlign: 'text-bottom' }} /> Bullets</> },
  { id: 'insights', label: <><Target size={14} style={{ display: 'inline', marginRight: 4, verticalAlign: 'text-bottom' }} /> Insights</> },
] as const;

export default function ATSScorePage() {
  const router = useRouter();
  const authHeader = useAuthHeader();
  const fileRef = useRef<HTMLInputElement>(null);

  const [inputMode, setInputMode] = useState<'upload' | 'paste'>('upload');
  const [file, setFile] = useState<File | null>(null);
  const [rawText, setRawText] = useState('');
  const [jobDesc, setJobDesc] = useState('');
  const [dragOver, setDragOver] = useState(false);

  const [analyzing, setAnalyzing] = useState(false);
  const [result, setResult] = useState<ATSResult | null>(null);
  const [error, setError] = useState('');
  const [credits, setCredits] = useState<string | number>('');

  const [activeTab, setActiveTab] = useState<typeof RESULT_TABS[number]['id']>('overview');

  const isPDFError = (msg: string) =>
    msg.toLowerCase().includes('pdf') ||
    msg.toLowerCase().includes('scanned') ||
    msg.toLowerCase().includes('extract') ||
    msg.toLowerCase().includes('paste') ||
    msg.toLowerCase().includes('short');

  const handleFile = (f: File) => {
    if (!f.name.match(/\.(pdf|docx|doc|txt)$/i)) {
      setError('Unsupported file. Please upload .pdf, .docx, or .txt'); return;
    }
    if (f.size > 5 * 1024 * 1024) {
      setError('File too large. Max 5 MB.'); return;
    }
    setFile(f); setError('');
  };

  const analyze = async () => {
    // Always get a fresh token at call time to avoid stale session issues
    let token = authHeader;
    if (!token) {
      const { data: { session } } = await supabase.auth.getSession();
      token = session ? `Bearer ${session.access_token}` : '';
    }
    if (!token) { setError('Please log in first to analyze your resume.'); return; }
    if (inputMode === 'upload' && !file) { setError('Please upload a resume file.'); return; }
    if (inputMode === 'paste' && rawText.trim().length < 50) {
      setError('Please paste your resume text (minimum 50 characters).'); return;
    }

    setAnalyzing(true); setError(''); setResult(null);

    try {
      let res: Response;

      if (inputMode === 'upload' && file) {
        const fd = new FormData();
        fd.append('file', file);
        if (jobDesc.trim()) fd.append('jobDescription', jobDesc.trim());
        res = await fetch('/api/ats', {
          method: 'POST',
          headers: { authorization: token },
          body: fd,
        });
      } else {
        res = await fetch('/api/ats', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', authorization: token },
          body: JSON.stringify({ resumeText: rawText, jobDescription: jobDesc || undefined }),
        });
      }

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || 'Analysis failed. Please try again.');
        return;
      }

      setResult(data.analysis);
      setCredits(data.creditsRemaining ?? '');
      setActiveTab('overview');

    } catch (e) {
      console.error('[ATS] Fetch error:', e);
      setError('Network error. Check your connection and try again.');
    } finally {
      setAnalyzing(false);
    }
  };

  const sc = result ? scoreColor(result.score) : 'var(--text-muted)';
  const circ = 2 * Math.PI * 58;
  const off = result ? circ - (result.score / 100) * circ : circ;

  return (
    <>
      <style>{`
        @keyframes spin   { to { transform: rotate(360deg); } }
        @keyframes fadeIn { from{opacity:0;transform:translateY(10px)} to{opacity:1;transform:translateY(0)} }

        .uzone {
          border: 2px dashed var(--border); border-radius: 16px; background: "var(--card)";
          cursor: pointer; transition: all 0.2s;
        }
        .uzone:hover, .uzone.drag { border-color: var(--accent-primary); background: rgba(200,169,81,0.03); }
        .uzone.ok { border-color: #16a34a; background: rgba(22,163,74,0.03); border-style: solid; }

        .abtn {
          display:flex; align-items:center; justify-content:center; gap:9px;
          width:100%; padding:15px; border-radius:14px;
          background:linear-gradient(135deg,var(--accent-primary),var(--accent-secondary));
          color:var(--text-primary); font-size:15px; font-weight:700; border:none; cursor:pointer;
          font-family:'DM Sans',sans-serif; box-shadow:0 6px 20px rgba(200,169,81,0.32);
          transition:all 0.22s;
        }
        .abtn:hover:not(:disabled) { transform:translateY(-2px); box-shadow:0 10px 30px rgba(200,169,81,0.42); }
        .abtn:disabled { opacity:0.65; cursor:not-allowed; transform:none; }

        .mbtn {
          flex:1; padding:11px; border-radius:10px; border:1.5px solid var(--border-subtle);
          background: "var(--card)"; color:var(--text-secondary); font-size:13px; font-weight:600;
          cursor:pointer; font-family:'DM Sans',sans-serif; transition:all 0.18s;
        }
        .mbtn.on { border-color:var(--accent-primary); background:rgba(200,169,81,0.06); color:var(--accent-primary); }
        .mbtn:hover { border-color:var(--text-muted); }

        .rtab {
          padding:9px 16px; border-radius:10px; border:1px solid transparent;
          background:transparent; color:rgba(255,255,255,0.4); font-size:13px; font-weight:600;
          cursor:pointer; font-family:'DM Sans',sans-serif; transition:all 0.18s; var(--text-primary)-space:nowrap;
        }
        .rtab:hover { background:rgba(255,255,255,0.06); color:rgba(255,255,255,0.75); }
        .rtab.on { background:rgba(200,169,81,0.2); border-color:rgba(200,169,81,0.4); color:var(--accent-dim); }

        .chip {
          display:inline-flex; padding:6px 14px; border-radius:99px;
          font-size:12px; font-weight:600; font-family:'DM Sans',sans-serif;
          margin:3px; transition:transform 0.15s;
        }
        .chip:hover { transform:scale(1.05); }

        .bfill { height:100%; border-radius:99px; transition:width 1s ease; }

        .fix-row {
          display:flex; gap:14px; padding:16px 18px;
          background:rgba(255,255,255,0.04); border:1px solid rgba(255,255,255,0.08);
          border-radius:14px; margin-bottom:10px; transition:all 0.18s;
        }
        .fix-row:hover { background:rgba(255,255,255,0.07); border-color:rgba(255,255,255,0.14); }

        /* ── Responsive grids for ATS checker ── */
        .ats-layout-container {
          padding: 28px;
          maxWidth: 1160px;
          margin: 0 auto;
          box-sizing: border-box;
        }
        .ats-main-grid {
          display: grid;
          grid-template-columns: 1fr;
          gap: 32px;
          justify-content: center;
          align-items: flex-start;
        }
        @media (min-width: 1025px) {
          .ats-main-grid.has-result {
            grid-template-columns: 400px 1fr;
          }
          .ats-main-grid.no-result {
            grid-template-columns: 560px;
          }
        }
        @media (max-width: 1024px) {
          .ats-main-grid {
            max-width: 700px;
            margin: 0 auto;
          }
        }
        @media (max-width: 768px) {
          .ats-layout-container {
            padding: 16px 12px;
          }
          .ats-main-grid {
            gap: 20px;
          }
        }

        .ats-hero-card {
          background: "var(--card)";
          border: 1px solid var(--border-subtle);
          border-radius: 20px;
          padding: 24px;
          box-shadow: 0 2px 10px rgba(0,0,0,0.05);
          margin-bottom: 16px;
          display: grid;
          grid-template-columns: 170px 1fr;
          gap: 24px;
          align-items: center;
        }
        @media (max-width: 640px) {
          .ats-hero-card {
            grid-template-columns: 1fr;
            text-align: center;
            padding: 20px 16px;
            justify-items: center;
          }
        }

        .ats-info-subgrid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 10px;
          margin-bottom: 14px;
        }
        @media (max-width: 480px) {
          .ats-info-subgrid {
            grid-template-columns: 1fr;
          }
        }

        .ats-breakdown-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 12px 24px;
        }
        @media (max-width: 540px) {
          .ats-breakdown-grid {
            grid-template-columns: 1fr;
            gap: 12px;
          }
        }

        .ats-sub-grid-2 {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 12px;
          margin-bottom: 20px;
        }
        @media (max-width: 640px) {
          .ats-sub-grid-2 {
            grid-template-columns: 1fr;
          }
        }

        .ats-chips-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 16px;
          margin-bottom: 20px;
        }
        @media (max-width: 640px) {
          .ats-chips-grid {
            grid-template-columns: 1fr;
            gap: 20px;
          }
        }
      `}</style>

      <div style={{ background: 'var(--bg)', minHeight: '100vh' }}>
        <DashboardHeader
          title="ATS Score Checker"
          subtitle="Upload your resume — AI detects your role and gives personalised insights"
        />

        <div className="ats-layout-container">
          <div className={`ats-main-grid ${result ? 'has-result' : 'no-result'}`}>

            {/* ══ LEFT — Input ══ */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>

              {/* Upload / Paste toggle */}
              <div style={{ background: "var(--card)", border: '1px solid var(--border-subtle)', borderRadius: 16, padding: 20, boxShadow: '0 1px 4px rgba(0,0,0,0.04)' }}>
                <div style={{ display: 'flex', gap: 8, marginBottom: 18 }}>
                  <button className={`mbtn ${inputMode === 'upload' ? 'on' : ''}`} onClick={() => { setInputMode('upload'); setError(''); }} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
                    <Paperclip size={14} /> Upload File
                  </button>
                  <button className={`mbtn ${inputMode === 'paste' ? 'on' : ''}`} onClick={() => { setInputMode('paste'); setError(''); }} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
                    <Clipboard size={14} /> Paste Text
                  </button>
                </div>

                {/* ── Upload zone ── */}
                {inputMode === 'upload' && (
                  <div
                    className={`uzone ${dragOver ? 'drag' : ''} ${file ? 'ok' : ''}`}
                    onDragOver={e => { e.preventDefault(); setDragOver(true); }}
                    onDragLeave={() => setDragOver(false)}
                    onDrop={e => {
                      e.preventDefault(); setDragOver(false);
                      const f = e.dataTransfer.files[0];
                      if (f) handleFile(f);
                    }}
                    style={{ padding: '36px 20px', textAlign: 'center', position: 'relative' }}
                  >
                    <input
                      ref={fileRef} type="file" accept=".pdf,.docx,.doc,.txt"
                      style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: 0, cursor: 'pointer', zIndex: 10 }}
                      onChange={e => { const f = e.target.files?.[0]; if (f) handleFile(f); }}
                    />
                    {file ? (
                      <>
                        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 10, color: '#16a34a' }}><CheckCircle size={40} /></div>
                        <p style={{ fontSize: 14, fontWeight: 700, color: '#16a34a', fontFamily: 'DM Sans,sans-serif', marginBottom: 4 }}>
                          {file.name}
                        </p>
                        <p style={{ fontSize: 12, color: 'var(--text-muted)', fontFamily: 'DM Sans,sans-serif', marginBottom: 14 }}>
                          {(file.size / 1024).toFixed(1)} KB
                        </p>
                        <button
                          onClick={e => { e.stopPropagation(); setFile(null); setResult(null); setError(''); }}
                          style={{ fontSize: 12, color: '#dc2626', background: 'rgba(220,38,38,0.07)', border: '1px solid rgba(220,38,38,0.2)', borderRadius: 8, padding: '5px 14px', cursor: 'pointer', fontFamily: 'DM Sans,sans-serif' }}
                        >
                          Remove
                        </button>
                      </>
                    ) : (
                      <>
                        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 12, color: 'var(--text-primary)' }}><FileText size={44} /></div>
                        <p style={{ fontSize: 14, fontWeight: 700, color: 'var(--text-primary)', fontFamily: 'DM Sans,sans-serif', marginBottom: 6 }}>
                          Drop your resume here
                        </p>
                        <p style={{ fontSize: 13, color: 'var(--text-muted)', fontFamily: 'DM Sans,sans-serif', marginBottom: 14 }}>
                          or click to browse
                        </p>
                        <span style={{ display: 'inline-block', padding: '6px 16px', background: 'var(--bg)', border: '1px solid var(--border)', borderRadius: 8, fontSize: 12, color: 'var(--text-secondary)', fontFamily: 'DM Sans,sans-serif', fontWeight: 600 }}>
                          PDF · DOCX · TXT · Max 5 MB
                        </span>
                      </>
                    )}
                  </div>
                )}

                {/* ── Paste zone ── */}
                {inputMode === 'paste' && (
                  <>
                    <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: 'var(--text-secondary)', fontFamily: 'DM Sans,sans-serif', marginBottom: 8 }}>
                      Paste your full resume text
                    </label>
                    <textarea
                      value={rawText}
                      onChange={e => setRawText(e.target.value)}
                      placeholder={
                        'Paste your complete resume here — name, contact info, ' +
                        'summary, work experience, education, skills...\n\n' +
                        'Tip: Open your PDF, press Ctrl+A to select all, then Ctrl+C to copy.'
                      }
                      rows={12}
                      style={{ width: '100%', padding: '12px 14px', borderRadius: 12, border: '1px solid var(--border-subtle)', background: 'var(--card)', color: 'var(--text-primary)', fontSize: 13, outline: 'none', resize: 'vertical', fontFamily: 'DM Sans,sans-serif', boxSizing: 'border-box', lineHeight: 1.65 }}
                    />
                    <p style={{ fontSize: 11, color: 'var(--text-muted)', fontFamily: 'DM Sans,sans-serif', marginTop: 6 }}>
                      {rawText.trim().split(/\s+/).filter(Boolean).length} words · {rawText.length} characters
                    </p>
                  </>
                )}
              </div>

              {/* Job description */}
              <div style={{ background: "var(--card)", border: '1px solid var(--border-subtle)', borderRadius: 16, padding: 20, boxShadow: '0 1px 4px rgba(0,0,0,0.04)' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
                  <p style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-primary)', fontFamily: 'DM Sans,sans-serif', margin: 0 }}>
                    Job Description
                  </p>
                  <span style={{ fontSize: 11, color: '#16a34a', fontWeight: 600, fontFamily: 'DM Sans,sans-serif', background: 'rgba(22,163,74,0.08)', border: '1px solid rgba(22,163,74,0.2)', borderRadius: 6, padding: '2px 9px' }}>
                    Boosts accuracy
                  </span>
                </div>
                <p style={{ fontSize: 12, color: 'var(--text-muted)', fontFamily: 'DM Sans,sans-serif', marginBottom: 10 }}>
                  Optional — paste the JD to get role-specific keyword matching
                </p>
                <textarea
                  value={jobDesc}
                  onChange={e => setJobDesc(e.target.value)}
                  placeholder="Paste the job description here for targeted keyword analysis..."
                  rows={5}
                  style={{ width: '100%', padding: '12px 14px', borderRadius: 12, border: '1px solid var(--border-subtle)', background: 'var(--card)', color: 'var(--text-primary)', fontSize: 13, outline: 'none', resize: 'vertical', fontFamily: 'DM Sans,sans-serif', boxSizing: 'border-box', lineHeight: 1.6 }}
                />
              </div>

              {/* Error — with smart "Switch to Paste Text" CTA */}
              {error && (
                <div style={{ padding: '16px 18px', borderRadius: 14, background: 'rgba(220,38,38,0.07)', border: '1px solid rgba(220,38,38,0.22)', lineHeight: 1.6 }}>
                  <p style={{ color: '#dc2626', fontSize: 13, fontFamily: 'DM Sans,sans-serif', fontWeight: 600, margin: '0 0 4px', display: 'flex', alignItems: 'center', gap: 6 }}>
                    <AlertTriangle size={14} /> {error}
                  </p>
                  {isPDFError(error) && inputMode === 'upload' && (
                    <button
                      onClick={() => { setInputMode('paste'); setError(''); setFile(null); }}
                      style={{ marginTop: 10, padding: '9px 18px', borderRadius: 10, border: '1px solid rgba(220,38,38,0.3)', background: 'rgba(220,38,38,0.10)', color: '#dc2626', fontSize: 13, fontWeight: 700, cursor: 'pointer', fontFamily: 'DM Sans,sans-serif', display: 'inline-flex', alignItems: 'center', gap: 7 }}
                    >
                      <Clipboard size={14} /> Switch to Paste Text instead →
                    </button>
                  )}
                </div>
              )}

              {/* Tokens */}
              {credits !== '' && (
                <p style={{ fontSize: 12, color: 'var(--text-muted)', fontFamily: 'DM Sans,sans-serif', textAlign: 'center' }}>
                  Credits remaining: <strong style={{ color: 'var(--text-primary)' }}>{typeof credits === 'number' ? credits.toLocaleString() : Number(credits).toLocaleString()}</strong>
                </p>
              )}

              {/* Analyze button */}
              <button onClick={analyze} disabled={analyzing} className="abtn">
                {analyzing ? (
                  <>
                    <div style={{ width: 18, height: 18, border: '2px solid rgba(255,255,255,0.3)', borderTopColor: 'var(--text-primary)', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
                    Analyzing...
                  </>
                ) : <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}><Sparkles size={18} /> Analyze My Resume</span>}
              </button>

              {analyzing && (
                <div style={{ textAlign: 'center', animation: 'fadeIn 0.3s ease' }}>
                  <p style={{ fontSize: 13, color: 'var(--text-secondary)', fontFamily: 'DM Sans,sans-serif', marginBottom: 4, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
                    <Search size={14} /> Reading resume · Detecting your role · Scoring...
                  </p>
                  <p style={{ fontSize: 12, color: 'var(--text-muted)', fontFamily: 'DM Sans,sans-serif' }}>
                    AI analysis — takes 5-15 seconds
                  </p>
                </div>
              )}

              {result && (
                <button
                  onClick={() => router.push('/dashboard/resume-builder')}
                  style={{ width: '100%', padding: '12px', borderRadius: 12, border: '1px solid rgba(200,169,81,0.3)', background: 'rgba(200,169,81,0.06)', color: 'var(--accent-primary)', fontSize: 13, fontWeight: 700, cursor: 'pointer', fontFamily: 'DM Sans,sans-serif', transition: 'all 0.2s' }}
                >
                  <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}><Pencil size={14} /> Fix Resume in Builder →</span>
                </button>
              )}
            </div>

            {/* ══ RIGHT — Results ══ */}
            {result && (
              <div style={{ animation: 'fadeIn 0.4s ease' }}>

                {/* Hero card */}
                <div className="ats-hero-card">

                  {/* Score donut */}
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                    <svg width="170" height="170" style={{ animation: 'fadeIn 0.6s ease' }}>
                      <circle cx="85" cy="85" r="58" fill="none" stroke="var(--bg)" strokeWidth="13" />
                      <circle cx="85" cy="85" r="58" fill="none" stroke={sc} strokeWidth="13"
                        strokeDasharray={circ} strokeDashoffset={off}
                        strokeLinecap="round" transform="rotate(-90 85 85)"
                        style={{ transition: 'stroke-dashoffset 1.4s ease' }} />
                      <text x="85" y="79" textAnchor="middle" style={{ fill: sc, fontSize: 36, fontFamily: 'Syne', fontWeight: 800 }}>{result.score}</text>
                      <text x="85" y="100" textAnchor="middle" style={{ fill: 'var(--text-muted)', fontSize: 13, fontFamily: 'DM Sans' }}>/100</text>
                    </svg>
                    <span style={{ padding: '6px 18px', borderRadius: 99, fontSize: 13, fontWeight: 700, fontFamily: 'DM Sans,sans-serif', background: `${sc}12`, color: sc, border: `1px solid ${sc}28`, marginTop: 2 }}>
                      {scoreLabel(result.score)}
                    </span>
                  </div>

                  {/* Role info */}
                  <div>
                    <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '7px 16px', background: 'linear-gradient(135deg,rgba(200,169,81,0.10),rgba(124,58,237,0.08))', border: '1px solid rgba(200,169,81,0.22)', borderRadius: 99, marginBottom: 14 }}>
                      <div style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--accent-primary)', boxShadow: '0 0 0 3px rgba(200,169,81,0.18)' }} />
                      <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--accent-primary)', fontFamily: 'DM Sans,sans-serif' }}>
                        AI Detected: {result.detectedRole}
                      </span>
                      <span style={{ fontSize: 11, color: 'rgba(200,169,81,0.65)', fontFamily: 'DM Sans,sans-serif' }}>
                        {result.roleConfidence}% confident
                      </span>
                    </div>

                    <div className="ats-info-subgrid">
                      {[
                        { label: 'Career Level', value: result.careerLevel, icon: <TrendingUp size={12} style={{ display: 'inline' }} /> },
                        { label: 'Industry', value: result.industryMatch, icon: <Building2 size={12} style={{ display: 'inline' }} /> },
                      ].map(f => (
                        <div key={f.label} style={{ padding: '10px 14px', background: 'var(--card)', border: '1px solid var(--border-subtle)', borderRadius: 12 }}>
                          <p style={{ fontSize: 10, fontWeight: 700, color: 'var(--text-muted)', fontFamily: 'DM Sans,sans-serif', textTransform: 'uppercase', letterSpacing: '0.07em', margin: '0 0 3px' }}>{f.icon} {f.label}</p>
                          <p style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-primary)', fontFamily: 'DM Sans,sans-serif', margin: 0 }}>{f.value}</p>
                        </div>
                      ))}
                    </div>

                    {result.topSkillsFound?.length > 0 && (
                      <>
                        <p style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', fontFamily: 'DM Sans,sans-serif', textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: 7 }}>Top Skills Found</p>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5 }}>
                           {result.topSkillsFound.slice(0, 8).map(s => (
                            <span key={s} style={{ padding: '4px 12px', background: 'rgba(22,163,74,0.08)', border: '1px solid rgba(22,163,74,0.22)', borderRadius: 99, fontSize: 12, color: '#16a34a', fontFamily: 'DM Sans,sans-serif', fontWeight: 600 }}>{s}</span>
                          ))}
                        </div>
                      </>
                    )}
                  </div>
                </div>

                {/* Breakdown bars */}
                <div style={{ background: "var(--card)", border: '1px solid var(--border-subtle)', borderRadius: 16, padding: '20px 24px', boxShadow: '0 1px 4px rgba(0,0,0,0.04)', marginBottom: 16 }}>
                  <p style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.09em', fontFamily: 'DM Sans,sans-serif', marginBottom: 16 }}>
                    Score Breakdown
                  </p>
                  <div className="ats-breakdown-grid">
                    {Object.entries(result.breakdown).map(([k, v]) => (
                      <div key={k}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 5 }}>
                          <span style={{ fontSize: 13, fontWeight: 500, color: 'var(--text-secondary)', fontFamily: 'DM Sans,sans-serif', textTransform: 'capitalize' }}>{k}</span>
                          <span style={{ fontSize: 13, fontWeight: 700, color: scoreColor(v), fontFamily: 'Syne,sans-serif' }}>{v}%</span>
                        </div>
                        <div style={{ height: 7, background: 'var(--bg)', borderRadius: 99, overflow: 'hidden' }}>
                          <div className="bfill" style={{ width: `${v}%`, background: `linear-gradient(90deg,${scoreColor(v)}99,${scoreColor(v)})` }} />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Dark tabbed result panel */}
                <div style={{ background: '#1a1928', borderRadius: 16, overflow: 'hidden', boxShadow: '0 4px 20px rgba(0,0,0,0.12)' }}>

                  {/* Tab strip */}
                  <div style={{ display: 'flex', gap: 4, padding: '10px 12px', borderBottom: '1px solid rgba(255,255,255,0.08)', overflowX: 'auto' }}>
                    {RESULT_TABS.map(t => (
                      <button key={t.id} className={`rtab ${activeTab === t.id ? 'on' : ''}`} onClick={() => setActiveTab(t.id)}>
                        {t.label}
                      </button>
                    ))}
                  </div>

                  <div style={{ padding: '20px' }}>

                    {/* ── OVERVIEW ── */}
                    {activeTab === 'overview' && (
                      <div style={{ animation: 'fadeIn 0.2s ease' }}>
                        <div className="ats-sub-grid-2">

                          {/* Strengths */}
                          <div style={{ background: 'rgba(22,163,74,0.07)', border: '1px solid rgba(22,163,74,0.18)', borderRadius: 14, padding: 16 }}>
                            <p style={{ fontSize: 13, fontWeight: 700, color: '#34d399', fontFamily: 'DM Sans,sans-serif', marginBottom: 12, display: 'flex', alignItems: 'center', gap: 6 }}><CheckCircle size={14} /> What's Working</p>
                            {result.strengths.map((s, i) => (
                              <div key={i} style={{ display: 'flex', gap: 8, marginBottom: 8 }}>
                                <div style={{ width: 5, height: 5, borderRadius: '50%', background: '#34d399', marginTop: 7, flexShrink: 0 }} />
                                <p style={{ fontSize: 13, color: 'rgba(255,255,255,0.80)', fontFamily: 'DM Sans,sans-serif', lineHeight: 1.5, margin: 0 }}>{s}</p>
                              </div>
                            ))}
                          </div>

                          {/* Role gaps */}
                          <div style={{ background: 'rgba(220,38,38,0.07)', border: '1px solid rgba(220,38,38,0.18)', borderRadius: 14, padding: 16 }}>
                            <p style={{ fontSize: 13, fontWeight: 700, color: '#f87171', fontFamily: 'DM Sans,sans-serif', marginBottom: 12 }}>
                              <AlertTriangle size={14} style={{ display: 'inline' }} /> Gaps for {result.detectedRole}
                            </p>
                            {(result.roleSpecificGaps || []).map((g, i) => (
                              <div key={i} style={{ display: 'flex', gap: 8, marginBottom: 8 }}>
                                <div style={{ width: 5, height: 5, borderRadius: '50%', background: '#f87171', marginTop: 7, flexShrink: 0 }} />
                                <p style={{ fontSize: 13, color: 'rgba(255,255,255,0.80)', fontFamily: 'DM Sans,sans-serif', lineHeight: 1.5, margin: 0 }}>{g}</p>
                              </div>
                            ))}
                          </div>
                        </div>

                        <p style={{ fontSize: 11, fontWeight: 700, color: 'rgba(255,255,255,0.38)', textTransform: 'uppercase', letterSpacing: '0.09em', fontFamily: 'DM Sans,sans-serif', marginBottom: 12 }}>
                          <Sparkles size={12} style={{ display: 'inline', marginRight: 4 }} /> AI Suggestions
                        </p>
                        {result.suggestions.map((s, i) => (
                          <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: 12, marginBottom: 10, padding: '13px 16px', background: 'rgba(200,169,81,0.08)', border: '1px solid rgba(200,169,81,0.18)', borderRadius: 12 }}>
                            <div style={{ width: 24, height: 24, borderRadius: '50%', background: 'rgba(200,169,81,0.25)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, fontWeight: 800, color: 'var(--accent-dim)', fontFamily: 'DM Sans,sans-serif', flexShrink: 0 }}>
                              {i + 1}
                            </div>
                            <p style={{ fontSize: 13, color: 'rgba(255,255,255,0.85)', fontFamily: 'DM Sans,sans-serif', lineHeight: 1.6, margin: 0 }}>{s}</p>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* ── QUICK FIXES ── */}
                    {activeTab === 'fixes' && (
                      <div style={{ animation: 'fadeIn 0.2s ease' }}>
                        <p style={{ fontSize: 13, color: 'rgba(34,36,38,0.5)', fontFamily: 'DM Sans,sans-serif', marginBottom: 18, lineHeight: 1.6 }}>
                          Highest-impact changes for <strong style={{ color: 'var(--text-primary)' }}>{result.detectedRole}</strong> roles — apply these first.
                        </p>
                        {(result.quickFixes || []).map((fix, i) => {
                          const ic = impactStyle(fix.impact);
                          return (
                            <div key={i} className="fix-row">
                              <div style={{ flexShrink: 0, paddingTop: 2 }}>
                                <span style={{ padding: '3px 10px', borderRadius: 99, fontSize: 11, fontWeight: 700, fontFamily: 'DM Sans,sans-serif', background: ic.bg, border: `1px solid ${ic.border}`, color: ic.text }}>
                                  {fix.impact}
                                </span>
                              </div>
                              <div style={{ flex: 1 }}>
                                <p style={{ fontSize: 13, fontWeight: 500, color: 'rgba(255,255,255,0.42)', fontFamily: 'DM Sans,sans-serif', margin: '0 0 6px', textDecoration: 'line-through' }}>
                                  ✗ {fix.issue}
                                </p>
                                <p style={{ fontSize: 14, fontWeight: 600, color: 'rgba(255,255,255,0.92)', fontFamily: 'DM Sans,sans-serif', margin: 0 }}>
                                  ✓ {fix.fix}
                                </p>
                              </div>
                            </div>
                          );
                        })}

                        {result.formattingIssues?.length > 0 && (
                          <>
                            <p style={{ fontSize: 11, fontWeight: 700, color: 'rgba(255,255,255,0.35)', textTransform: 'uppercase', letterSpacing: '0.09em', fontFamily: 'DM Sans,sans-serif', margin: '20px 0 10px' }}>
                              Formatting Issues
                            </p>
                            {result.formattingIssues.map((fi, i) => (
                              <div key={i} style={{ display: 'flex', gap: 10, padding: '12px 16px', background: 'rgba(180,83,9,0.08)', border: '1px solid rgba(180,83,9,0.2)', borderRadius: 12, marginBottom: 8 }}>
                                <span><AlertCircle size={16} /></span>
                                <p style={{ fontSize: 13, color: 'rgba(255,255,255,0.80)', fontFamily: 'DM Sans,sans-serif', lineHeight: 1.5, margin: 0 }}>{fi}</p>
                              </div>
                            ))}
                          </>
                        )}
                      </div>
                    )}

                    {/* ── KEYWORDS ── */}
                    {activeTab === 'keywords' && (
                      <div style={{ animation: 'fadeIn 0.2s ease' }}>
                        <div className="ats-chips-grid">
                          <div>
                            <p style={{ fontSize: 12, fontWeight: 700, color: '#34d399', fontFamily: 'DM Sans,sans-serif', textTransform: 'uppercase', letterSpacing: '0.09em', marginBottom: 12 }}>
                              <CheckCircle size={12} style={{ display: 'inline', marginRight: 4 }} /> Present ({(result.keywordsByCategory?.present || result.topSkillsFound || []).length})
                            </p>
                            <div style={{ display: 'flex', flexWrap: 'wrap' }}>
                              {(result.keywordsByCategory?.present || result.topSkillsFound || []).map(k => (
                                <span key={k} className="chip" style={{ background: 'rgba(22,163,74,0.12)', color: '#34d399', border: '1px solid rgba(22,163,74,0.28)' }}>{k}</span>
                              ))}
                            </div>
                          </div>
                          <div>
                            <p style={{ fontSize: 12, fontWeight: 700, color: '#f87171', fontFamily: 'DM Sans,sans-serif', textTransform: 'uppercase', letterSpacing: '0.09em', marginBottom: 12 }}>
                              <AlertTriangle size={12} style={{ display: 'inline', marginRight: 4 }} /> Missing ({(result.keywordsByCategory?.missing || result.missingKeywords || []).length})
                            </p>
                            <div style={{ display: 'flex', flexWrap: 'wrap' }}>
                              {(result.keywordsByCategory?.missing || result.missingKeywords || []).map(k => (
                                <span key={k} className="chip" style={{ background: 'rgba(220,38,38,0.10)', color: '#f87171', border: '1px solid rgba(220,38,38,0.28)' }}>{k}</span>
                              ))}
                            </div>
                          </div>
                        </div>

                        <div style={{ padding: 16, background: 'rgba(200,169,81,0.08)', border: '1px solid rgba(200,169,81,0.2)', borderRadius: 14 }}>
                          <p style={{ fontSize: 13, fontWeight: 700, color: 'var(--accent-dim)', fontFamily: 'DM Sans,sans-serif', marginBottom: 8 }}>
                            <Lightbulb size={14} style={{ display: 'inline', marginRight: 4 }} /> Keyword Strategy for {result.detectedRole}
                          </p>
                          <p style={{ fontSize: 13, color: 'rgba(255,255,255,0.75)', fontFamily: 'DM Sans,sans-serif', lineHeight: 1.65, margin: 0 }}>
                            Add missing keywords naturally into your experience bullets and skills section. ATS systems look for context, not just presence — show how you've actually used each technology in practice.
                          </p>
                        </div>
                      </div>
                    )}

                    {/* ── BULLETS ── */}
                    {activeTab === 'bullets' && (
                      <div style={{ animation: 'fadeIn 0.2s ease' }}>
                        <p style={{ fontSize: 13, color: 'rgba(34,36,38,0.5)', fontFamily: 'DM Sans,sans-serif', marginBottom: 16, lineHeight: 1.6 }}>
                          These bullet points are weak and lowering your score. Fix them using AI rewrite in the Resume Builder.
                        </p>
                        {result.weakBullets.length === 0 ? (
                          <div style={{ textAlign: 'center', padding: '28px', background: 'rgba(22,163,74,0.07)', border: '1px solid rgba(22,163,74,0.2)', borderRadius: 14 }}>
                            <p style={{ fontSize: 14, fontWeight: 700, color: '#34d399', fontFamily: 'DM Sans,sans-serif', marginBottom: 6 }}>
                              <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}><Sparkles size={16} /> No weak bullets found!</span>
                            </p>
                            <p style={{ fontSize: 13, color: 'rgba(34,36,38,0.5)', fontFamily: 'DM Sans,sans-serif', margin: 0 }}>
                              Your bullet points are strong.
                            </p>
                          </div>
                        ) : (
                          result.weakBullets.map((b, i) => (
                            <div key={i} style={{ padding: '14px 18px', background: 'rgba(220,38,38,0.06)', border: '1px solid rgba(220,38,38,0.18)', borderRadius: 12, marginBottom: 10 }}>
                              <div style={{ display: 'flex', gap: 8 }}>
                                <span style={{ fontSize: 14, flexShrink: 0, marginTop: 1, color: '#f87171' }}><AlertCircle size={14} /></span>
                                <div>
                                  <p style={{ fontSize: 13, color: 'rgba(255,255,255,0.80)', fontFamily: 'DM Sans,sans-serif', lineHeight: 1.55, margin: '0 0 8px' }}>{b}</p>
                                  <p style={{ fontSize: 12, color: 'rgba(248,113,113,0.8)', fontFamily: 'DM Sans,sans-serif', margin: 0 }}>
                                    Fix: Strong action verb + specific metrics + no passive language
                                  </p>
                                </div>
                              </div>
                            </div>
                          ))
                        )}
                        <button
                          onClick={() => router.push('/dashboard/resume-builder')}
                          style={{ width: '100%', marginTop: 12, padding: '13px', borderRadius: 12, border: 'none', background: 'linear-gradient(135deg,var(--accent-primary),var(--accent-secondary))', color: 'var(--text-primary)', fontSize: 14, fontWeight: 700, cursor: 'pointer', fontFamily: 'DM Sans,sans-serif', boxShadow: '0 4px 14px rgba(200,169,81,0.28)', transition: 'all 0.2s' }}
                        >
                          <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}><Sparkles size={16} /> Rewrite Bullets with AI in Resume Builder →</span>
                        </button>
                      </div>
                    )}

                    {/* ── INSIGHTS ── */}
                    {activeTab === 'insights' && (
                      <div style={{ animation: 'fadeIn 0.2s ease' }}>
                        <p style={{ fontSize: 13, fontWeight: 700, color: 'rgba(255,255,255,0.70)', fontFamily: 'DM Sans,sans-serif', marginBottom: 16 }}>
                          Role-specific insights for <span style={{ color: 'var(--accent-dim)' }}>{result.detectedRole}</span> · {result.careerLevel}
                        </p>

                        {/* Score context */}
                        <div style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '16px', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 14, marginBottom: 14 }}>
                          <div style={{ width: 50, height: 50, borderRadius: 14, background: `${sc}18`, border: `1px solid ${sc}30`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Syne,sans-serif', fontSize: 22, fontWeight: 800, color: sc, flexShrink: 0 }}>
                            {result.score}
                          </div>
                          <div>
                            <p style={{ fontSize: 14, fontWeight: 700, color: 'var(--text-primary)', fontFamily: 'DM Sans,sans-serif', margin: '0 0 3px' }}>
                              {scoreLabel(result.score)} — {result.score}/100
                            </p>
                            <p style={{ fontSize: 12, color: 'rgba(255,255,255,0.45)', fontFamily: 'DM Sans,sans-serif', margin: 0 }}>
                              {result.score >= 75
                                ? 'Will pass most ATS filters. Focus on tailoring for specific JDs.'
                                : result.score >= 55
                                  ? 'May pass ATS but needs optimization for better callback rates.'
                                  : 'Likely being filtered out by ATS. Apply Quick Fixes before applying anywhere.'}
                            </p>
                          </div>
                        </div>

                        {/* Hiring manager tip */}
                        <div style={{ padding: '16px', background: 'rgba(200,169,81,0.08)', border: '1px solid rgba(200,169,81,0.2)', borderRadius: 14, marginBottom: 14 }}>
                          <p style={{ fontSize: 13, fontWeight: 700, color: 'var(--accent-dim)', fontFamily: 'DM Sans,sans-serif', marginBottom: 8 }}>
                            <Target size={14} style={{ display: 'inline', marginRight: 4 }} /> What a {result.detectedRole} Hiring Manager Looks For
                          </p>
                          <p style={{ fontSize: 13, color: 'rgba(255,255,255,0.75)', fontFamily: 'DM Sans,sans-serif', lineHeight: 1.65, margin: 0 }}>
                            {hiringTip(result.detectedRole)}
                          </p>
                        </div>

                        {/* Action plan */}
                        <div style={{ padding: '16px', background: 'rgba(22,163,74,0.07)', border: '1px solid rgba(22,163,74,0.18)', borderRadius: 14 }}>
                          <p style={{ fontSize: 13, fontWeight: 700, color: '#34d399', fontFamily: 'DM Sans,sans-serif', marginBottom: 12 }}>
                            ✅ Your Action Plan
                          </p>
                          {[
                            '1. Apply all High impact Quick Fixes first',
                            '2. Add every missing keyword naturally into your experience bullets',
                            '3. Quantify every bullet — numbers, %, scale, and revenue impact',
                            '4. Open Resume Builder → use AI rewrite on weak bullet points',
                            '5. Re-run this ATS check and target a score of 70+ before applying',
                          ].map((step, i) => (
                            <div key={i} style={{ display: 'flex', gap: 10, marginBottom: 8 }}>
                              <div style={{ width: 5, height: 5, borderRadius: '50%', background: '#34d399', marginTop: 7, flexShrink: 0 }} />
                              <p style={{ fontSize: 13, color: 'rgba(255,255,255,0.75)', fontFamily: 'DM Sans,sans-serif', lineHeight: 1.5, margin: 0 }}>
                                {step}
                              </p>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                  </div>
                </div>

              </div>
            )}

          </div>
        </div>
      </div>
    </>
  );
}
