'use client';
import { useState, useRef, useEffect } from 'react';
import DashboardHeader from '@/components/dashboard/DashboardHeader';
import { supabase } from '@/lib/supabase';
import Link from 'next/link';
import type { AgentResult, AgentJob } from '@/lib/groq';

type Tab = 'jobs' | 'cover' | 'strategy';

// ── Build real job search URLs from title + company + location ────────────────
function jobLinks(title: string, company: string, location: string) {
  const q = encodeURIComponent(`${title} ${company}`);
  const loc = encodeURIComponent(location.replace(/remote/i, 'India'));
  return {
    linkedin: `https://www.linkedin.com/jobs/search/?keywords=${encodeURIComponent(title)}&company=${encodeURIComponent(company)}&location=${loc}`,
    naukri: `https://www.naukri.com/${encodeURIComponent(title.toLowerCase().replace(/\s+/g, '-'))}-jobs-in-india?company=${encodeURIComponent(company)}`,
    indeed: `https://in.indeed.com/jobs?q=${q}&l=${loc}`,
  };
}

function ScoreBadge({ score }: { score: number }) {
  const c = score >= 80 ? '#16a34a' : score >= 65 ? '#d97706' : '#dc2626';
  return (
    <span style={{ fontSize: 13, fontWeight: 800, color: c, background: `${c}14`, border: `1px solid ${c}28`, borderRadius: 99, padding: '3px 10px', fontFamily: 'Syne,sans-serif' }}>
      {score}% match
    </span>
  );
}

