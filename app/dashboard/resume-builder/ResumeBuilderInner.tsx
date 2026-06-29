'use client';
import { useState, useEffect, useRef, useCallback } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { Plus, ClipboardList, Palette, Type, Sparkles, User, FileText, Briefcase, GraduationCap, Wrench, Rocket, Hourglass, Check, AlertTriangle, X, Target, Scissors, TrendingUp, BarChart, ArrowRight, ArrowLeft, Minus, Maximize, Download, HelpCircle } from 'lucide-react';

import { useAuth, useAuthHeader } from '@/lib/auth-context';

interface PersonalInfo { name: string; title: string; email: string; phone: string; location: string; linkedin: string; github: string; website: string; }
interface Experience { id: string; company: string; role: string; startDate: string; endDate: string; current: boolean; location: string; bullets: string[]; }
interface Education { id: string; institution: string; degree: string; field: string; startYear: string; endYear: string; gpa: string; }
interface Project { id: string; name: string; description: string; tech: string; link: string; }
interface ResumeData { personal: PersonalInfo; summary: string; experiences: Experience[]; education: Education[]; skills: string; projects: Project[]; }

const THEMES = [
  { name: 'Indigo', accent: 'var(--accent-primary)', header: 'var(--text-primary)' },
  { name: 'Navy', accent: 'var(--accent-secondary)', header: 'var(--text-primary)' },
  { name: 'Emerald', accent: '#059669', header: '#064e3b' },
  { name: 'Rose', accent: '#e11d48', header: 'var(--text-primary)' },
  { name: 'Amber', accent: '#d97706', header: '#451a03' },
  { name: 'Violet', accent: 'var(--accent-secondary)', header: '#1e1b4b' },
  { name: 'Teal', accent: '#0d9488', header: '#042f2e' },
  { name: 'Slate', accent: 'var(--text-secondary)', header: 'var(--text-primary)' },
];
const FONTS = [
  { name: 'DM Sans', value: "'DM Sans', sans-serif" },
  { name: 'Inter', value: "'Inter', sans-serif" },
  { name: 'Playfair', value: "'Playfair Display', serif" },
  { name: 'Roboto', value: "'Roboto', sans-serif" },
  { name: 'Montserrat', value: "'Montserrat', sans-serif" },
  { name: 'Lato', value: "'Lato', sans-serif" },
];
const HEADER_STYLES = ['dark', 'light', 'gradient', 'minimal', 'colored'] as const;
type HeaderStyle = typeof HEADER_STYLES[number];

const BLANK: ResumeData = {
  personal: { name: '', title: '', email: '', phone: '', location: '', linkedin: '', github: '', website: '' },
  summary: '', experiences: [], education: [], skills: '', projects: [],
};