function JobCard({ job, onCopy }: { job: AgentJob; onCopy: (j: AgentJob) => void }) {
  const typeColor = job.type === 'Remote' ? '#16a34a' : job.type === 'Hybrid' ? '#d97706' : 'var(--accent-primary)';
  const links = jobLinks(job.title, job.company, job.location);

  return (
    <div style={{ background: "var(--card)", border: '1px solid var(--border-subtle)', borderRadius: 16, padding: '20px 22px', transition: 'all 0.2s', display: 'flex', flexDirection: 'column' }}
      onMouseEnter={e => { (e.currentTarget as HTMLDivElement).style.boxShadow = '0 8px 24px rgba(0,0,0,0.08)'; (e.currentTarget as HTMLDivElement).style.transform = 'translateY(-2px)'; }}
      onMouseLeave={e => { (e.currentTarget as HTMLDivElement).style.boxShadow = 'none'; (e.currentTarget as HTMLDivElement).style.transform = 'none'; }}>

      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12, marginBottom: 10 }}>
        <div>
          <p style={{ fontSize: 15, fontWeight: 700, color: 'var(--text-primary)', fontFamily: 'Syne,sans-serif', margin: '0 0 3px' }}>{job.title}</p>
          <p style={{ fontSize: 13, color: 'var(--accent-primary)', fontWeight: 600, fontFamily: 'DM Sans,sans-serif', margin: 0 }}>{job.company}</p>
        </div>
        <ScoreBadge score={job.matchScore} />
      </div>

      {/* Tags */}
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 10 }}>
        <span style={{ fontSize: 11, fontWeight: 600, color: typeColor, background: `${typeColor}10`, border: `1px solid ${typeColor}25`, borderRadius: 99, padding: '3px 9px', fontFamily: 'DM Sans,sans-serif' }}>{job.type}</span>
        <span style={{ fontSize: 11, fontWeight: 600, color: 'var(--text-secondary)', background: 'var(--bg)', border: '1px solid var(--border-subtle)', borderRadius: 99, padding: '3px 9px', fontFamily: 'DM Sans,sans-serif' }}>📍 {job.location}</span>
        <span style={{ fontSize: 11, fontWeight: 600, color: '#16a34a', background: 'rgba(22,163,74,0.08)', border: '1px solid rgba(22,163,74,0.2)', borderRadius: 99, padding: '3px 9px', fontFamily: 'DM Sans,sans-serif' }}>💰 {job.salary}</span>
      </div>

      <p style={{ fontSize: 13, color: 'var(--text-secondary)', fontFamily: 'DM Sans,sans-serif', lineHeight: 1.55, margin: '0 0 12px' }}>{job.whyMatch}</p>

      {/* Skills */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5, marginBottom: 14 }}>
        {job.topSkillsNeeded.map(s => <span key={s} style={{ fontSize: 11, fontWeight: 600, color: '#16a34a', background: 'rgba(22,163,74,0.08)', border: '1px solid rgba(22,163,74,0.18)', borderRadius: 6, padding: '3px 8px', fontFamily: 'DM Sans,sans-serif' }}>✓ {s}</span>)}
        {job.missingSkills.map(s => <span key={s} style={{ fontSize: 11, fontWeight: 600, color: '#dc2626', background: 'rgba(220,38,38,0.07)', border: '1px solid rgba(220,38,38,0.18)', borderRadius: 6, padding: '3px 8px', fontFamily: 'DM Sans,sans-serif' }}>+ {s}</span>)}
      </div>

      {/* Apply links */}
      <div style={{ display: 'flex', gap: 7, marginBottom: 10 }}>
        <a href={links.linkedin} target="_blank" rel="noopener noreferrer" style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 5, padding: '8px 6px', borderRadius: 9, background: 'rgba(200,169,81,0.05)', border: '1px solid rgba(200,169,81,0.2)', color: 'var(--accent-secondary)', fontSize: 12, fontWeight: 700, textDecoration: 'none', fontFamily: 'DM Sans,sans-serif', transition: 'all 0.18s' }}
          onMouseEnter={e => (e.currentTarget.style.background = 'rgba(200,169,81,0.1)')}
          onMouseLeave={e => (e.currentTarget.style.background = 'rgba(200,169,81,0.05)')}>
          <svg width="13" height="13" viewBox="0 0 24 24" fill="var(--accent-secondary)"><path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/></svg>
          LinkedIn
        </a>
        <a href={links.naukri} target="_blank" rel="noopener noreferrer" style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 5, padding: '8px 6px', borderRadius: 9, background: 'var(--card)7ED', border: '1px solid #FED7AA', color: '#C2410C', fontSize: 12, fontWeight: 700, textDecoration: 'none', fontFamily: 'DM Sans,sans-serif', transition: 'all 0.18s' }}
          onMouseEnter={e => (e.currentTarget.style.background = 'rgba(217,119,6,0.1)')}
          onMouseLeave={e => (e.currentTarget.style.background = 'var(--card)7ED')}>
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#C2410C" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 7V5a2 2 0 00-2-2h-4a2 2 0 00-2 2v2"/><line x1="12" y1="12" x2="12" y2="16"/><line x1="10" y1="14" x2="14" y2="14"/></svg>
          Naukri
        </a>
        <a href={links.indeed} target="_blank" rel="noopener noreferrer" style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 5, padding: '8px 6px', borderRadius: 9, background: '#F0FDF4', border: '1px solid #BBF7D0', color: '#15803D', fontSize: 12, fontWeight: 700, textDecoration: 'none', fontFamily: 'DM Sans,sans-serif', transition: 'all 0.18s' }}
          onMouseEnter={e => (e.currentTarget.style.background = 'rgba(22,163,74,0.1)')}
          onMouseLeave={e => (e.currentTarget.style.background = '#F0FDF4')}>
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#15803D" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
          Indeed
        </a>
      </div>

      {/* Cover letter button */}
      <button onClick={() => onCopy(job)} style={{ width: '100%', padding: '9px', borderRadius: 10, background: 'linear-gradient(135deg,var(--accent-primary),var(--accent-secondary))', color: 'var(--text-primary)', fontSize: 13, fontWeight: 600, border: 'none', cursor: 'pointer', fontFamily: 'DM Sans,sans-serif', transition: 'all 0.2s' }}>
        ✨ Generate Cover Letter for This Role
      </button>
    </div>
  );
}

export default function AgentPage() {
  const [inputMode, setInputMode] = useState<'upload' | 'paste'>('paste');
  const [file, setFile] = useState<File | null>(null);
  const [resumeText, setResumeText] = useState('');
  const [running, setRunning] = useState(false);
  const [result, setResult] = useState<AgentResult | null>(null);
  const [error, setError] = useState('');
  const [tab, setTab] = useState<Tab>('jobs');
  const [selectedJob, setSelectedJob] = useState<AgentJob | null>(null);
  const [coverCopied, setCoverCopied] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const [authChecked, setAuthChecked] = useState(false);
  const [isGuest, setIsGuest] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setIsGuest(!session);
      setAuthChecked(true);
    });
  }, []);

  // Block guest users immediately
  if (authChecked && isGuest) {
    return (
      <div style={{ background: 'var(--bg)', minHeight: '100vh' }}>
        <DashboardHeader title="Job Agent" subtitle="AI finds your best-fit jobs" />
        <div style={{ maxWidth: 480, margin: '80px auto', padding: '0 24px', textAlign: 'center' }}>
          <div style={{ width: 72, height: 72, borderRadius: 22, background: 'linear-gradient(135deg,var(--accent-primary),var(--accent-secondary))', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 32, margin: '0 auto 20px', boxShadow: '0 8px 24px rgba(200,169,81,0.30)' }}>🤖</div>
          <h2 style={{ fontFamily: 'Syne,sans-serif', fontSize: 24, fontWeight: 800, color: 'var(--text-primary)', marginBottom: 10 }}>Sign in to use Job Agent</h2>
          <p style={{ fontSize: 14, color: 'var(--text-secondary)', lineHeight: 1.7, fontFamily: 'DM Sans,sans-serif', marginBottom: 28 }}>
            Job Agent is available to registered users only. Create a free account to get 1 AI-powered job search.
          </p>
          <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link href="/auth/signup" style={{ display: 'inline-flex', alignItems: 'center', gap: 7, padding: '12px 28px', borderRadius: 12, background: 'var(--accent-primary)', color: 'var(--text-primary)', fontSize: 14, fontWeight: 700, textDecoration: 'none', fontFamily: 'DM Sans,sans-serif', boxShadow: '0 4px 14px rgba(200,169,81,0.28)' }}>
              Create Free Account
            </Link>
            <Link href="/auth/login" style={{ display: 'inline-flex', alignItems: 'center', gap: 7, padding: '12px 28px', borderRadius: 12, background: "var(--card)", color: 'var(--text-primary)', fontSize: 14, fontWeight: 600, textDecoration: 'none', fontFamily: 'DM Sans,sans-serif', border: '1px solid var(--border-subtle)' }}>
              Sign In
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const run = async () => {
    setError(''); setRunning(true); setResult(null); setSelectedJob(null);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      const token = session?.access_token ?? '';
      let res: Response;
      if (inputMode === 'upload' && file) {
        const fd = new FormData();
        fd.append('file', file);
        res = await fetch('/api/agent', { method: 'POST', headers: { authorization: `Bearer ${token}` }, body: fd });
      } else {
        res = await fetch('/api/agent', { method: 'POST', headers: { 'Content-Type': 'application/json', authorization: `Bearer ${token}` }, body: JSON.stringify({ resumeText }) });
      }
      const data = await res.json();
      if (!res.ok) { setError(data.error || 'Agent failed.'); return; }
      setResult(data.result);
      setTab('jobs');
    } catch { setError('Network error. Please try again.'); }
    finally { setRunning(false); }
  };

  const coverForJob = (job: AgentJob) => {
    if (!result) return '';
    return (result.coverLetterTemplate || '')
      .replace(/\[Company\]/g, job.company)
      .replace(/\[Role\]/g, job.title);
  };

  const handleCoverJob = (job: AgentJob) => { setSelectedJob(job); setTab('cover'); };

  const copyCover = () => {
    if (!selectedJob) return;
    navigator.clipboard.writeText(coverForJob(selectedJob));
    setCoverCopied(true);
    setTimeout(() => setCoverCopied(false), 2000);
  };

  return (
    <>
      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
        @keyframes fadeUp { from{opacity:0;transform:translateY(16px)} to{opacity:1;transform:translateY(0)} }
        @keyframes pulse { 0%,100%{opacity:1} 50%{opacity:0.4} }
        .agent-tab { padding: 9px 20px; border-radius: 10px; border: 1.5px solid var(--border-subtle); background: "var(--card)"; color: var(--text-secondary); font-size: 13px; font-weight: 600; cursor: pointer; font-family: 'DM Sans',sans-serif; transition: all 0.18s; }
        .agent-tab.on { background: var(--accent-primary); color: var(--text-primary); border-color: var(--accent-primary); }
        .agent-tab:hover:not(.on) { border-color: var(--accent-primary); color: var(--accent-primary); }
        .run-btn { display:flex; align-items:center; justify-content:center; gap:9px; width:100%; padding:14px; border-radius:12px; background:linear-gradient(135deg,var(--accent-primary),var(--accent-secondary)); color:var(--text-primary); font-size:15px; font-weight:700; border:none; cursor:pointer; font-family:'DM Sans',sans-serif; box-shadow:0 4px 18px rgba(200,169,81,0.32); transition:all 0.2s; }
        .run-btn:hover:not(:disabled) { transform:translateY(-2px); box-shadow:0 8px 28px rgba(200,169,81,0.42); }
        .run-btn:disabled { opacity:0.65; cursor:not-allowed; transform:none; }
        .mode-btn { flex:1; padding:10px; border-radius:10px; border:1.5px solid var(--border-subtle); background: "var(--card)"; color:var(--text-secondary); font-size:13px; font-weight:600; cursor:pointer; font-family:'DM Sans',sans-serif; transition:all 0.18s; }
        .mode-btn.on { background:var(--accent-primary); color:var(--text-primary); border-color:var(--accent-primary); }
        textarea { width:100%; padding:14px; border-radius:12px; border:1.5px solid var(--border-subtle); background:var(--card); color:var(--text-primary); font-size:13px; outline:none; resize:vertical; font-family:'DM Sans',sans-serif; line-height:1.65; box-sizing:border-box; transition:border-color 0.2s; }
        textarea:focus { border-color:var(--accent-primary); box-shadow:0 0 0 3px rgba(200,169,81,0.08); }

        /* ── Responsive layout for Job Agent ── */
        .agent-container {
          max-width: 1200px;
          margin: 0 auto;
          padding: 28px;
          box-sizing: border-box;
        }
        .agent-main-grid {
          display: grid;
          grid-template-columns: 1fr;
          gap: 24px;
          align-items: flex-start;
        }
        @media (min-width: 993px) {
          .agent-main-grid.has-result {
            grid-template-columns: 340px 1fr;
          }
        }
        @media (max-width: 768px) {
          .agent-container {
            padding: 16px 12px;
          }
        }

        .agent-jobs-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 16px;
        }
        @media (max-width: 768px) {
          .agent-jobs-grid {
            grid-template-columns: 1fr;
          }
        }
      `}</style>

      <div style={{ background: 'var(--bg)', minHeight: '100vh' }}>
        <DashboardHeader
          title="Job Search Agent 🤖"
          subtitle="AI agent that finds your best-fit jobs, writes cover letters & builds your strategy"
        />
        <div className="agent-container">
          <div className={`agent-main-grid ${result ? 'has-result' : ''}`} style={{ transition: 'all 0.4s' }}>

            {/* Input Panel */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              {/* Agent intro card */}
              <div style={{ background: 'linear-gradient(135deg,#1e1b4b,var(--accent-primary))', borderRadius: 18, padding: '24px', color: 'var(--text-primary)', animation: 'fadeUp 0.4s ease' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 14 }}>
                  <div style={{ width: 44, height: 44, borderRadius: 14, background: 'rgba(167,139,250,0.25)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22 }}>🤖</div>
                  <div>
                    <p style={{ fontSize: 16, fontWeight: 700, fontFamily: 'Syne,sans-serif', margin: 0 }}>ReshireAI Agent</p>
                    <p style={{ fontSize: 12, color: 'rgba(255,255,255,0.6)', fontFamily: 'DM Sans,sans-serif', margin: 0 }}>Powered by AI</p>
                  </div>
                  <div style={{ marginLeft: 'auto', width: 9, height: 9, borderRadius: '50%', background: '#4ade80', boxShadow: '0 0 0 3px rgba(74,222,128,0.25)', animation: 'pulse 2s infinite' }} />
                </div>
                {[
                  '🔍 Scans your resume deeply',
                  '🎯 Finds 6 best-fit jobs for you',
                  '✉️ Writes personalized cover letters',
                  '📈 Builds your job search strategy',
                ].map(f => (
                  <div key={f} style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 7 }}>
                    <span style={{ fontSize: 13, color: 'rgba(255,255,255,0.85)', fontFamily: 'DM Sans,sans-serif' }}>{f}</span>
                  </div>
                ))}
              </div>

              {/* Input box */}
              <div style={{ background: "var(--card)", border: '1px solid var(--border-subtle)', borderRadius: 18, padding: '22px' }}>
                <p style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em', fontFamily: 'DM Sans,sans-serif', margin: '0 0 12px' }}>Your Resume</p>
                <div style={{ display: 'flex', gap: 8, marginBottom: 14 }}>
                  <button className={`mode-btn ${inputMode === 'paste' ? 'on' : ''}`} onClick={() => setInputMode('paste')}>📝 Paste Text</button>
                  <button className={`mode-btn ${inputMode === 'upload' ? 'on' : ''}`} onClick={() => setInputMode('upload')}>📎 Upload File</button>
                </div>

                {inputMode === 'paste' ? (
                  <textarea value={resumeText} onChange={e => setResumeText(e.target.value)} rows={10}
                    placeholder="Paste your full resume here — work experience, skills, education, projects..." />
                ) : (
                  <div
                    style={{ position: 'relative', border: `2px dashed ${file ? '#16a34a' : 'var(--border)'}`, borderRadius: 12, padding: '28px 20px', textAlign: 'center', cursor: 'pointer', background: file ? 'rgba(22,163,74,0.04)' : 'var(--card)', transition: 'all 0.2s' }}>
                    <input ref={fileRef} type="file" accept=".pdf,.docx,.doc,.txt" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: 0, cursor: 'pointer', zIndex: 10 }}
                      onChange={e => { const f = e.target.files?.[0]; if (f) setFile(f); }} />
                    <p style={{ fontSize: 28, margin: '0 0 8px' }}>{file ? '✅' : '📄'}</p>
                    <p style={{ fontSize: 14, fontWeight: 600, color: file ? '#16a34a' : 'var(--text-secondary)', fontFamily: 'DM Sans,sans-serif', margin: '0 0 4px' }}>
                      {file ? file.name : 'Click to upload resume'}
                    </p>
                    <p style={{ fontSize: 12, color: 'var(--text-muted)', fontFamily: 'DM Sans,sans-serif', margin: 0 }}>PDF, DOCX, TXT · Max 5MB</p>
                  </div>
                )}

                {error && <div style={{ marginTop: 12, padding: '10px 14px', background: 'rgba(220,38,38,0.07)', border: '1px solid rgba(220,38,38,0.2)', borderRadius: 10, color: '#dc2626', fontSize: 13, fontFamily: 'DM Sans,sans-serif' }}>⚠️ {error}</div>}

                <button className="run-btn" style={{ marginTop: 16 }}
                  disabled={running || (inputMode === 'paste' && resumeText.trim().length < 50) || (inputMode === 'upload' && !file)}
                  onClick={run}>
                  {running
                    ? <><div style={{ width: 18, height: 18, border: '2.5px solid rgba(255,255,255,0.3)', borderTopColor: 'var(--text-primary)', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} /> Agent is working...</>
                    : <>🤖 Run Job Search Agent</>}
                </button>
              </div>
            </div>

            {/* Results Panel */}
            {result && (
              <div style={{ animation: 'fadeUp 0.5s ease' }}>
                {/* Profile strip */}
                <div style={{ background: "var(--card)", border: '1px solid var(--border-subtle)', borderRadius: 16, padding: '18px 22px', marginBottom: 18, display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
                  <div style={{ width: 48, height: 48, borderRadius: 14, background: 'linear-gradient(135deg,var(--accent-primary),var(--accent-secondary))', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22, flexShrink: 0 }}>🤖</div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <p style={{ fontSize: 16, fontWeight: 700, color: 'var(--text-primary)', fontFamily: 'Syne,sans-serif', margin: '0 0 2px' }}>
                      {result.detectedRole} · <span style={{ color: 'var(--accent-primary)' }}>{result.careerLevel}</span>
                    </p>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5 }}>
                      {result.topSkills.slice(0, 6).map(s => (
                        <span key={s} style={{ fontSize: 11, fontWeight: 600, color: 'var(--text-secondary)', background: 'var(--bg)', border: '1px solid var(--border-subtle)', borderRadius: 6, padding: '2px 8px', fontFamily: 'DM Sans,sans-serif' }}>{s}</span>
                      ))}
                    </div>
                  </div>
                  <div style={{ fontSize: 20, fontWeight: 800, color: 'var(--accent-primary)', fontFamily: 'Syne,sans-serif', flexShrink: 0 }}>{result.jobs.length} jobs found</div>
                </div>

                {/* Tabs */}
                <div style={{ display: 'flex', gap: 8, marginBottom: 18 }}>
                  {([['jobs', '🎯 Jobs Found'], ['cover', '✉️ Cover Letter'], ['strategy', '📈 Strategy']] as [Tab, string][]).map(([id, label]) => (
                    <button key={id} className={`agent-tab ${tab === id ? 'on' : ''}`} onClick={() => setTab(id)}>{label}</button>
                  ))}
                </div>

                {/* Jobs Tab */}
                {tab === 'jobs' && (
                  <div className="agent-jobs-grid">
                    {result.jobs.map((job, i) => <JobCard key={i} job={job} onCopy={handleCoverJob} />)}
                  </div>
                )}

                {/* Cover Letter Tab */}
                {tab === 'cover' && (
                  <div style={{ background: "var(--card)", border: '1px solid var(--border-subtle)', borderRadius: 16, padding: '24px' }}>
                    {!selectedJob && (
                      <div style={{ textAlign: 'center', padding: '40px 20px' }}>
                        <p style={{ fontSize: 32, margin: '0 0 12px' }}>✉️</p>
                        <p style={{ fontSize: 15, fontWeight: 600, color: 'var(--text-primary)', fontFamily: 'Syne,sans-serif', margin: '0 0 8px' }}>Select a job first</p>
                        <p style={{ fontSize: 13, color: 'var(--text-muted)', fontFamily: 'DM Sans,sans-serif' }}>Click "Generate Cover Letter" on any job card to customize it for that role.</p>
                      </div>
                    )}
                    {selectedJob && (
                      <>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
                          <div>
                            <p style={{ fontSize: 15, fontWeight: 700, color: 'var(--text-primary)', fontFamily: 'Syne,sans-serif', margin: '0 0 2px' }}>{selectedJob.title} at {selectedJob.company}</p>
                            <p style={{ fontSize: 12, color: 'var(--text-muted)', fontFamily: 'DM Sans,sans-serif', margin: 0 }}>Personalized cover letter</p>
                          </div>
                          <button onClick={copyCover} style={{ padding: '9px 18px', borderRadius: 10, background: coverCopied ? '#16a34a' : 'var(--accent-primary)', color: 'var(--text-primary)', fontSize: 13, fontWeight: 600, border: 'none', cursor: 'pointer', fontFamily: 'DM Sans,sans-serif', transition: 'all 0.2s' }}>
                            {coverCopied ? '✅ Copied!' : '📋 Copy'}
                          </button>
                        </div>
                        <div style={{ background: 'var(--card)', border: '1px solid var(--border-subtle)', borderRadius: 12, padding: '20px', whiteSpace: 'pre-wrap', fontSize: 13, color: 'var(--text-primary)', lineHeight: 1.75, fontFamily: 'DM Sans,sans-serif', maxHeight: 500, overflowY: 'auto' }}>
                          {coverForJob(selectedJob)}
                        </div>
                        <p style={{ fontSize: 12, color: 'var(--text-muted)', fontFamily: 'DM Sans,sans-serif', marginTop: 10 }}>💡 Tip: Customize with specific metrics and achievements before sending.</p>
                      </>
                    )}
                  </div>
                )}

                {/* Strategy Tab */}
                {tab === 'strategy' && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                    <div style={{ background: "var(--card)", border: '1px solid var(--border-subtle)', borderRadius: 16, padding: '24px' }}>
                      <p style={{ fontSize: 14, fontWeight: 700, color: 'var(--text-primary)', fontFamily: 'Syne,sans-serif', margin: '0 0 16px' }}>⚡ Quick Wins — Do These Today</p>
                      {result.quickWins.map((w, i) => (
                        <div key={i} style={{ display: 'flex', gap: 12, marginBottom: 12, padding: '12px 16px', background: 'rgba(22,163,74,0.06)', border: '1px solid rgba(22,163,74,0.15)', borderRadius: 12 }}>
                          <div style={{ width: 26, height: 26, borderRadius: '50%', background: 'rgba(22,163,74,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 700, color: '#16a34a', flexShrink: 0, fontFamily: 'Syne,sans-serif' }}>{i + 1}</div>
                          <p style={{ fontSize: 13, color: 'var(--text-primary)', fontFamily: 'DM Sans,sans-serif', lineHeight: 1.55, margin: 0 }}>{w}</p>
                        </div>
                      ))}
                    </div>
                    <div style={{ background: "var(--card)", border: '1px solid var(--border-subtle)', borderRadius: 16, padding: '24px' }}>
                      <p style={{ fontSize: 14, fontWeight: 700, color: 'var(--text-primary)', fontFamily: 'Syne,sans-serif', margin: '0 0 16px' }}>🗺️ Your Job Search Strategy</p>
                      {result.strategy.map((s, i) => (
                        <div key={i} style={{ display: 'flex', gap: 12, marginBottom: 12 }}>
                          <div style={{ width: 26, height: 26, borderRadius: '50%', background: 'rgba(200,169,81,0.1)', border: '1px solid rgba(200,169,81,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 700, color: 'var(--accent-primary)', flexShrink: 0, fontFamily: 'Syne,sans-serif' }}>{i + 1}</div>
                          <p style={{ fontSize: 13, color: 'var(--text-primary)', fontFamily: 'DM Sans,sans-serif', lineHeight: 1.55, margin: 0 }}>{s}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}