export default function ResumeBuilderInner() {
  const router = useRouter();
  const params = useSearchParams();
  const resumeId = params.get('id');
  const { session } = useAuth();
  const authHeader = useAuthHeader();

  const [data, setData] = useState<ResumeData>(BLANK);
  const [title, setTitle] = useState('Untitled Resume');
  const [theme, setTheme] = useState(THEMES[0]);
  const [fontObj, setFontObj] = useState(FONTS[0]);
  const [headerStyle, setHeaderStyle] = useState<HeaderStyle>('dark');
  const [zoom, setZoom] = useState(85);
  const [tab, setTab] = useState<'content' | 'design' | 'type' | 'ai'>('content');
  const [activeSection, setActiveSection] = useState<string | null>('personal');
  const [selectedSection, setSelectedSection] = useState<string | null>(null);
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');
  const [loading, setLoading] = useState(!!resumeId);
  const [loadError, setLoadError] = useState('');
  const [fontSize, setFontSize] = useState(13);
  const [lineHeight, setLineHeight] = useState(1.65);
  const [sectionGap, setSectionGap] = useState(22);
  const [showProjects, setShowProjects] = useState(false);
  const [aiLoading, setAiLoading] = useState<string | null>(null);
  const [aiPanel, setAiPanel] = useState(false);
  const [aiQuestion, setAiQuestion] = useState('');
  const [aiAnswer, setAiAnswer] = useState('');
  const [aiStreaming, setAiStreaming] = useState(false);
  const [exporting, setExporting] = useState(false);
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // ── Load resume ──────────────────────────────────────────────────────────
  useEffect(() => {
    if (!resumeId || !authHeader) { setLoading(false); return; }
    fetch(`/api/resume/${resumeId}`, { headers: { authorization: authHeader } })
      .then(r => r.json())
      .then(({ resume }) => {
        if (!resume) { setLoadError('Resume not found'); return; }
        setTitle(resume.title);
        const d = resume.data ?? {};
        setData({
          personal: {
            name: d.personalInfo?.name ?? d.personal?.name ?? '',
            title: d.personal?.title ?? '',
            email: d.personalInfo?.email ?? d.personal?.email ?? '',
            phone: d.personalInfo?.phone ?? d.personal?.phone ?? '',
            location: d.personalInfo?.location ?? d.personal?.location ?? '',
            linkedin: d.personal?.linkedin ?? '',
            github: d.personal?.github ?? '',
            website: d.personal?.website ?? '',
          },
          summary: d.summary ?? '',
          experiences: (d.experience ?? d.experiences ?? []).map((e: any) => ({
            id: e.id ?? String(Date.now() + Math.random()),
            company: e.company ?? '',
            role: e.role ?? e.position ?? '',
            startDate: e.startDate ?? '',
            endDate: e.endDate ?? '',
            current: e.current ?? false,
            location: e.location ?? '',
            bullets: Array.isArray(e.bullets) ? e.bullets : [],
          })),
          education: (d.education ?? []).map((e: any) => ({
            id: e.id ?? String(Date.now() + Math.random()),
            institution: e.institution ?? '',
            degree: e.degree ?? '',
            field: e.field ?? '',
            startYear: e.startYear ?? '',
            endYear: e.endYear ?? '',
            gpa: e.gpa ?? '',
          })),
          skills: Array.isArray(d.skills) ? d.skills.join(', ') : (d.skills ?? ''),
          projects: (d.projects ?? []).map((p: any) => ({
            id: p.id ?? String(Date.now() + Math.random()),
            name: p.name ?? '',
            description: p.description ?? '',
            tech: Array.isArray(p.technologies) ? p.technologies.join(', ') : (p.tech ?? ''),
            link: p.url ?? p.link ?? '',
          })),
        });
        const saved = THEMES.find(t => t.name === d.theme);
        if (saved) setTheme(saved);
        const savedFont = FONTS.find(f => f.name === d.font);
        if (savedFont) setFontObj(savedFont);
        if (d.fontSize) setFontSize(d.fontSize);
        if (d.lineHeight) setLineHeight(d.lineHeight);
        if (d.sectionGap) setSectionGap(d.sectionGap);
        if (d.headerStyle) setHeaderStyle(d.headerStyle);
      })
      .catch(() => setLoadError('Failed to load resume'))
      .finally(() => setLoading(false));
  }, [resumeId, authHeader]);

  // ── Auto-save ─────────────────────────────────────────────────────────────
  const autoSave = useCallback((nextData: ResumeData, nextTitle: string) => {
    if (!authHeader) return;
    if (saveTimer.current) clearTimeout(saveTimer.current);
    setSaveStatus('saving');
    saveTimer.current = setTimeout(async () => {
      try {
        const payload = {
          title: nextTitle,
          data: {
            personalInfo: {
              name: nextData.personal.name,
              email: nextData.personal.email,
              phone: nextData.personal.phone,
              location: nextData.personal.location,
              linkedin: nextData.personal.linkedin,
              github: nextData.personal.github,
              website: nextData.personal.website,
              title: nextData.personal.title,
            },
            summary: nextData.summary,
            experience: nextData.experiences,
            education: nextData.education,
            skills: nextData.skills.split(',').map(s => s.trim()).filter(Boolean),
            projects: nextData.projects.map(p => ({
              id: p.id,
              name: p.name,
              description: p.description,
              technologies: p.tech.split(',').map(s => s.trim()).filter(Boolean),
              url: p.link,
            })),
            theme: theme.name,
            font: fontObj.name,
            fontSize,
            lineHeight,
            sectionGap,
            headerStyle,
          }
        };
        if (resumeId) {
          await fetch(`/api/resume/${resumeId}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json', authorization: authHeader },
            body: JSON.stringify(payload),
          });
        } else {
          const r1 = await fetch('/api/resume', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', authorization: authHeader },
            body: JSON.stringify({ title: nextTitle, template: 'modern' }),
          });
          const { resume } = await r1.json();
          if (resume?.id) {
            await fetch(`/api/resume/${resume.id}`, {
              method: 'PUT',
              headers: { 'Content-Type': 'application/json', authorization: authHeader },
              body: JSON.stringify(payload),
            });
            router.replace(`/dashboard/resume-builder?id=${resume.id}`, { scroll: false });
          }
        }
        setSaveStatus('saved');
        setTimeout(() => setSaveStatus('idle'), 2000);
      } catch { setSaveStatus('error'); }
    }, 1200);
  }, [authHeader, resumeId, theme.name, router]);

  const update = useCallback((fn: (d: ResumeData) => ResumeData) => {
    setData(prev => { const next = fn(prev); autoSave(next, title); return next; });
  }, [autoSave, title]);

  const updateTitle = (t: string) => { setTitle(t); autoSave(data, t); };

  // ── AI ────────────────────────────────────────────────────────────────────
  const aiCall = async (action: string, body: Record<string, unknown>) => {
    if (!authHeader) return null;
    setAiLoading(action);
    try {
      const r = await fetch('/api/ai-generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', authorization: authHeader },
        body: JSON.stringify({ action, ...body }),
      });
      return (await r.json()).result ?? null;
    } catch { return null; }
    finally { setAiLoading(null); }
  };

  const rewriteSummary = async () => {
    const r = await aiCall('summary', {
      name: data.personal.name || 'Professional',
      role: data.personal.title || 'Software Engineer',
      skills: data.skills.split(',').slice(0, 6),
      yearsOfExperience: Math.max(data.experiences.length * 2, 3),
    });
    if (r) update(d => ({ ...d, summary: r }));
  };

  const rewriteBullet = async (expId: string, idx: number, bullet: string) => {
    const exp = data.experiences.find(e => e.id === expId);
    const r = await aiCall('rewrite', { bullet, role: exp?.role || 'professional' });
    if (r) update(d => ({
      ...d, experiences: d.experiences.map(e =>
        e.id === expId ? { ...e, bullets: e.bullets.map((b, i) => i === idx ? r : b) } : e
      )
    }));
  };

  const generateBullets = async (expId: string) => {
    const exp = data.experiences.find(e => e.id === expId);
    if (!exp?.company || !exp?.role) return;
    const r = await aiCall('bullets', { role: exp.role, company: exp.company, context: '' });
    if (Array.isArray(r)) update(d => ({
      ...d, experiences: d.experiences.map(e =>
        e.id === expId ? { ...e, bullets: r } : e
      )
    }));
  };

  const askAI = async () => {
    if (!aiQuestion.trim() || !authHeader) return;
    setAiStreaming(true); setAiAnswer('');
    try {
      const r = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', authorization: authHeader },
        body: JSON.stringify({
          messages: [{ role: 'user', content: aiQuestion }],
          resumeContext: `Name:${data.personal.name},Title:${data.personal.title},Skills:${data.skills}`,
        }),
      });
      if (!r.body) return;
      const reader = r.body.getReader(); const dec = new TextDecoder(); let acc = '';
      while (true) {
        const { done, value } = await reader.read(); if (done) break;
        for (const line of dec.decode(value).split('\n')) {
          if (line.startsWith('data: ') && line.slice(6) !== '[DONE]') {
            try { const { delta } = JSON.parse(line.slice(6)); if (delta) { acc += delta; setAiAnswer(acc); } } catch { }
          }
        }
      }
    } catch { }
    setAiStreaming(false);
  };

  // ── CRUD helpers ──────────────────────────────────────────────────────────
  const addExp = () => update(d => ({ ...d, experiences: [...d.experiences, { id: String(Date.now()), company: '', role: '', startDate: '', endDate: '', current: false, location: '', bullets: [''] }] }));
  const removeExp = (id: string) => update(d => ({ ...d, experiences: d.experiences.filter(e => e.id !== id) }));
  const updateExp = (id: string, f: string, v: unknown) => update(d => ({ ...d, experiences: d.experiences.map(e => e.id === id ? { ...e, [f]: v } : e) }));
  const addBullet = (id: string) => update(d => ({ ...d, experiences: d.experiences.map(e => e.id === id ? { ...e, bullets: [...e.bullets, ''] } : e) }));
  const updateBullet = (id: string, idx: number, v: string) => update(d => ({ ...d, experiences: d.experiences.map(e => e.id === id ? { ...e, bullets: e.bullets.map((b, i) => i === idx ? v : b) } : e) }));
  const removeBullet = (id: string, idx: number) => update(d => ({ ...d, experiences: d.experiences.map(e => e.id === id ? { ...e, bullets: e.bullets.filter((_, i) => i !== idx) } : e) }));
  const addEdu = () => update(d => ({ ...d, education: [...d.education, { id: String(Date.now()), institution: '', degree: '', field: '', startYear: '', endYear: '', gpa: '' }] }));
  const removeEdu = (id: string) => update(d => ({ ...d, education: d.education.filter(e => e.id !== id) }));
  const updateEdu = (id: string, f: string, v: string) => update(d => ({ ...d, education: d.education.map(e => e.id === id ? { ...e, [f]: v } : e) }));
  const addProject = () => update(d => ({ ...d, projects: [...d.projects, { id: String(Date.now()), name: '', description: '', tech: '', link: '' }] }));
  const removeProject = (id: string) => update(d => ({ ...d, projects: d.projects.filter(p => p.id !== id) }));
  const updateProject = (id: string, f: string, v: string) => update(d => ({ ...d, projects: d.projects.map(p => p.id === id ? { ...p, [f]: v } : p) }));

  // ── Header rendering ──────────────────────────────────────────────────────
  const hdrBg = headerStyle === 'light' ? 'var(--card)' : headerStyle === 'gradient' ? `linear-gradient(135deg,${theme.header},${theme.accent})` : headerStyle === 'minimal' ? 'var(--text-primary)' : headerStyle === 'colored' ? theme.accent : theme.header;
  const hdrText = (headerStyle === 'light' || headerStyle === 'minimal') ? 'var(--text-primary)' : 'var(--text-primary)';
  const hdrSub = (headerStyle === 'light' || headerStyle === 'minimal') ? 'var(--text-secondary)' : 'rgba(255,255,255,0.70)';
  const hdrLink = (headerStyle === 'light' || headerStyle === 'minimal') ? theme.accent : 'rgba(255,255,255,0.55)';

  if (loading) return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh', background: '#0f0e17' }}>
      <div style={{ textAlign: 'center' }}>
        <div style={{ width: 40, height: 40, border: '3px solid rgba(200,169,81,0.2)', borderTopColor: 'var(--accent-primary)', borderRadius: '50%', animation: 'spin 0.8s linear infinite', margin: '0 auto 16px' }} />
        <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
        <p style={{ color: 'rgba(34,36,38,0.5)', fontFamily: 'DM Sans,sans-serif', fontSize: 14 }}>Loading resume...</p>
      </div>
    </div>
  );

  if (loadError) return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh', background: '#0f0e17' }}>
      <div style={{ textAlign: 'center' }}>
        <p style={{ color: '#f87171', fontFamily: 'DM Sans,sans-serif', fontSize: 16, marginBottom: 16 }}>{loadError}</p>
        <button onClick={() => router.push('/dashboard/resumes')} style={{ padding: '10px 20px', borderRadius: 10, background: 'var(--accent-primary)', color: 'var(--text-primary)', border: 'none', cursor: 'pointer', fontFamily: 'DM Sans,sans-serif', fontWeight: 600 }}>
          <ArrowLeft size={12} style={{ display: 'inline', marginRight: 6, verticalAlign: 'text-bottom' }} /> Back to Resumes
        </button>
      </div>
    </div>
  );

  return (
    <>
      <style>{`
        @keyframes spin    { to { transform: rotate(360deg); } }
        @keyframes fadeIn  { from{opacity:0;transform:translateY(6px)}  to{opacity:1;transform:translateY(0)} }
        @keyframes slideIn { from{opacity:0;transform:translateX(14px)} to{opacity:1;transform:translateX(0)} }
        * { box-sizing: border-box; }
        .ps::-webkit-scrollbar { width:3px; } .ps::-webkit-scrollbar-thumb { background:rgba(255,255,255,0.12); border-radius:99px; }
        .ctab { width:44px; height:44px; border-radius:12px; display:flex; flex-direction:column; align-items:center; justify-content:center; gap:3px; cursor:pointer; border:1px solid transparent; transition:all 0.18s; }
        .ctab:hover { background:rgba(255,255,255,0.06); } .ctab.on { background:rgba(200,169,81,0.22); border-color:rgba(200,169,81,0.38); }
        .ctab span { font-size:18px; line-height:1; } .ctab p { font-size:9px; color:rgba(255,255,255,0.35); font-family:'DM Sans',sans-serif; font-weight:600; margin:0; } .ctab.on p { color:rgba(167,139,250,0.9); }
        .di { width:100%; padding:9px 11px; border-radius:8px; border:1px solid rgba(255,255,255,0.10); background:rgba(255,255,255,0.05); color:var(--text-primary); font-size:13px; outline:none; box-sizing:border-box; font-family:'DM Sans',sans-serif; transition:border-color 0.18s; }
        .di:focus { border-color:rgba(200,169,81,0.55); background:rgba(200,169,81,0.07); } .di::placeholder { color:rgba(255,255,255,0.22); }
        .dlbl { display:block; font-size:10px; font-weight:700; color:rgba(255,255,255,0.38); margin-bottom:5px; font-family:'DM Sans',sans-serif; text-transform:uppercase; letter-spacing:0.08em; }
        .dsec { font-size:11px; font-weight:700; color:rgba(255,255,255,0.45); text-transform:uppercase; letter-spacing:0.10em; font-family:'DM Sans',sans-serif; padding-bottom:7px; border-bottom:1px solid rgba(255,255,255,0.06); margin-bottom:12px; }
        .abtn { display:flex; align-items:center; justify-content:center; gap:7px; width:100%; padding:11px; border-radius:10px; background:linear-gradient(135deg,var(--accent-primary),var(--accent-secondary)); color:var(--text-primary); font-size:13px; font-weight:700; border:none; cursor:pointer; font-family:'DM Sans',sans-serif; box-shadow:0 4px 14px rgba(200,169,81,0.25); transition:all 0.2s; }
        .abtn:hover:not(:disabled) { transform:translateY(-1px); box-shadow:0 8px 22px rgba(200,169,81,0.38); } .abtn:disabled { opacity:0.55; cursor:not-allowed; }
        .gbtn { background:rgba(255,255,255,0.07); box-shadow:none; justify-content:flex-start; } .gbtn:hover:not(:disabled) { background:rgba(255,255,255,0.11); transform:none; box-shadow:none; }
        .ecard { background:rgba(255,255,255,0.04); border:1px solid rgba(255,255,255,0.08); border-radius:12px; padding:13px; margin-bottom:10px; transition:border-color 0.18s; } .ecard:hover { border-color:rgba(200,169,81,0.28); }
        .thd { width:28px; height:28px; border-radius:50%; cursor:pointer; border:2px solid transparent; display:flex; align-items:center; justify-content:center; transition:all 0.15s; } .thd:hover { transform:scale(1.15); } .thd.on { border-color:var(--text-primary); transform:scale(1.18); }
        .fopt { padding:8px 12px; border-radius:8px; border:1px solid rgba(255,255,255,0.08); background:rgba(255,255,255,0.04); color:rgba(255,255,255,0.7); cursor:pointer; width:100%; text-align:left; font-size:13px; margin-bottom:6px; transition:all 0.15s; } .fopt:hover { border-color:rgba(200,169,81,0.4); } .fopt.on { border-color:rgba(200,169,81,0.65); background:rgba(200,169,81,0.12); color:var(--text-primary); }
        .slr { display:flex; align-items:center; gap:10px; } .slr input[type=range] { flex:1; height:4px; -webkit-appearance:none; background:rgba(255,255,255,0.12); border-radius:99px; outline:none; cursor:pointer; } .slr input[type=range]::-webkit-slider-thumb { -webkit-appearance:none; width:14px; height:14px; border-radius:50%; background:var(--accent-primary); cursor:pointer; box-shadow:0 0 0 3px rgba(200,169,81,0.2); }
        .slv { font-size:12px; color:rgba(255,255,255,0.42); min-width:32px; text-align:right; font-family:'DM Sans',sans-serif; }
        .hso { flex:1; padding:8px 4px; border-radius:8px; border:1px solid rgba(255,255,255,0.08); background:rgba(255,255,255,0.04); color:rgba(34,36,38,0.5); cursor:pointer; font-size:11px; font-weight:600; text-align:center; font-family:'DM Sans',sans-serif; transition:all 0.15s; text-transform:capitalize; } .hso:hover { border-color:rgba(200,169,81,0.35); } .hso.on { border-color:rgba(200,169,81,0.65); background:rgba(200,169,81,0.14); color:var(--text-primary); }
        .zbtn { width:28px; height:28px; border-radius:7px; background:transparent; border:none; color:rgba(255,255,255,0.55); cursor:pointer; font-size:17px; display:flex; align-items:center; justify-content:center; transition:all 0.15s; } .zbtn:hover { background:rgba(255,255,255,0.08); color:var(--text-primary); }
        .csec { border-radius:6px; transition:outline 0.12s; cursor:pointer; } .csec:hover { outline:2px solid rgba(200,169,81,0.35); outline-offset:3px; } .csec.sel { outline:2px solid var(--accent-primary); outline-offset:3px; }
        .aita { width:100%; padding:10px 13px; border-radius:10px; border:1px solid rgba(255,255,255,0.10); background:rgba(255,255,255,0.05); color:var(--text-primary); font-size:13px; outline:none; resize:none; font-family:'DM Sans',sans-serif; box-sizing:border-box; line-height:1.6; } .aita:focus { border-color:rgba(200,169,81,0.5); } .aita::placeholder { color:rgba(255,255,255,0.22); }
        @media print { body>*{display:none!important} #resume-print{display:block!important;position:fixed;inset:0;width:100vw} #resume-print *{-webkit-print-color-adjust:exact;print-color-adjust:exact} }
      `}</style>

      <div style={{ display: 'flex', height: '100vh', background: '#0f0e17', overflow: 'hidden', fontFamily: fontObj.value }}>

        {/* ── Icon rail ── */}
        <aside style={{ width: 60, background: '#12111e', borderRight: '1px solid rgba(255,255,255,0.06)', display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '14px 0', gap: 4, flexShrink: 0 }}>
          <div style={{ width: 34, height: 34, borderRadius: 10, background: 'linear-gradient(135deg,var(--accent-primary),var(--accent-muted))', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 14, boxShadow: '0 4px 12px rgba(200,169,81,0.38)', flexShrink: 0 }}>
            <svg width="15" height="15" viewBox="0 0 24 24" fill="var(--text-primary)"><path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" /></svg>
          </div>
          <div style={{ width: '65%', height: 1, background: 'rgba(255,255,255,0.06)', marginBottom: 8 }} />
          {[
            { id: 'content', icon: <ClipboardList size={18} />, label: 'Edit' },
            { id: 'design', icon: <Palette size={18} />, label: 'Style' },
            { id: 'type', icon: <Type size={18} />, label: 'Font' },
            { id: 'ai', icon: <Sparkles size={18} />, label: 'AI' },
          ].map(t => (
            <div key={t.id} className={`ctab ${tab === t.id ? 'on' : ''}`} onClick={() => setTab(t.id as any)}>
              <span>{t.icon}</span><p>{t.label}</p>
            </div>
          ))}
          <div style={{ flex: 1 }} />
          <div
            title={saveStatus === 'saved' ? 'Saved' : saveStatus === 'saving' ? 'Saving…' : saveStatus === 'error' ? 'Error' : ''}
            style={{
              width: 8, height: 8, borderRadius: '50%', marginBottom: 14, transition: 'background 0.3s',
              background: saveStatus === 'saved' ? '#34d399' : saveStatus === 'saving' ? '#fbbf24' : saveStatus === 'error' ? '#f87171' : 'rgba(255,255,255,0.14)',
              boxShadow: saveStatus === 'saved' ? '0 0 0 3px rgba(52,211,153,0.2)' : undefined,
            }} />
        </aside>

        {/* ── Left panel ── */}
        <aside style={{ width: 300, background: '#12111e', borderRight: '1px solid rgba(255,255,255,0.06)', display: 'flex', flexDirection: 'column', overflow: 'hidden', flexShrink: 0 }}>
          <div style={{ padding: '14px 16px 10px', borderBottom: '1px solid rgba(255,255,255,0.06)', flexShrink: 0 }}>
            <input value={title} onChange={e => updateTitle(e.target.value)} placeholder="Resume title…"
              style={{ width: '100%', fontSize: 14, fontWeight: 700, background: 'transparent', border: 'none', outline: 'none', color: 'var(--text-primary)', fontFamily: 'Syne,sans-serif', padding: '3px 0' }} />
            <p style={{ fontSize: 11, color: 'rgba(255,255,255,0.28)', fontFamily: 'DM Sans,sans-serif', margin: '2px 0 0' }}>
              {saveStatus === 'saving' ? <><Hourglass size={11} style={{ display: 'inline', marginRight: 4, verticalAlign: 'text-bottom' }} /> Saving…</> : saveStatus === 'saved' ? <><Check size={11} style={{ display: 'inline', marginRight: 4, verticalAlign: 'text-bottom' }} /> Saved</> : saveStatus === 'error' ? <><AlertTriangle size={11} style={{ display: 'inline', marginRight: 4, verticalAlign: 'text-bottom' }} /> Error</> : 'Auto-saves as you type'}
            </p>
          </div>

          <div className="ps" style={{ flex: 1, overflowY: 'auto', padding: '14px 14px 28px' }}>

            {/* ── CONTENT ── */}
            {tab === 'content' && (
              <div style={{ animation: 'slideIn 0.18s ease' }}>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5, marginBottom: 14 }}>
                  {[
                    { id: 'personal', label: <><User size={12} style={{ display: 'inline', marginRight: 4, verticalAlign: 'text-bottom' }} /> Personal</> },
                    { id: 'summary', label: <><FileText size={12} style={{ display: 'inline', marginRight: 4, verticalAlign: 'text-bottom' }} /> Summary</> },
                    { id: 'exp', label: <><Briefcase size={12} style={{ display: 'inline', marginRight: 4, verticalAlign: 'text-bottom' }} /> Experience</> },
                    { id: 'edu', label: <><GraduationCap size={12} style={{ display: 'inline', marginRight: 4, verticalAlign: 'text-bottom' }} /> Education</> },
                    { id: 'skills', label: <><Wrench size={12} style={{ display: 'inline', marginRight: 4, verticalAlign: 'text-bottom' }} /> Skills</> },
                    { id: 'projects', label: <><Rocket size={12} style={{ display: 'inline', marginRight: 4, verticalAlign: 'text-bottom' }} /> Projects</> },
                  ].map(s => (
                    <button key={s.id} onClick={() => setActiveSection(activeSection === s.id ? null : s.id)}
                      style={{ padding: '5px 11px', borderRadius: 8, border: `1px solid ${activeSection === s.id ? 'rgba(200,169,81,0.5)' : 'rgba(255,255,255,0.08)'}`, background: activeSection === s.id ? 'rgba(200,169,81,0.14)' : 'rgba(255,255,255,0.04)', color: activeSection === s.id ? 'var(--accent-bright)' : 'rgba(255,255,255,0.55)', fontSize: 11, fontWeight: 600, cursor: 'pointer', fontFamily: 'DM Sans,sans-serif', transition: 'all 0.15s' }}>
                      {s.label}
                    </button>
                  ))}
                </div>

                {activeSection === 'personal' && (
                  <div style={{ animation: 'fadeIn 0.18s ease' }}>
                    <p className="dsec">Personal Information</p>
                    <div style={{ display: 'grid', gap: 9 }}>
                      {[{ f: 'name', ph: 'Full Name' }, { f: 'title', ph: 'Job Title / Headline' }].map(fi => (
                        <div key={fi.f}><label className="dlbl">{fi.ph}</label>
                          <input className="di" value={(data.personal as any)[fi.f]} onChange={e => update(d => ({ ...d, personal: { ...d.personal, [fi.f]: e.target.value } }))} placeholder={fi.ph} /></div>
                      ))}
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                        {[{ f: 'email', ph: 'Email' }, { f: 'phone', ph: 'Phone' }, { f: 'location', ph: 'Location' }, { f: 'linkedin', ph: 'LinkedIn' }, { f: 'github', ph: 'GitHub' }, { f: 'website', ph: 'Website' }].map(fi => (
                          <div key={fi.f}><label className="dlbl">{fi.ph}</label>
                            <input className="di" value={(data.personal as any)[fi.f]} onChange={e => update(d => ({ ...d, personal: { ...d.personal, [fi.f]: e.target.value } }))} placeholder={fi.ph} style={{ padding: '8px 10px', fontSize: 12 }} /></div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {activeSection === 'summary' && (
                  <div style={{ animation: 'fadeIn 0.18s ease' }}>
                    <p className="dsec">Professional Summary</p>
                    <textarea className="di" value={data.summary} onChange={e => update(d => ({ ...d, summary: e.target.value }))} rows={5} placeholder="2-3 lines about your experience and value..." style={{ resize: 'vertical', lineHeight: 1.65 }} />
                    <button onClick={rewriteSummary} disabled={aiLoading === 'summary'} className="abtn" style={{ marginTop: 10 }}>
                      {aiLoading === 'summary' ? <><span className="ai-thinking"><span></span><span></span><span></span></span>&nbsp;Writing...</> : <><Sparkles size={14} style={{ display: 'inline', marginRight: 4, verticalAlign: 'text-bottom' }} /> Rewrite with AI</>}
                    </button>
                  </div>
                )}

                {activeSection === 'exp' && (
                  <div style={{ animation: 'fadeIn 0.18s ease' }}>
                    <p className="dsec">Work Experience</p>
                    {data.experiences.length === 0 && <p style={{ textAlign: 'center', color: 'rgba(255,255,255,0.3)', fontSize: 13, fontFamily: 'DM Sans,sans-serif', padding: '20px 0' }}>No experience yet</p>}
                    {data.experiences.map((exp, ei) => (
                      <div key={exp.id} className="ecard">
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                          <span style={{ fontSize: 12, fontWeight: 700, color: 'rgba(255,255,255,0.7)', fontFamily: 'DM Sans,sans-serif' }}>{exp.company || exp.role || `Job ${ei + 1}`}</span>
                          <button onClick={() => removeExp(exp.id)} style={{ fontSize: 11, color: '#f87171', background: 'rgba(220,38,38,0.1)', border: '1px solid rgba(220,38,38,0.2)', borderRadius: 6, padding: '3px 8px', cursor: 'pointer' }}><X size={12} /></button>
                        </div>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 7, marginBottom: 9 }}>
                          {[{ f: 'company', ph: 'Company', col: '1/-1' }, { f: 'role', ph: 'Job Title', col: '1/-1' }, { f: 'location', ph: 'Location', col: '1/-1' }, { f: 'startDate', ph: 'Start', col: '' }, { f: 'endDate', ph: 'End', col: '' }].map(fi => (
                            <div key={fi.f} style={{ gridColumn: fi.col || 'auto' }}>
                              <label className="dlbl">{fi.ph}</label>
                              <input className="di" value={(exp as any)[fi.f]} onChange={e => updateExp(exp.id, fi.f, e.target.value)} placeholder={fi.ph} style={{ padding: '8px 10px', fontSize: 12 }} />
                            </div>
                          ))}
                        </div>
                        <label style={{ display: 'flex', alignItems: 'center', gap: 7, marginBottom: 10, cursor: 'pointer', fontSize: 12, color: 'rgba(34,36,38,0.5)', fontFamily: 'DM Sans,sans-serif' }}>
                          <input type="checkbox" checked={exp.current} onChange={e => updateExp(exp.id, 'current', e.target.checked)} style={{ accentColor: 'var(--accent-primary)' }} />Currently working here
                        </label>
                        <label className="dlbl">Achievements</label>
                        {exp.bullets.map((b, bi) => (
                          <div key={bi} style={{ display: 'flex', gap: 5, marginBottom: 6, alignItems: 'center' }}>
                            <input className="di" value={b} onChange={e => updateBullet(exp.id, bi, e.target.value)} placeholder="Led project that improved X by Y%..." style={{ flex: 1, padding: '7px 10px', fontSize: 12 }} />
                            <button onClick={() => rewriteBullet(exp.id, bi, b)} disabled={aiLoading === `${exp.id}-${bi}` || !b.trim()} style={{ width: 30, height: 30, borderRadius: 7, border: '1px solid rgba(200,169,81,0.3)', background: 'rgba(200,169,81,0.1)', color: 'var(--accent-muted)', cursor: 'pointer', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12 }} title="AI Rewrite">
                              {aiLoading === `${exp.id}-${bi}` ? <span className="ai-thinking"><span></span><span></span><span></span></span> : <Sparkles size={18} />}
                            </button>
                            {exp.bullets.length > 1 && <button onClick={() => removeBullet(exp.id, bi)} style={{ width: 30, height: 30, borderRadius: 7, border: '1px solid rgba(220,38,38,0.2)', background: 'rgba(220,38,38,0.08)', color: '#f87171', cursor: 'pointer', flexShrink: 0, fontSize: 13 }}><X size={12} /></button>}
                          </div>
                        ))}
                        <div style={{ display: 'flex', gap: 12, marginTop: 4 }}>
                          <button onClick={() => addBullet(exp.id)} style={{ fontSize: 12, color: 'rgba(167,139,250,0.85)', background: 'none', border: 'none', cursor: 'pointer', fontFamily: 'DM Sans,sans-serif', padding: 0 }}>+ Bullet</button>
                          <button onClick={() => generateBullets(exp.id)} disabled={!exp.company || !exp.role || !!aiLoading} style={{ fontSize: 12, color: 'rgba(167,139,250,0.85)', background: 'none', border: 'none', cursor: 'pointer', fontFamily: 'DM Sans,sans-serif', padding: 0, opacity: (!exp.company || !exp.role) ? 0.4 : 1 }}><Sparkles size={12} style={{ display: 'inline', marginRight: 4, verticalAlign: 'text-bottom' }} /> Generate</button>
                        </div>
                      </div>
                    ))}
                    <button onClick={addExp} style={{ width: '100%', padding: '10px', borderRadius: 10, border: '1px dashed rgba(255,255,255,0.14)', background: 'transparent', color: 'rgba(255,255,255,0.45)', fontSize: 13, fontWeight: 600, cursor: 'pointer', fontFamily: 'DM Sans,sans-serif', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, marginTop: 4 }}>+ Add Experience</button>
                  </div>
                )}

                {activeSection === 'edu' && (
                  <div style={{ animation: 'fadeIn 0.18s ease' }}>
                    <p className="dsec">Education</p>
                    {data.education.map((edu, ei) => (
                      <div key={edu.id} className="ecard">
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 9 }}>
                          <span style={{ fontSize: 12, fontWeight: 700, color: 'rgba(255,255,255,0.7)', fontFamily: 'DM Sans,sans-serif' }}>{edu.institution || `Education ${ei + 1}`}</span>
                          <button onClick={() => removeEdu(edu.id)} style={{ fontSize: 11, color: '#f87171', background: 'rgba(220,38,38,0.1)', border: '1px solid rgba(220,38,38,0.2)', borderRadius: 6, padding: '3px 8px', cursor: 'pointer' }}><X size={12} /></button>
                        </div>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 7 }}>
                          <div style={{ gridColumn: '1/-1' }}><label className="dlbl">Institution</label><input className="di" value={edu.institution} onChange={e => updateEdu(edu.id, 'institution', e.target.value)} placeholder="University" /></div>
                          {[{ f: 'degree', ph: 'Degree' }, { f: 'field', ph: 'Field' }, { f: 'startYear', ph: 'From' }, { f: 'endYear', ph: 'To' }, { f: 'gpa', ph: 'GPA' }].map(fi => (
                            <div key={fi.f}><label className="dlbl">{fi.ph}</label><input className="di" value={(edu as any)[fi.f]} onChange={e => updateEdu(edu.id, fi.f, e.target.value)} placeholder={fi.ph} style={{ padding: '8px 10px', fontSize: 12 }} /></div>
                          ))}
                        </div>
                      </div>
                    ))}
                    <button onClick={addEdu} style={{ width: '100%', padding: '10px', borderRadius: 10, border: '1px dashed rgba(255,255,255,0.14)', background: 'transparent', color: 'rgba(255,255,255,0.45)', fontSize: 13, fontWeight: 600, cursor: 'pointer', fontFamily: 'DM Sans,sans-serif', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>+ Add Education</button>
                  </div>
                )}

                {activeSection === 'skills' && (
                  <div style={{ animation: 'fadeIn 0.18s ease' }}>
                    <p className="dsec">Skills</p>
                    <label className="dlbl">Comma-separated</label>
                    <textarea className="di" value={data.skills} onChange={e => update(d => ({ ...d, skills: e.target.value }))} rows={4} placeholder="React, TypeScript, AWS..." style={{ resize: 'vertical', lineHeight: 1.6 }} />
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5, marginTop: 10 }}>
                      {data.skills.split(',').filter(s => s.trim()).map((s, i) => (
                        <span key={i} style={{ padding: '3px 10px', background: `${theme.accent}18`, border: `1px solid ${theme.accent}30`, borderRadius: 99, fontSize: 11, color: theme.accent, fontFamily: 'DM Sans,sans-serif', fontWeight: 600 }}>{s.trim()}</span>
                      ))}
                    </div>
                  </div>
                )}

                {activeSection === 'projects' && (
                  <div style={{ animation: 'fadeIn 0.18s ease' }}>
                    <p className="dsec">Projects</p>
                    {data.projects.map((proj, pi) => (
                      <div key={proj.id} className="ecard">
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 9 }}>
                          <span style={{ fontSize: 12, fontWeight: 700, color: 'rgba(255,255,255,0.7)', fontFamily: 'DM Sans,sans-serif' }}>{proj.name || `Project ${pi + 1}`}</span>
                          <button onClick={() => removeProject(proj.id)} style={{ fontSize: 11, color: '#f87171', background: 'rgba(220,38,38,0.1)', border: '1px solid rgba(220,38,38,0.2)', borderRadius: 6, padding: '3px 8px', cursor: 'pointer' }}><X size={12} /></button>
                        </div>
                        {[{ f: 'name', ph: 'Project Name' }, { f: 'description', ph: 'What did you build?' }, { f: 'tech', ph: 'Tech stack' }, { f: 'link', ph: 'github.com/...' }].map(fi => (
                          <div key={fi.f} style={{ marginBottom: 7 }}><label className="dlbl">{fi.ph}</label><input className="di" value={(proj as any)[fi.f]} onChange={e => updateProject(proj.id, fi.f, e.target.value)} placeholder={fi.ph} style={{ padding: '8px 10px', fontSize: 12 }} /></div>
                        ))}
                      </div>
                    ))}
                    <button onClick={addProject} style={{ width: '100%', padding: '10px', borderRadius: 10, border: '1px dashed rgba(255,255,255,0.14)', background: 'transparent', color: 'rgba(255,255,255,0.45)', fontSize: 13, fontWeight: 600, cursor: 'pointer', fontFamily: 'DM Sans,sans-serif', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>+ Add Project</button>
                  </div>
                )}
              </div>
            )}

            {/* ── DESIGN ── */}
            {tab === 'design' && (
              <div style={{ animation: 'slideIn 0.18s ease' }}>
                <div style={{ marginBottom: 20 }}>
                  <p className="dsec">Color Theme</p>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 12 }}>
                    {THEMES.map(t => (
                      <div key={t.name} className={`thd ${theme.name === t.name ? 'on' : ''}`} onClick={() => { setTheme(t); autoSave(data, title); }} title={t.name} style={{ background: t.header }}>
                        <div style={{ width: 12, height: 12, borderRadius: '50%', background: t.accent }} />
                      </div>
                    ))}
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 12px', background: 'rgba(255,255,255,0.04)', borderRadius: 10, border: '1px solid rgba(255,255,255,0.07)' }}>
                    <div style={{ width: 24, height: 24, borderRadius: 7, background: theme.accent }} />
                    <div>
                      <p style={{ fontSize: 12, color: 'var(--text-primary)', fontFamily: 'DM Sans,sans-serif', margin: 0, fontWeight: 700 }}>{theme.name}</p>
                      <p style={{ fontSize: 11, color: 'rgba(255,255,255,0.35)', fontFamily: 'DM Sans,sans-serif', margin: 0 }}>Active theme</p>
                    </div>
                  </div>
                </div>
                <div style={{ marginBottom: 20 }}>
                  <p className="dsec">Header Style</p>
                  <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap' }}>
                    {HEADER_STYLES.map(s => <button key={s} className={`hso ${headerStyle === s ? 'on' : ''}`} onClick={() => setHeaderStyle(s)}>{s}</button>)}
                  </div>
                </div>
                <div style={{ marginBottom: 20 }}>
                  <p className="dsec">Section Spacing</p>
                  <div className="slr"><input type="range" min={12} max={40} value={sectionGap} onChange={e => setSectionGap(Number(e.target.value))} /><span className="slv">{sectionGap}px</span></div>
                </div>
                <div>
                  <p className="dsec">Sections</p>
                  <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', fontSize: 13, color: 'rgba(255,255,255,0.6)', fontFamily: 'DM Sans,sans-serif' }}>
                    <input type="checkbox" checked={showProjects} onChange={e => setShowProjects(e.target.checked)} style={{ accentColor: 'var(--accent-primary)' }} />Show Projects section
                  </label>
                </div>
              </div>
            )}

            {/* ── TYPOGRAPHY ── */}
            {tab === 'type' && (
              <div style={{ animation: 'slideIn 0.18s ease' }}>
                <div style={{ marginBottom: 20 }}>
                  <p className="dsec">Font Family</p>
                  {FONTS.map(f => (
                    <button key={f.name} className={`fopt ${fontObj.name === f.name ? 'on' : ''}`} onClick={() => setFontObj(f)} style={{ fontFamily: f.value }}>
                      <span style={{ fontWeight: 600 }}>{f.name}</span>
                      <span style={{ fontSize: 11, color: 'rgba(255,255,255,0.3)', marginLeft: 8 }}>Aa Bb</span>
                    </button>
                  ))}
                </div>
                <div style={{ marginBottom: 18 }}><p className="dsec">Body Size</p><div className="slr"><input type="range" min={11} max={16} value={fontSize} onChange={e => setFontSize(Number(e.target.value))} /><span className="slv">{fontSize}px</span></div></div>
                <div style={{ marginBottom: 20 }}><p className="dsec">Line Height</p><div className="slr"><input type="range" min={140} max={210} value={Math.round(lineHeight * 100)} onChange={e => setLineHeight(Number(e.target.value) / 100)} /><span className="slv">{lineHeight.toFixed(1)}</span></div></div>
                <div style={{ padding: 16, background: "var(--card)", borderRadius: 10 }}>
                  <p style={{ fontFamily: fontObj.value, fontSize: 20, fontWeight: 800, color: 'var(--text-primary)', margin: '0 0 4px' }}>{data.personal.name || 'Your Name'}</p>
                  <p style={{ fontFamily: fontObj.value, fontSize: 13, color: theme.accent, fontWeight: 600, margin: '0 0 10px' }}>{data.personal.title || 'Job Title'}</p>
                  <div style={{ height: 2, background: theme.accent, marginBottom: 8 }} />
                  <p style={{ fontFamily: fontObj.value, fontSize: fontSize, color: 'var(--text-primary)', lineHeight, margin: 0 }}>
                    {data.summary ? data.summary.slice(0, 100) + '…' : `Preview in ${fontObj.name} at ${fontSize}px.`}
                  </p>
                </div>
              </div>
            )}

            {/* ── AI ── */}
            {tab === 'ai' && (
              <div style={{ animation: 'slideIn 0.18s ease' }}>
                <div style={{ marginBottom: 18 }}>
                  <p className="dsec">Quick Actions</p>
                  {[
                    [<><Sparkles size={14} style={{ display: 'inline', marginRight: 6, verticalAlign: 'text-bottom' }} /> Rewrite my summary</>, () => { rewriteSummary(); setTab('content'); setActiveSection('summary'); }],
                    [<><Target size={14} style={{ display: 'inline', marginRight: 6, verticalAlign: 'text-bottom' }} /> Optimize for ATS</>, () => { setAiQuestion('Top 5 ATS improvements for my resume?'); setAiPanel(true); }],
                    [<><Briefcase size={14} style={{ display: 'inline', marginRight: 6, verticalAlign: 'text-bottom' }} /> Target FAANG</>, () => { setAiQuestion('Make my resume FAANG-competitive. What changes?'); setAiPanel(true); }],
                    [<><Scissors size={14} style={{ display: 'inline', marginRight: 6, verticalAlign: 'text-bottom' }} /> Cut to 1 page</>, () => { setAiQuestion('How to shorten my resume to 1 page?'); setAiPanel(true); }],
                    [<><TrendingUp size={14} style={{ display: 'inline', marginRight: 6, verticalAlign: 'text-bottom' }} /> Strengthen bullets</>, () => { setAiQuestion('Framework to rewrite bullets with action verbs and metrics?'); setAiPanel(true); }],
                    [<><BarChart size={14} style={{ display: 'inline', marginRight: 6, verticalAlign: 'text-bottom' }} /> Check ATS Score <ArrowRight size={14} style={{ display: 'inline', marginLeft: 6, verticalAlign: 'text-bottom' }} /></>, () => router.push('/dashboard/ats-score')],
                  ].map(([label, fn]) => (
                    <button key={label as string} onClick={fn as any} className="abtn gbtn" style={{ marginBottom: 6, fontWeight: 600 }}>{label as string}</button>
                  ))}
                </div>
                <div>
                  <p className="dsec">Ask AI Anything</p>
                  <textarea className="aita" value={aiQuestion} onChange={e => setAiQuestion(e.target.value)} rows={3}
                    placeholder="Ask about your resume..." style={{ marginBottom: 8 }}
                    onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); askAI(); } }} />
                  <button onClick={askAI} disabled={aiStreaming || !aiQuestion.trim()} className="abtn">
                    {aiStreaming ? <><div style={{ width: 14, height: 14, border: '2px solid rgba(255,255,255,0.3)', borderTopColor: 'var(--text-primary)', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />Thinking…</> : <><Sparkles size={14} style={{ display: 'inline', marginRight: 6, verticalAlign: 'text-bottom' }} /> Ask AI</>}
                  </button>
                  {aiAnswer && (
                    <div style={{ marginTop: 12, padding: 14, background: 'rgba(200,169,81,0.08)', border: '1px solid rgba(200,169,81,0.2)', borderRadius: 12, animation: 'fadeIn 0.3s ease' }}>
                      <p style={{ fontSize: 13, color: 'rgba(255,255,255,0.85)', lineHeight: 1.7, fontFamily: 'DM Sans,sans-serif', whiteSpace: 'pre-wrap', margin: 0 }}>{aiAnswer}</p>
                    </div>
                  )}
                </div>
              </div>
            )}

          </div>

          <div style={{ padding: '10px 14px', borderTop: '1px solid rgba(255,255,255,0.06)', flexShrink: 0, display: 'flex', gap: 8 }}>
            <button onClick={() => router.push('/dashboard/resumes')} style={{ flex: 1, padding: '9px', borderRadius: 9, border: '1px solid rgba(255,255,255,0.08)', background: 'transparent', color: 'rgba(255,255,255,0.45)', fontSize: 12, fontWeight: 600, cursor: 'pointer', fontFamily: 'DM Sans,sans-serif' }}><ArrowLeft size={12} style={{ display: 'inline', marginRight: 6, verticalAlign: 'text-bottom' }} /> Back</button>
            <button onClick={() => router.push('/dashboard/ats-score')} style={{ flex: 1, padding: '9px', borderRadius: 9, border: '1px solid rgba(200,169,81,0.3)', background: 'rgba(200,169,81,0.1)', color: 'var(--accent-bright)', fontSize: 12, fontWeight: 600, cursor: 'pointer', fontFamily: 'DM Sans,sans-serif' }}><BarChart size={12} style={{ display: 'inline', marginRight: 6, verticalAlign: 'text-bottom' }} /> ATS Score</button>
          </div>
        </aside>

        {/* ── Canvas ── */}
        <main style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
          <div style={{ height: 50, background: '#12111e', borderBottom: '1px solid rgba(255,255,255,0.06)', display: 'flex', alignItems: 'center', padding: '0 18px', gap: 10, flexShrink: 0 }}>
            <span style={{ fontSize: 13, fontWeight: 600, color: 'rgba(255,255,255,0.65)', fontFamily: 'DM Sans,sans-serif', flex: 1 }}>
              {title || 'Untitled'}<span style={{ color: 'rgba(255,255,255,0.22)', fontWeight: 400 }}> · {theme.name} · {fontObj.name}</span>
            </span>
            <div style={{ display: 'flex', alignItems: 'center', gap: 1, background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 9, padding: '2px' }}>
              <button className="zbtn" onClick={() => setZoom(z => Math.max(40, z - 10))}><Minus size={14} /></button>
              <span style={{ fontSize: 12, fontWeight: 600, color: 'rgba(255,255,255,0.6)', fontFamily: 'DM Sans,sans-serif', minWidth: 36, textAlign: 'center' }}>{zoom}%</span>
              <button className="zbtn" onClick={() => setZoom(z => Math.min(150, z + 10))}><Plus size={14} /></button>
              <button className="zbtn" style={{ fontSize: 11 }} onClick={() => setZoom(85)}><Maximize size={12} /></button>
            </div>
            <div style={{ width: 1, height: 22, background: 'rgba(255,255,255,0.08)' }} />
            <button onClick={() => setAiPanel(v => !v)} style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '7px 14px', borderRadius: 9, background: aiPanel ? 'rgba(200,169,81,0.3)' : 'rgba(200,169,81,0.12)', border: `1px solid ${aiPanel ? 'rgba(200,169,81,0.5)' : 'rgba(200,169,81,0.25)'}`, color: 'var(--accent-bright)', fontSize: 13, fontWeight: 600, cursor: 'pointer', fontFamily: 'DM Sans,sans-serif', transition: 'all 0.2s' }}><Sparkles size={14} style={{ display: 'inline', marginRight: 6, verticalAlign: 'text-bottom' }} /> AI Chat</button>
            <div style={{ width: 1, height: 22, background: 'rgba(255,255,255,0.08)' }} />
            <button onClick={() => { setExporting(true); window.print(); setTimeout(() => setExporting(false), 1500); }} disabled={exporting}
              style={{ display: 'flex', alignItems: 'center', gap: 7, padding: '8px 18px', borderRadius: 9, background: 'linear-gradient(135deg,var(--accent-primary),var(--accent-secondary))', border: 'none', color: 'var(--text-primary)', fontSize: 13, fontWeight: 700, cursor: 'pointer', fontFamily: 'DM Sans,sans-serif', boxShadow: '0 4px 14px rgba(200,169,81,0.32)', opacity: exporting ? 0.7 : 1 }}>
              {exporting ? <><Hourglass size={14} style={{ display: 'inline', marginRight: 6, verticalAlign: 'text-bottom' }} /> Exporting…</> : <><Download size={14} style={{ display: 'inline', marginRight: 6, verticalAlign: 'text-bottom' }} /> Export PDF</>}
            </button>
          </div>

          <div style={{ flex: 1, overflow: 'auto', padding: '36px', display: 'flex', justifyContent: 'center', alignItems: 'flex-start', background: 'radial-gradient(ellipse at 50% 0%,rgba(200,169,81,0.06) 0%,transparent 50%),#0f0e17', position: 'relative' }}>

            {/* Resume page */}
            <div id="resume-print" style={{ width: 794, minHeight: 1123, background: "var(--card)", boxShadow: '0 24px 80px rgba(0,0,0,0.55)', borderRadius: 4, overflow: 'hidden', transformOrigin: 'top center', transform: `scale(${zoom / 100})`, transition: 'transform 0.2s ease', fontFamily: fontObj.value, fontSize: fontSize, lineHeight: lineHeight }}>

              <div className={`csec ${selectedSection === 'header' ? 'sel' : ''}`} onClick={() => { setSelectedSection('header'); setTab('content'); setActiveSection('personal'); }}
                style={{ padding: '34px 44px 26px', background: hdrBg, borderBottom: headerStyle === 'minimal' ? `3px solid ${theme.accent}` : 'none' }}>
                <h1 style={{ fontFamily: fontObj.value, fontSize: 28, fontWeight: 800, color: hdrText, margin: '0 0 4px', letterSpacing: '-0.025em' }}>{data.personal.name || 'Your Name'}</h1>
                {data.personal.title && <p style={{ fontSize: 15, color: (headerStyle === 'light' || headerStyle === 'minimal') ? theme.accent : 'rgba(255,255,255,0.78)', fontFamily: fontObj.value, margin: '0 0 14px', fontWeight: 600 }}>{data.personal.title}</p>}
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '2px 18px' }}>
                  {[data.personal.email, data.personal.phone, data.personal.location].filter(Boolean).map((v, i) => <span key={i} style={{ fontSize: 12, color: hdrSub, fontFamily: fontObj.value }}>{v}</span>)}
                </div>
                {(data.personal.linkedin || data.personal.github || data.personal.website) && (
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '2px 16px', marginTop: 6 }}>
                    {data.personal.linkedin && <span style={{ fontSize: 11, color: hdrLink, fontFamily: fontObj.value }}>🔗 {data.personal.linkedin}</span>}
                    {data.personal.github && <span style={{ fontSize: 11, color: hdrLink, fontFamily: fontObj.value }}>💻 {data.personal.github}</span>}
                    {data.personal.website && <span style={{ fontSize: 11, color: hdrLink, fontFamily: fontObj.value }}>🌐 {data.personal.website}</span>}
                  </div>
                )}
              </div>

              <div style={{ padding: `${sectionGap}px 44px ${sectionGap * 2}px` }}>

                {data.summary && (
                  <div className={`csec ${selectedSection === 'summary' ? 'sel' : ''}`} onClick={() => { setSelectedSection('summary'); setTab('content'); setActiveSection('summary'); }} style={{ marginBottom: sectionGap }}>
                    <h2 style={{ fontFamily: fontObj.value, fontSize: 10, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.14em', color: theme.accent, marginBottom: 8 }}>Summary</h2>
                    <div style={{ height: 2, background: theme.accent, borderRadius: 1, marginBottom: 10 }} />
                    <p style={{ fontSize: fontSize, color: 'var(--text-secondary)', lineHeight, margin: 0, fontFamily: fontObj.value }}>{data.summary}</p>
                  </div>
                )}

                {data.experiences.filter(e => e.company || e.role).length > 0 && (
                  <div className={`csec ${selectedSection === 'experience' ? 'sel' : ''}`} onClick={() => { setSelectedSection('experience'); setTab('content'); setActiveSection('exp'); }} style={{ marginBottom: sectionGap }}>
                    <h2 style={{ fontFamily: fontObj.value, fontSize: 10, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.14em', color: theme.accent, marginBottom: 8 }}>Work Experience</h2>
                    <div style={{ height: 2, background: theme.accent, borderRadius: 1, marginBottom: 16 }} />
                    {data.experiences.map(exp => (exp.company || exp.role) && (
                      <div key={exp.id} style={{ marginBottom: 18 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 3 }}>
                          <div>
                            <p style={{ fontSize: fontSize + 1, fontWeight: 700, color: 'var(--text-primary)', fontFamily: fontObj.value, margin: '0 0 2px' }}>{exp.role || 'Position'}</p>
                            <p style={{ fontSize: fontSize, color: theme.accent, fontFamily: fontObj.value, fontWeight: 700, margin: 0 }}>{exp.company}{exp.location ? ` · ${exp.location}` : ''}</p>
                          </div>
                          <span style={{ fontSize: 11, color: 'var(--border)', fontFamily: fontObj.value, whiteSpace: 'nowrap', marginLeft: 10, marginTop: 2 }}>
                            {[exp.startDate, exp.current ? 'Present' : exp.endDate].filter(Boolean).join(' – ')}
                          </span>
                        </div>
                        {exp.bullets.filter(b => b.trim()).map((b, i) => (
                          <div key={i} style={{ display: 'flex', gap: 9, marginBottom: 4 }}>
                            <div style={{ width: 4, height: 4, borderRadius: '50%', background: theme.accent, marginTop: Math.round(lineHeight * fontSize / 2) - 1, flexShrink: 0 }} />
                            <p style={{ fontSize: fontSize, color: 'var(--text-secondary)', fontFamily: fontObj.value, lineHeight, margin: 0 }}>{b}</p>
                          </div>
                        ))}
                      </div>
                    ))}
                  </div>
                )}

                {showProjects && data.projects.filter(p => p.name).length > 0 && (
                  <div className={`csec ${selectedSection === 'projects' ? 'sel' : ''}`} onClick={() => { setSelectedSection('projects'); setTab('content'); setActiveSection('projects'); }} style={{ marginBottom: sectionGap }}>
                    <h2 style={{ fontFamily: fontObj.value, fontSize: 10, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.14em', color: theme.accent, marginBottom: 8 }}>Projects</h2>
                    <div style={{ height: 2, background: theme.accent, borderRadius: 1, marginBottom: 14 }} />
                    {data.projects.filter(p => p.name).map(proj => (
                      <div key={proj.id} style={{ marginBottom: 14 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 3 }}>
                          <p style={{ fontSize: fontSize + 1, fontWeight: 700, color: 'var(--text-primary)', fontFamily: fontObj.value, margin: 0 }}>{proj.name}</p>
                          {proj.link && <span style={{ fontSize: 11, color: theme.accent, fontFamily: fontObj.value }}>{proj.link}</span>}
                        </div>
                        {proj.description && <p style={{ fontSize: fontSize, color: 'var(--text-secondary)', fontFamily: fontObj.value, lineHeight, margin: '0 0 4px' }}>{proj.description}</p>}
                        {proj.tech && (
                          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
                            {proj.tech.split(',').map((t, i) => <span key={i} style={{ padding: '2px 8px', background: `${theme.accent}10`, border: `1px solid ${theme.accent}20`, borderRadius: 4, fontSize: 11, color: 'var(--text-secondary)', fontFamily: fontObj.value }}>{t.trim()}</span>)}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}

                {data.education.filter(e => e.institution).length > 0 && (
                  <div className={`csec ${selectedSection === 'education' ? 'sel' : ''}`} onClick={() => { setSelectedSection('education'); setTab('content'); setActiveSection('edu'); }} style={{ marginBottom: sectionGap }}>
                    <h2 style={{ fontFamily: fontObj.value, fontSize: 10, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.14em', color: theme.accent, marginBottom: 8 }}>Education</h2>
                    <div style={{ height: 2, background: theme.accent, borderRadius: 1, marginBottom: 14 }} />
                    {data.education.filter(e => e.institution).map(edu => (
                      <div key={edu.id} style={{ marginBottom: 12 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                          <div>
                            <p style={{ fontSize: fontSize + 1, fontWeight: 700, color: 'var(--text-primary)', fontFamily: fontObj.value, margin: '0 0 2px' }}>
                              {[edu.degree, edu.field && `in ${edu.field}`].filter(Boolean).join(' ') || edu.institution}
                            </p>
                            <p style={{ fontSize: fontSize, color: theme.accent, fontFamily: fontObj.value, fontWeight: 700, margin: 0 }}>{edu.institution}</p>
                            {edu.gpa && <p style={{ fontSize: 11, color: 'var(--border)', fontFamily: fontObj.value, margin: '2px 0 0' }}>GPA: {edu.gpa}</p>}
                          </div>
                          <span style={{ fontSize: 11, color: 'var(--border)', fontFamily: fontObj.value }}>{[edu.startYear, edu.endYear].filter(Boolean).join(' – ')}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {data.skills.trim() && (
                  <div className={`csec ${selectedSection === 'skills' ? 'sel' : ''}`} onClick={() => { setSelectedSection('skills'); setTab('content'); setActiveSection('skills'); }}>
                    <h2 style={{ fontFamily: fontObj.value, fontSize: 10, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.14em', color: theme.accent, marginBottom: 8 }}>Skills</h2>
                    <div style={{ height: 2, background: theme.accent, borderRadius: 1, marginBottom: 12 }} />
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 7 }}>
                      {data.skills.split(',').filter(s => s.trim()).map((s, i) => <span key={i} style={{ padding: '4px 13px', background: `${theme.accent}0d`, border: `1px solid ${theme.accent}22`, borderRadius: 6, fontSize: fontSize - 1, color: 'var(--text-secondary)', fontFamily: fontObj.value, fontWeight: 500 }}>{s.trim()}</span>)}
                    </div>
                  </div>
                )}

                {!data.summary && data.experiences.length === 0 && data.education.length === 0 && !data.skills && (
                  <div style={{ textAlign: 'center', padding: '60px 40px' }}>
                    <div style={{ fontSize: 40, marginBottom: 16 }}>📄</div>
                    <p style={{ fontFamily: fontObj.value, fontSize: 16, fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 8 }}>Your resume is empty</p>
                    <p style={{ fontFamily: fontObj.value, fontSize: 14, color: 'var(--border)' }}>Use the panel on the left to add your information</p>
                  </div>
                )}
              </div>
            </div>

            {/* Floating AI chat */}
            {aiPanel && (
              <div style={{ position: 'absolute', right: 20, bottom: 20, width: 360, background: '#1a1928', border: '1px solid rgba(200,169,81,0.28)', borderRadius: 20, boxShadow: '0 20px 60px rgba(0,0,0,0.55)', zIndex: 50, overflow: 'hidden', animation: 'fadeIn 0.22s ease' }}>
                <div style={{ padding: '13px 16px 11px', background: 'linear-gradient(135deg,rgba(200,169,81,0.2),rgba(124,58,237,0.1))', borderBottom: '1px solid rgba(200,169,81,0.18)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
                    <div style={{ width: 28, height: 28, borderRadius: 8, background: 'linear-gradient(135deg,var(--accent-primary),var(--accent-secondary))', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14 }}>✨</div>
                    <div>
                      <p style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-primary)', margin: 0, fontFamily: 'DM Sans,sans-serif' }}>Reshire AI Career Coach</p>
                      <p style={{ fontSize: 10, color: 'rgba(167,139,250,0.8)', margin: 0, fontFamily: 'DM Sans,sans-serif' }}>Reshire AI · Streaming</p>
                    </div>
                  </div>
                  <button onClick={() => setAiPanel(false)} style={{ width: 24, height: 24, borderRadius: 6, background: 'rgba(255,255,255,0.07)', border: 'none', color: 'rgba(34,36,38,0.5)', cursor: 'pointer', fontSize: 14, display: 'flex', alignItems: 'center', justifyContent: 'center' }}><X size={12} /></button>
                </div>
                <div style={{ padding: '14px 16px 18px' }}>
                  <textarea className="aita" value={aiQuestion} onChange={e => setAiQuestion(e.target.value)} rows={3}
                    placeholder="Ask anything about your resume..." style={{ marginBottom: 10 }}
                    onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); askAI(); } }} />
                  <button onClick={askAI} disabled={aiStreaming || !aiQuestion.trim()} className="abtn">
                    {aiStreaming ? <><span className="ai-thinking"><span></span><span></span><span></span></span>&nbsp;Generating...</> : '✨ Ask (Enter to send)'}
                  </button>
                  {aiAnswer && (
                    <div style={{ marginTop: 12, padding: 14, background: 'rgba(200,169,81,0.07)', border: '1px solid rgba(200,169,81,0.18)', borderRadius: 12, maxHeight: 200, overflowY: 'auto', animation: 'fadeIn 0.3s ease' }}>
                      <p style={{ fontSize: 13, color: 'rgba(255,255,255,0.85)', lineHeight: 1.7, fontFamily: 'DM Sans,sans-serif', whiteSpace: 'pre-wrap', margin: 0 }}>{aiAnswer}</p>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </main>
      </div>
    </>
  );
}
