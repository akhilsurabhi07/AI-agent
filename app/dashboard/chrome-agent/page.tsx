'use client';

import { createContext, useContext, useEffect, useState, useCallback, useRef, ReactNode } from 'react';
import DashboardHeader from '@/components/dashboard/DashboardHeader';
import { supabase } from '@/lib/supabase';
import Link from 'next/link';
import { Zap, Crown, Rocket, FileText, Link as LinkIcon, Briefcase, Plug, ClipboardList, Package } from 'lucide-react';

// ─── Plans ───────────────────────────────────────────────────────────────────

const PLANS = {
  free:  { id: 'free',  name: 'Free',  price: 0,   blurb: 'The hook',         matchLimit: 5,        features: { match: true,  tailor: false, autoApply: false, tracker: false } },
  pro:   { id: 'pro',   name: 'Pro',   price: 149, originalPrice: 299, blurb: 'Apply smarter',    matchLimit: Infinity, features: { match: true,  tailor: false, autoApply: false, tracker: false } },
  gold:  { id: 'gold',  name: 'Gold',  price: 299, originalPrice: 599, blurb: 'We apply for you', matchLimit: Infinity, features: { match: true,  tailor: true,  autoApply: true,  tracker: true  } },
} as const;
type PlanId = keyof typeof PLANS;

// ─── Store Context ────────────────────────────────────────────────────────────

interface Profile {
  resume: string; resumeFile: string; portfolioUrl: string;
  headline: string; location: string; noticePeriod: string; expectedCtc: string;
}
interface Application { id: string; title: string; company: string; stage: string; }
interface AppState {
  plan: PlanId; profile: Profile; threshold: number;
  matchesUsed: number; applications: Application[];
}
interface AppCtxValue extends AppState {
  ready: boolean; planObj: typeof PLANS[PlanId]; token: string;
  update: (p: Partial<AppState>) => void;
  setProfile: (p: Partial<Profile>) => void;
  addApplication: (job: { id: string; title: string; company: string }, stage?: string) => void;
  moveApplication: (id: string, stage: string) => void;
}

const AppCtx = createContext<AppCtxValue | null>(null);
const useApp = () => useContext(AppCtx)!;

const KEY = 'reshire_agent_state_v1';
const initial: AppState = {
  plan: 'free',
  profile: { resume: '', resumeFile: '', portfolioUrl: '', headline: '', location: '', noticePeriod: '', expectedCtc: '' },
  threshold: 75, matchesUsed: 0, applications: [],
};

function AppProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AppState>(initial);
  const [ready, setReady] = useState(false);
  const [token, setToken] = useState('');

  useEffect(() => {
    const syncPlanAndState = async () => {
      let localState = { ...initial };
      try {
        const raw = localStorage.getItem(KEY);
        if (raw) localState = { ...initial, ...JSON.parse(raw) };
      } catch {}

      try {
        const { data: { session } } = await supabase.auth.getSession();
        if (session) {
          setToken(session.access_token);
          const res = await fetch('/api/credits', {
            headers: { Authorization: `Bearer ${session.access_token}` },
          });
          const data = await res.json();
          if (data.success && data.plan) {
            localState.plan = data.plan === 'premium' ? 'gold' : (data.plan as PlanId);
          }
        }
      } catch (err) {
        console.error('Failed to sync plan:', err);
      }

      setState(localState);
      setReady(true);
    };
    syncPlanAndState();
  }, []);

  useEffect(() => {
    if (ready) { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch {} }
  }, [state, ready]);

  const update = (patch: Partial<AppState>) => setState(s => ({ ...s, ...patch }));
  const setProfile = (patch: Partial<Profile>) => setState(s => ({ ...s, profile: { ...s.profile, ...patch } }));
  const addApplication = (job: { id: string; title: string; company: string }, stage = 'applied') =>
    setState(s => {
      if (s.applications.some(a => a.id === job.id)) return s;
      return { ...s, applications: [{ id: job.id, title: job.title, company: job.company, stage }, ...s.applications] };
    });
  const moveApplication = (id: string, stage: string) =>
    setState(s => ({ ...s, applications: s.applications.map(a => a.id === id ? { ...a, stage } : a) }));

  const planObj = PLANS[state.plan] || PLANS.free;

  return (
    <AppCtx.Provider value={{ ...state, ready, planObj, token, update, setProfile, addApplication, moveApplication }}>
      {children}
    </AppCtx.Provider>
  );
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

const SOURCE_META: Record<string, { label: string; bg: string; color: string; border: string }> = {
  linkedin:    { label: 'LinkedIn',    bg: '#e8f4fd', color: '#0077b5', border: '#b3d9f2' },
  naukri:      { label: 'Naukri',      bg: 'var(--card)3ef', color: '#e05a2b', border: '#f5c2b0' },
  indeed:      { label: 'Indeed',      bg: '#eef2ff', color: '#2164f3', border: '#b8c8f8' },
  glassdoor:   { label: 'Glassdoor',   bg: '#eefbf3', color: '#0caa41', border: '#a3e8be' },
  instahyre:   { label: 'Instahyre',   bg: '#f0f0ff', color: '#5c4dbd', border: '#c5c0f0' },
  foundit:     { label: 'Foundit',     bg: 'var(--card)8e6', color: '#c47c00', border: '#f0d9a0' },
  wellfound:   { label: 'Wellfound',   bg: '#fce8f3', color: '#b5006e', border: '#f0b0d8' },
  internshala: { label: 'Internshala', bg: '#e8f8f0', color: '#009262', border: '#a0e0c4' },
  direct:      { label: 'Direct',      bg: 'var(--bg)', color: '#555',    border: '#d0d0d0' },
  google:      { label: 'Google',      bg: '#fef6e4', color: '#f5a623', border: '#f5d98a' },
  reshire:     { label: 'Reshire',     bg: 'rgba(200,169,81,0.05)', color: 'var(--accent-secondary)', border: '#d4c4f8' },
  'groq-demo': { label: 'Demo',        bg: 'rgba(200,169,81,0.05)', color: 'var(--accent-secondary)', border: '#d4c4f8' },
};

function fmtAge(ms: number) {
  if (!ms) return '';
  const mins = Math.floor(ms / 60000);
  if (mins < 2)  return 'just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24)  return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

// ─── Sub-components ───────────────────────────────────────────────────────────

function SourceBadge({ source }: { source: string }) {
  const m = SOURCE_META[source] || SOURCE_META.direct;
  return (
    <span style={{ fontSize: 10, fontWeight: 700, letterSpacing: 0.3,
      background: m.bg, color: m.color, border: `1px solid ${m.border}`,
      padding: '2px 7px', borderRadius: 4, whiteSpace: 'nowrap' }}>
      {m.label}
    </span>
  );
}

function LiveDot() {
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: 11, fontWeight: 600, color: '#16a34a' }}>
      <span style={{ width: 7, height: 7, borderRadius: '50%', background: '#16a34a', display: 'inline-block', animation: 'agentPulse 2s infinite' }} />
      LIVE
    </span>
  );
}

// ─── Free User Upgrade Wall ──────────────────────────────────────────────────

function FreeUpgradeWall({ onUpgrade }: { onUpgrade: () => void }) {
  return (
    <div style={{
      background: 'linear-gradient(135deg, #0f0c29, #302b63, #24243e)',
      borderRadius: 20, padding: '48px 32px', textAlign: 'center',
      border: '1px solid rgba(255,255,255,0.08)', position: 'relative', overflow: 'hidden'
    }}>
      {/* Decorative blobs */}
      <div style={{ position: 'absolute', top: -60, right: -60, width: 200, height: 200,
        borderRadius: '50%', background: 'rgba(200,169,81,0.15)', filter: 'blur(40px)', pointerEvents: 'none' }} />
      <div style={{ position: 'absolute', bottom: -40, left: -40, width: 160, height: 160,
        borderRadius: '50%', background: 'rgba(217,119,6,0.12)', filter: 'blur(40px)', pointerEvents: 'none' }} />

      <div style={{ position: 'relative', zIndex: 1 }}>
        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 16, color: 'var(--text-primary)' }}><Rocket size={52} /></div>
        <h2 style={{ fontFamily: 'Syne, sans-serif', fontSize: 26, fontWeight: 800,
          color: 'var(--text-primary)', margin: '0 0 10px', lineHeight: 1.2 }}>
          Enable Membership to Get Hired
        </h2>
        <p style={{ fontSize: 15, color: 'rgba(255,255,255,0.65)', margin: '0 auto 12px',
          maxWidth: 420, lineHeight: 1.65, fontFamily: 'DM Sans, sans-serif' }}>
          Unlock live job feeds from LinkedIn, Naukri, and exclusive admin-posted openings.
        </p>

        {/* 2-step promise */}
        <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap', margin: '20px 0 28px' }}>
          {[
            { num: '1', title: 'Upload Resume', desc: 'One-time profile setup' },
            { num: '2', title: 'Get Matched & Hired', desc: 'AI applies to best-fit jobs' },
          ].map(s => (
            <div key={s.num} style={{ background: 'rgba(255,255,255,0.07)', border: '1px solid rgba(255,255,255,0.12)',
              borderRadius: 14, padding: '16px 20px', minWidth: 160, flex: 1, maxWidth: 200 }}>
              <div style={{ width: 32, height: 32, borderRadius: '50%', background: 'rgba(200,169,81,0.5)',
                border: '2px solid var(--accent-primary)', display: 'grid', placeItems: 'center',
                fontWeight: 800, color: 'var(--text-primary)', fontSize: 14, margin: '0 auto 8px', fontFamily: 'Syne, sans-serif' }}>
                {s.num}
              </div>
              <div style={{ fontWeight: 700, color: 'var(--text-primary)', fontSize: 13, fontFamily: 'DM Sans, sans-serif' }}>{s.title}</div>
              <div style={{ fontSize: 11, color: 'rgba(34,36,38,0.5)', marginTop: 2 }}>{s.desc}</div>
            </div>
          ))}
        </div>

        {/* CTA Buttons */}
        <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
          <button onClick={onUpgrade}
            style={{ padding: '13px 28px', borderRadius: 12, background: 'linear-gradient(135deg, var(--accent-primary), var(--accent-secondary))',
              color: 'var(--text-primary)', fontWeight: 800, fontSize: 14, border: 'none', cursor: 'pointer',
              fontFamily: 'DM Sans, sans-serif', boxShadow: '0 4px 20px rgba(200,169,81,0.4)',
              display: 'flex', alignItems: 'center', gap: 8 }}>
            <Zap size={14} /> Pro — ₹149<span style={{ fontSize: 11, opacity: 0.7, textDecoration: 'line-through' }}>₹299</span>/mo
          </button>
          <button onClick={onUpgrade}
            style={{ padding: '13px 28px', borderRadius: 12, background: 'linear-gradient(135deg, #d97706, #f59e0b)',
              color: '#1e1b4b', fontWeight: 800, fontSize: 14, border: 'none', cursor: 'pointer',
              fontFamily: 'DM Sans, sans-serif', boxShadow: '0 4px 20px rgba(217,119,6,0.4)',
              display: 'flex', alignItems: 'center', gap: 8 }}>
            <Crown size={14} /> Gold — ₹299<span style={{ fontSize: 11, opacity: 0.7, textDecoration: 'line-through' }}>₹599</span>/mo
          </button>
        </div>
        <p style={{ fontSize: 11, color: 'rgba(255,255,255,0.3)', marginTop: 16, fontFamily: 'DM Sans, sans-serif' }}>
          20-day offer pricing · Cancel anytime
        </p>
      </div>
    </div>
  );
}

// ─── Onboarding / Profile Panel ───────────────────────────────────────────────

function ProfilePanel() {
  const { profile, setProfile, threshold, update, plan } = useApp();
  const isGold = plan === 'gold';
  return (
    <div style={{ background: "var(--card)", border: '1px solid var(--border-subtle)', borderRadius: 16, padding: 18, display: 'flex', flexDirection: 'column', gap: 14 }}>
      <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>Your Profile</div>
      <p style={{ fontSize: 12, color: 'var(--text-muted)', margin: 0 }}>Set once — every search reuses it.</p>

      {/* Resume upload */}
      <div>
        <label style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-secondary)', display: 'block', marginBottom: 4 }}>Resume</label>
        <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', padding: '10px 12px',
          border: '1px solid var(--border-subtle)', borderRadius: 10, background: 'var(--card)', fontSize: 13, transition: 'all 0.2s' }}>
          <input type="file" accept=".pdf,.doc,.docx,.txt" style={{ display: 'none' }}
            onChange={e => { const f = e.target.files?.[0]; if (f) setProfile({ resumeFile: f.name, resume: f.name }); }} />
          <span><FileText size={16} /></span>
          <span style={{ color: profile.resumeFile ? '#16a34a' : 'var(--text-muted)' }}>
            {profile.resumeFile ? `✓ ${profile.resumeFile}` : 'Upload Resume'}
          </span>
        </label>
        <p style={{ fontSize: 11, color: 'var(--text-muted)', margin: '4px 0 0' }}>PDF, DOC, DOCX, TXT</p>
      </div>

      <Field label="Portfolio URL" v={profile.portfolioUrl} on={v => setProfile({ portfolioUrl: v })} ph="https://yourportfolio.com" />
      <div className="profile-grid">
        <Field label="Headline"     v={profile.headline}     on={v => setProfile({ headline: v })}     ph="Frontend Engineer" />
        <Field label="Location"     v={profile.location}     on={v => setProfile({ location: v })}     ph="Bengaluru" />
        <Field label="Notice Period" v={profile.noticePeriod} on={v => setProfile({ noticePeriod: v })} ph="30 days" />
        <Field label="Expected CTC" v={profile.expectedCtc}  on={v => setProfile({ expectedCtc: v })}  ph="₹24 LPA" />
      </div>

      <div style={{ paddingTop: 12, borderTop: '1px solid var(--border-subtle)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
          <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-secondary)' }}>Auto-apply above</span>
          <strong style={{ fontSize: 13, color: '#d97706', fontFamily: 'Syne, sans-serif' }}>{threshold}%</strong>
        </div>
        <input type="range" min="0" max="100" step="1" value={threshold}
          onChange={e => update({ threshold: Number(e.target.value) })}
          style={{ width: '100%', accentColor: '#d97706' }} />
        <p style={{ fontSize: 11, color: 'var(--text-muted)', margin: '6px 0 0' }}>
          Jobs below this score are skipped — no spray-and-pray.
        </p>
        {!isGold && (
          <span style={{ display: 'inline-block', marginTop: 8, fontSize: 11, fontWeight: 700,
            background: 'rgba(217,119,6,0.1)', color: '#92400e', border: '1px solid #fcd34d',
            padding: '3px 9px', borderRadius: 99 }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>Auto-apply is a Gold feature <Crown size={14} /></span>
          </span>
        )}
      </div>
    </div>
  );
}

function Field({ label, v, on, ph }: { label: string; v: string; on: (v: string) => void; ph: string }) {
  return (
    <div>
      <label style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-secondary)', display: 'block', marginBottom: 4 }}>{label}</label>
      <input value={v} placeholder={ph} onChange={e => on(e.target.value)}
        style={{ width: '100%', padding: '9px 11px', border: '1px solid var(--border-subtle)', borderRadius: 9,
          fontSize: 13, fontFamily: 'DM Sans, sans-serif', background: "var(--card)", boxSizing: 'border-box',
          outline: 'none', color: 'var(--text-primary)' }} />
    </div>
  );
}

// ─── Gold-locked feature overlay ─────────────────────────────────────────────

function GoldLock({ label, onUpgrade }: { label: string; onUpgrade: () => void }) {
  return (
    <button onClick={onUpgrade}
      style={{ padding: '6px 12px', borderRadius: 8, background: 'rgba(217,119,6,0.08)',
        color: '#92400e', border: '1px solid rgba(217,119,6,0.25)', fontSize: 12, fontWeight: 700,
        cursor: 'pointer', fontFamily: 'DM Sans, sans-serif', display: 'flex', alignItems: 'center', gap: 6 }}>
      <Crown size={14} /> {label} · Gold only
    </button>
  );
}

// ─── Job Feed ─────────────────────────────────────────────────────────────────

interface Job {
  id: string; title: string; company: string; location: string; remote?: boolean;
  summary?: string; requirements?: string[]; source?: string; applyUrl?: string | null;
  applyOptions?: { label: string; url: string; source: string }[];
  postedAt?: string; salary?: string; live?: boolean; isAdminJob?: boolean; planRequired?: string;
}
interface ScoreResult { score: number; reasons: string[]; missing: string[]; }
interface TailoredResult { job: Job; tailored: string; changes: string[]; gaps: string[]; }

function JobFeed({ onUpgrade }: { onUpgrade: (f: string) => void }) {
  const { profile, plan, planObj, threshold, matchesUsed, update, addApplication, token } = useApp();
  const [query, setQuery]     = useState('');
  const [jobs, setJobs]       = useState<Job[]>([]);
  const [scores, setScores]   = useState<Record<string, ScoreResult>>({});
  const [loading, setLoading] = useState(false);
  const [applying, setApplying] = useState<Job | null>(null);
  const [tailored, setTailored] = useState<TailoredResult | null>(null);
  const [urlInput, setUrlInput]     = useState('');
  const [urlLoading, setUrlLoading] = useState(false);
  const [urlError, setUrlError]     = useState('');
  const [urlSuccess, setUrlSuccess] = useState('');
  const [liveJobs, setLiveJobs]       = useState<Job[]>([]);
  const [liveLoading, setLiveLoading] = useState(false);
  const [liveInfo, setLiveInfo]       = useState<{ fetchedAt: number; nextRefreshAt: number; source: string; cached?: boolean } | null>(null);
  const [liveError, setLiveError]     = useState('');
  const [tierBlocked, setTierBlocked] = useState(false);
  const [ageDisplay, setAgeDisplay]   = useState('');
  const refreshTimerRef               = useRef<ReturnType<typeof setInterval> | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);

  const limitReached = matchesUsed >= planObj.matchLimit;
  const isGold = plan === 'gold';
  const isPro  = plan === 'pro';

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.user?.email === 'admin@reshire.in') setIsAdmin(true);
    });
  }, []);

  const search = useCallback(async () => {
    setLoading(true);
    try {
      const r = await fetch('/api/agent-jobs', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query, profile }),
      });
      const d = await r.json();
      setJobs(d.jobs || []);
      setScores({});
    } finally { setLoading(false); }
  }, [query, profile]);

  useEffect(() => { search(); }, []); // eslint-disable-line

  const fetchLive = useCallback(async (forceRefresh = false) => {
    setLiveLoading(true); setLiveError(''); setTierBlocked(false);
    try {
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      if (token) headers['Authorization'] = `Bearer ${token}`;

      const r = await fetch('/api/agent-jobs/live', {
        method: 'POST', headers,
        body: JSON.stringify({ query, location: profile.location, forceRefresh }),
      });
      const d = await r.json();

      if (d.tierBlocked) {
        setTierBlocked(true);
        setLiveJobs([]);
        return;
      }

      if (d.jobs?.length) {
        setLiveJobs(d.jobs);
        setLiveInfo({ fetchedAt: d.fetchedAt, nextRefreshAt: d.nextRefreshAt, source: d.source, cached: d.cached });
      } else {
        setLiveError('No live jobs found. Try a different role or location.');
      }
    } catch {
      setLiveError('Could not load live jobs — check your connection.');
    } finally { setLiveLoading(false); }
  }, [query, profile.location, token]);

  useEffect(() => { fetchLive(); }, []); // eslint-disable-line

  useEffect(() => {
    if (!liveInfo?.fetchedAt) return;
    const tick = () => setAgeDisplay(fmtAge(Date.now() - liveInfo.fetchedAt));
    tick();
    const id = setInterval(tick, 60000);
    return () => clearInterval(id);
  }, [liveInfo?.fetchedAt]);

  useEffect(() => {
    if (refreshTimerRef.current) clearInterval(refreshTimerRef.current);
    refreshTimerRef.current = setInterval(() => {
      if (liveInfo?.nextRefreshAt && Date.now() >= liveInfo.nextRefreshAt) fetchLive(true);
    }, 5 * 60 * 1000);
    return () => { if (refreshTimerRef.current) clearInterval(refreshTimerRef.current); };
  }, [liveInfo?.nextRefreshAt, fetchLive]);

  async function addFromUrl() {
    const trimmed = urlInput.trim();
    if (!trimmed) return;
    if (!/^https?:\/\//i.test(trimmed)) { setUrlError('URL must start with http:// or https://'); return; }
    setUrlLoading(true); setUrlError(''); setUrlSuccess('');
    try {
      const r = await fetch('/api/agent-jobs/parse-url', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: trimmed }),
      });
      const d = await r.json();
      if (d.error) { setUrlError(d.error); return; }
      setLiveJobs(prev => [d.job, ...prev.filter(j => j.id !== d.job.id)]);
      setUrlInput('');
      setUrlSuccess(d.parsed ? `Added "${d.job.title}" at ${d.job.company}.` : 'Job added — apply via the link.');
      setTimeout(() => setUrlSuccess(''), 5000);
    } catch { setUrlError('Network error. Please try again.'); }
    finally { setUrlLoading(false); }
  }

  async function scoreJob(job: Job) {
    if (limitReached) { onUpgrade('match'); return; }
    const r = await fetch('/api/agent-match', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ resume: profile.resume, profile, job }),
    });
    const d = await r.json();
    setScores(s => ({ ...s, [job.id]: d }));
    update({ matchesUsed: matchesUsed + 1 });
  }

  async function tailorFor(job: Job) {
    if (!isGold) { onUpgrade('tailor'); return; }
    const r = await fetch('/api/agent-tailor', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ resume: profile.resume, job, plan }),
    });
    if (r.status === 402) { onUpgrade('tailor'); return; }
    const d = await r.json();
    setTailored({ job, ...d });
  }

  function apply(job: Job) {
    if (job.applyUrl) {
      window.open(job.applyUrl, '_blank', 'noopener,noreferrer');
      addApplication(job, 'applied');
      return;
    }
    if (!planObj.features.autoApply) { onUpgrade('autoApply'); return; }
    setApplying(job);
  }

  function JobCard({ job }: { job: Job }) {
    const sc = scores[job.id];
    const belowThreshold = sc && sc.score < threshold;
    const sm = SOURCE_META[job.source || 'direct'] || SOURCE_META.direct;
    const isGoldOnlyJob = job.planRequired === 'gold';
    return (
      <div style={{ background: "var(--card)", border: `1px solid ${isGoldOnlyJob ? 'rgba(217,119,6,0.25)' : 'var(--border-subtle)'}`,
        borderRadius: 14, padding: 14, transition: 'all 0.2s', boxShadow: '0 1px 4px rgba(0,0,0,0.04)' }}>
        {isGoldOnlyJob && (
          <div style={{ fontSize: 10, fontWeight: 800, color: '#92400e', background: 'rgba(217,119,6,0.08)',
            border: '1px solid rgba(217,119,6,0.2)', borderRadius: 6, padding: '2px 8px',
            display: 'inline-flex', alignItems: 'center', gap: 4, marginBottom: 8 }}>
            <Crown size={12} /> Gold Exclusive
          </div>
        )}
        {job.isAdminJob && (
          <div style={{ fontSize: 10, fontWeight: 700, color: 'var(--accent-secondary)', background: 'rgba(124,58,237,0.06)',
            border: '1px solid rgba(124,58,237,0.15)', borderRadius: 6, padding: '2px 8px',
            display: 'inline-flex', alignItems: 'center', gap: 4, marginBottom: 8, marginLeft: isGoldOnlyJob ? 6 : 0 }}>
            ✦ Reshire Featured
          </div>
        )}
        <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
          {sc ? (
            <div style={{ width: 46, height: 46, borderRadius: 10, display: 'grid', placeItems: 'center',
              fontWeight: 700, fontSize: 13, flexShrink: 0, fontFamily: 'Syne, sans-serif',
              background: sc.score >= 75 ? 'rgba(22,163,74,0.10)' : sc.score >= 55 ? 'rgba(200,169,81,0.10)' : '#f5f5f5',
              color: sc.score >= 75 ? '#16a34a' : sc.score >= 55 ? 'var(--accent-primary)' : 'var(--text-muted)',
            }}>{sc.score}%</div>
          ) : (
            <button onClick={() => scoreJob(job)} title="Get match score"
              style={{ width: 46, height: 46, borderRadius: 10, display: 'grid', placeItems: 'center',
                fontSize: 11, fontWeight: 600, cursor: 'pointer', border: '1.5px dashed var(--border)',
                background: 'var(--card)', color: 'var(--text-muted)', flexShrink: 0, fontFamily: 'DM Sans, sans-serif' }}>
              score
            </button>
          )}
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap', alignItems: 'flex-start' }}>
              <strong style={{ fontSize: 14, color: 'var(--text-primary)', fontFamily: 'Syne, sans-serif' }}>{job.title}</strong>
              <div style={{ display: 'flex', gap: 6, alignItems: 'center', flexWrap: 'wrap' }}>
                {job.live && <LiveDot />}
                {job.source && job.source !== 'reshire' && <SourceBadge source={job.source} />}
                {job.postedAt && <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>{job.postedAt}</span>}
              </div>
            </div>
            <div style={{ fontSize: 12, color: 'var(--accent-primary)', fontWeight: 600, margin: '2px 0 4px' }}>
              {job.company} · <span style={{ color: 'var(--text-muted)', fontWeight: 400 }}>{job.remote ? 'Remote' : job.location}</span>
              {job.salary && <span style={{ marginLeft: 8, color: '#16a34a', fontWeight: 700 }}>{job.salary}</span>}
            </div>
            {job.summary && <p style={{ fontSize: 13, color: 'var(--text-secondary)', margin: '0 0 8px', lineHeight: 1.5 }}>{job.summary}</p>}
            {job.requirements && job.requirements.length > 0 && (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, marginBottom: 8 }}>
                {job.requirements.slice(0, 5).map((r, i) => (
                  <span key={i} style={{ fontSize: 11, background: '#f5f5f5', color: 'var(--text-secondary)',
                    padding: '2px 8px', borderRadius: 12, border: '1px solid var(--border-subtle)' }}>{r}</span>
                ))}
              </div>
            )}
            {sc?.reasons?.length > 0 && (
              <p style={{ fontSize: 12, margin: '4px 0 0', color: '#16a34a' }}>✓ {sc.reasons.join(' · ')}</p>
            )}
            {sc?.missing?.length > 0 && (
              <p style={{ fontSize: 12, margin: '2px 0 0', color: 'var(--text-muted)' }}>Missing: {sc.missing.join(', ')}</p>
            )}
            {job.applyUrl && (
              <p style={{ fontSize: 11, margin: '4px 0 0', color: 'var(--text-muted)', wordBreak: 'break-all', display: 'flex', alignItems: 'center', gap: 6 }}>
                <LinkIcon size={12} /> <a href={job.applyUrl} target="_blank" rel="noopener noreferrer" style={{ color: 'inherit', textDecoration: 'underline' }}>
                  {job.applyUrl.length > 70 ? job.applyUrl.slice(0, 70) + '…' : job.applyUrl}
                </a>
              </p>
            )}

            <div style={{ display: 'flex', gap: 8, marginTop: 10, flexWrap: 'wrap' }}>
              {/* Tailor: Gold only */}
              {isGold ? (
                <button onClick={() => tailorFor(job)}
                  style={{ padding: '6px 12px', borderRadius: 8, border: '1px solid var(--border-subtle)', background: "var(--card)",
                    fontSize: 12, fontWeight: 600, cursor: 'pointer', color: 'var(--text-secondary)', fontFamily: 'DM Sans, sans-serif' }}>
                  Tailor Resume
                </button>
              ) : (
                <GoldLock label="Tailor Resume" onUpgrade={() => onUpgrade('tailor')} />
              )}

              {/* Apply buttons */}
              {belowThreshold ? (
                <span style={{ fontSize: 12, color: 'var(--text-muted)', alignSelf: 'center' }}>
                  Below {threshold}% threshold — skipped
                </span>
              ) : job.applyOptions && job.applyOptions.length > 1 ? (
                job.applyOptions.slice(0, 3).map((opt, i) => {
                  const osm = SOURCE_META[opt.source] || SOURCE_META.direct;
                  return (
                    <button key={i}
                      style={{ padding: '6px 12px', borderRadius: 8, background: osm.bg, color: osm.color,
                        border: `1px solid ${osm.border}`, fontSize: 12, fontWeight: 700, cursor: 'pointer', fontFamily: 'DM Sans, sans-serif' }}
                      onClick={() => { window.open(opt.url, '_blank', 'noopener,noreferrer'); addApplication(job, 'applied'); }}>
                      {opt.label} ↗
                    </button>
                  );
                })
              ) : job.applyUrl ? (
                <button onClick={() => apply(job)}
                  style={{ padding: '6px 12px', borderRadius: 8, background: sm.bg, color: sm.color,
                    border: `1px solid ${sm.border}`, fontSize: 12, fontWeight: 700, cursor: 'pointer', fontFamily: 'DM Sans, sans-serif' }}>
                  Apply on {sm.label} ↗
                </button>
              ) : (
                isGold ? (
                  <button onClick={() => apply(job)}
                    style={{ padding: '6px 14px', borderRadius: 8, background: '#d97706', color: 'var(--text-primary)',
                      border: 'none', fontSize: 12, fontWeight: 700, cursor: 'pointer', fontFamily: 'DM Sans, sans-serif' }}>
                    Auto Apply
                  </button>
                ) : (
                  <GoldLock label="Auto Apply" onUpgrade={() => onUpgrade('autoApply')} />
                )
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      {/* Search bar */}
      <div style={{ display: 'flex', gap: 8 }}>
        <input placeholder="Search roles — e.g. React developer, Data Scientist"
          value={query} onChange={e => setQuery(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && search()}
          style={{ flex: 1, padding: '10px 14px', border: '1px solid var(--border-subtle)', borderRadius: 10,
            fontSize: 14, fontFamily: 'DM Sans, sans-serif', background: "var(--card)", outline: 'none', color: 'var(--text-primary)' }} />
        <button onClick={search} disabled={loading}
          style={{ padding: '10px 18px', borderRadius: 10, background: 'var(--accent-primary)', color: 'var(--text-primary)',
            fontSize: 14, fontWeight: 700, border: 'none', cursor: 'pointer', fontFamily: 'DM Sans, sans-serif',
            opacity: loading ? 0.7 : 1 }}>
          {loading ? 'Searching…' : 'Search'}
        </button>
      </div>

      {/* Platform shortcuts */}
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
        <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>Also search on:</span>
        {[
          { label: 'LinkedIn ↗', bg: '#e8f4fd', color: '#0077b5', border: '#b3d9f2',
            url: () => `https://www.linkedin.com/jobs/search/?keywords=${encodeURIComponent(query || 'software developer')}&location=${encodeURIComponent(profile.location || 'India')}&f_TPR=r86400` },
          { label: 'Naukri ↗', bg: 'var(--card)3ef', color: '#e05a2b', border: '#f5c2b0',
            url: () => `https://www.naukri.com/${(query || 'software-developer').toLowerCase().trim().replace(/\s+/g, '-')}-jobs-in-${(profile.location || 'india').toLowerCase().trim().replace(/\s+/g, '-')}` },
        ].map(p => (
          <button key={p.label} onClick={() => window.open(p.url(), '_blank', 'noopener,noreferrer')}
            style={{ padding: '6px 12px', borderRadius: 8, background: p.bg, color: p.color,
              border: `1px solid ${p.border}`, fontSize: 12, fontWeight: 700, cursor: 'pointer', fontFamily: 'DM Sans, sans-serif' }}>
            {p.label}
          </button>
        ))}
      </div>

      {/* URL paste — only for pro/gold */}
      {(isPro || isGold) && (
        <div style={{ background: "var(--card)", border: '1px solid var(--border-subtle)', borderRadius: 14, padding: 14 }}>
          <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)', marginBottom: 4 }}>Paste a job URL</div>
          <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 10 }}>
            Paste any LinkedIn, Naukri, Indeed, or company career page URL.
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <input placeholder="https://www.linkedin.com/jobs/view/…"
              value={urlInput} onChange={e => { setUrlInput(e.target.value); setUrlError(''); }}
              onKeyDown={e => e.key === 'Enter' && addFromUrl()}
              style={{ flex: 1, padding: '9px 12px', border: '1px solid var(--border-subtle)', borderRadius: 9,
                fontSize: 13, fontFamily: 'DM Sans, sans-serif', background: "var(--card)", outline: 'none', color: 'var(--text-primary)' }} />
            <button onClick={addFromUrl} disabled={urlLoading || !urlInput.trim()}
              style={{ padding: '9px 16px', borderRadius: 9, background: 'var(--accent-primary)', color: 'var(--text-primary)',
                fontSize: 13, fontWeight: 700, border: 'none', cursor: 'pointer', fontFamily: 'DM Sans, sans-serif',
                opacity: (urlLoading || !urlInput.trim()) ? 0.6 : 1 }}>
              {urlLoading ? 'Adding…' : 'Add Job'}
            </button>
          </div>
          {urlError   && <p style={{ fontSize: 12, color: '#dc2626', marginTop: 6 }}>{urlError}</p>}
          {urlSuccess && <p style={{ fontSize: 12, color: '#16a34a', marginTop: 6 }}>{urlSuccess}</p>}
        </div>
      )}

      {/* Match limit warning */}
      {limitReached && (
        <div style={{ padding: 12, background: 'rgba(217,119,6,0.1)', border: '1px solid #fcd34d', borderRadius: 12, fontSize: 13, color: '#92400e' }}>
          You've used all {planObj.matchLimit} free match checks this month.{' '}
          <button onClick={() => onUpgrade('match')}
            style={{ fontWeight: 700, background: '#d97706', color: 'var(--text-primary)', border: 'none', borderRadius: 8,
              padding: '4px 12px', cursor: 'pointer', fontSize: 12, marginLeft: 8, fontFamily: 'DM Sans, sans-serif' }}>
            Upgrade
          </button>
        </div>
      )}

      {/* Apply animation */}
      {applying && (
        <ApplyAnimation job={applying} onClose={() => setApplying(null)}
          onDone={() => { addApplication(applying, 'applied'); setApplying(null); }} />
      )}

      {/* Tailored resume panel */}
      {tailored && (
        <div style={{ background: "var(--card)", border: '1px solid var(--border-subtle)', borderRadius: 14, padding: 16 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10, alignItems: 'center' }}>
            <strong style={{ fontSize: 14 }}>Tailored for {tailored.job.title}</strong>
            <button onClick={() => setTailored(null)}
              style={{ padding: '5px 12px', borderRadius: 8, border: '1px solid var(--border-subtle)', background: "var(--card)",
                fontSize: 12, cursor: 'pointer', fontFamily: 'DM Sans, sans-serif' }}>Close</button>
          </div>
          {tailored.changes?.length > 0 && (
            <ul style={{ margin: '4px 0', paddingLeft: 18, fontSize: 13, color: 'var(--text-primary)' }}>
              {tailored.changes.map((c, i) => <li key={i}>{c}</li>)}
            </ul>
          )}
          {tailored.gaps?.length > 0 && (
            <p style={{ fontSize: 13, color: '#dc2626', marginTop: 4 }}>Honest gaps: {tailored.gaps.join(', ')}</p>
          )}
          <textarea readOnly value={tailored.tailored}
            style={{ width: '100%', marginTop: 10, minHeight: 140, padding: '10px 12px',
              border: '1px solid var(--border-subtle)', borderRadius: 10, fontSize: 13, fontFamily: 'DM Sans, sans-serif',
              background: 'var(--card)', resize: 'vertical', boxSizing: 'border-box', color: 'var(--text-primary)' }} />
        </div>
      )}

      {/* Live Jobs section */}
      <div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16, flexWrap: 'wrap', gap: 8 }}>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <strong style={{ fontSize: 14, color: 'var(--text-primary)', fontFamily: 'Syne, sans-serif' }}>Live Jobs Feed</strong>
            {liveInfo && <LiveDot />}
            {isAdmin && (
              <Link href="/admin/jobs" style={{ fontSize: 11, color: 'var(--accent-primary)', textDecoration: 'underline', fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                <Briefcase size={12} /> Manage Jobs (Admin)
              </Link>
            )}
          </div>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            {liveInfo && ageDisplay && <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>Updated {ageDisplay}</span>}
            <button onClick={() => fetchLive(true)} disabled={liveLoading}
              style={{ padding: '5px 12px', borderRadius: 8, border: '1px solid var(--border-subtle)', background: "var(--card)",
                fontSize: 12, fontWeight: 600, cursor: 'pointer', color: 'var(--text-secondary)', fontFamily: 'DM Sans, sans-serif',
                opacity: liveLoading ? 0.6 : 1 }}>
              {liveLoading ? 'Fetching…' : '↻ Refresh'}
            </button>
          </div>
        </div>

        {/* Free user tier wall */}
        {tierBlocked && <FreeUpgradeWall onUpgrade={() => onUpgrade('jobs')} />}

        {!tierBlocked && liveLoading && !liveJobs.length && (
          <div style={{ padding: 20, textAlign: 'center', color: 'var(--text-muted)', fontSize: 13,
            background: "var(--card)", border: '1px solid var(--border-subtle)', borderRadius: 14 }}>
            Fetching live jobs…
          </div>
        )}
        {!tierBlocked && liveError && !liveJobs.length && (
          <div style={{ padding: 14, fontSize: 13, color: '#dc2626', background: "var(--card)",
            border: '1px solid var(--border-subtle)', borderRadius: 14 }}>
            {liveError}
          </div>
        )}
        {!tierBlocked && liveJobs.length > 0 && (() => {
          const linkedin = liveJobs.filter(j => j.source === 'linkedin');
          const naukri = liveJobs.filter(j => j.source === 'naukri');
          const other = liveJobs.filter(j => j.source !== 'linkedin' && j.source !== 'naukri');

          return (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
              {/* LinkedIn Jobs */}
              <div style={{ background: 'var(--card)', border: '1px solid var(--border-subtle)', borderRadius: 16, padding: 16 }}>
                <h3 style={{ fontSize: 13, fontWeight: 700, color: '#0077b5', textTransform: 'uppercase', letterSpacing: '0.05em', marginTop: 0, marginBottom: 12, display: 'flex', alignItems: 'center', gap: 6 }}>
                  <span style={{ width: 8, height: 8, borderRadius: '50%', background: '#0077b5' }} />
                  LinkedIn Jobs ({linkedin.length})
                </h3>
                {linkedin.length === 0 ? (
                  <p style={{ fontSize: 12, color: 'var(--text-muted)', margin: '4px 0 0' }}>No matching LinkedIn jobs found.</p>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                    {linkedin.map(job => <JobCard key={job.id} job={job} />)}
                  </div>
                )}
              </div>

              {/* Naukri Jobs */}
              <div style={{ background: 'var(--card)cfb', border: '1px solid #fed7aa', borderRadius: 16, padding: 16 }}>
                <h3 style={{ fontSize: 13, fontWeight: 700, color: '#e05a2b', textTransform: 'uppercase', letterSpacing: '0.05em', marginTop: 0, marginBottom: 12, display: 'flex', alignItems: 'center', gap: 6 }}>
                  <span style={{ width: 8, height: 8, borderRadius: '50%', background: '#e05a2b' }} />
                  Naukri Jobs ({naukri.length})
                </h3>
                {naukri.length === 0 ? (
                  <p style={{ fontSize: 12, color: 'var(--text-muted)', margin: '4px 0 0' }}>No matching Naukri jobs found.</p>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                    {naukri.map(job => <JobCard key={job.id} job={job} />)}
                  </div>
                )}
              </div>

              {/* Other Job Portals */}
              <div style={{ background: '#fafafa', border: '1px solid #e5e5e5', borderRadius: 16, padding: 16 }}>
                <h3 style={{ fontSize: 13, fontWeight: 700, color: 'var(--accent-primary)', textTransform: 'uppercase', letterSpacing: '0.05em', marginTop: 0, marginBottom: 12, display: 'flex', alignItems: 'center', gap: 6 }}>
                  <span style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--accent-primary)' }} />
                  Other Job Portals ({other.length})
                </h3>
                {other.length === 0 ? (
                  <p style={{ fontSize: 12, color: 'var(--text-muted)', margin: '4px 0 0' }}>No other matching jobs found.</p>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                    {other.map(job => <JobCard key={job.id} job={job} />)}
                  </div>
                )}
              </div>
            </div>
          );
        })()}
      </div>

      {/* Reshire suggested jobs */}
      {!tierBlocked && jobs.length > 0 && (
        <>
          <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em', marginTop: 8 }}>
            Reshire Suggested
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {jobs.map(job => <JobCard key={job.id} job={job} />)}
          </div>
        </>
      )}
    </div>
  );
}

// ─── Apply Animation ──────────────────────────────────────────────────────────

const APPLY_STEPS = [
  { key: 'match',  label: 'Confirming match score' },
  { key: 'tailor', label: 'Tailoring your resume' },
  { key: 'fill',   label: 'Filling the application' },
  { key: 'submit', label: 'Submitting (with your sign-off)' },
  { key: 'track',  label: 'Added to tracker' },
];

function ApplyAnimation({ job, onDone, onClose }: { job: Job; onDone: () => void; onClose: () => void }) {
  const [active, setActive] = useState(0);
  useEffect(() => {
    if (active >= APPLY_STEPS.length) { const t = setTimeout(() => onDone?.(), 600); return () => clearTimeout(t); }
    const t = setTimeout(() => setActive(a => a + 1), 900);
    return () => clearTimeout(t);
  }, [active, onDone]);
  const pct = Math.min(100, Math.round((active / APPLY_STEPS.length) * 100));
  return (
    <div style={{ background: "var(--card)", border: '1px solid var(--border-subtle)', borderRadius: 14, padding: 18, position: 'relative', overflow: 'hidden' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10, alignItems: 'center' }}>
        <div>
          <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>Applying</div>
          <strong style={{ fontSize: 14 }}>{job.title}</strong>{' '}
          <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>· {job.company}</span>
        </div>
        <button onClick={onClose} style={{ padding: '5px 12px', borderRadius: 8, border: '1px solid var(--border-subtle)', background: "var(--card)", fontSize: 12, cursor: 'pointer', fontFamily: 'DM Sans, sans-serif' }}>Close</button>
      </div>
      <div style={{ height: 3, background: 'var(--border-subtle)', borderRadius: 2, marginBottom: 12 }}>
        <div style={{ height: '100%', borderRadius: 2, background: '#d97706', width: `${pct}%`, transition: 'width 0.5s ease' }} />
      </div>
      {APPLY_STEPS.map((s, i) => {
        const done = i < active; const running = i === active && active < APPLY_STEPS.length;
        return (
          <div key={s.key} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 4px', opacity: (done || running) ? 1 : 0.35, transition: 'opacity 0.4s' }}>
            <div style={{ width: 28, height: 28, borderRadius: '50%', border: `2px solid ${done ? '#16a34a' : running ? '#d97706' : 'var(--border-subtle)'}`,
              display: 'grid', placeItems: 'center', fontSize: 12, color: done ? '#16a34a' : running ? '#d97706' : 'var(--text-muted)', flexShrink: 0,
              animation: running ? 'agentSpin 1s linear infinite' : 'none' }}>
              {done ? '✓' : running ? '◌' : i + 1}
            </div>
            <span style={{ fontSize: 13, color: 'var(--text-primary)' }}>{s.label}</span>
          </div>
        );
      })}
      {active >= APPLY_STEPS.length && (
        <p style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 8 }}>Done — review the submission in your Tracker.</p>
      )}
    </div>
  );
}

// ─── Tracker ──────────────────────────────────────────────────────────────────

const STAGES = [
  { key: 'applied', label: 'Applied' },
  { key: 'screening', label: 'Screening' },
  { key: 'interview', label: 'Interview' },
  { key: 'offer', label: 'Offer' },
];

function Tracker({ onUpgrade }: { onUpgrade: (f: string) => void }) {
  const { applications, moveApplication, plan } = useApp();
  const isGold = plan === 'gold';

  if (!isGold) {
    return (
      <div style={{ background: "var(--card)", border: '1px solid var(--border-subtle)', borderRadius: 16, padding: 40, textAlign: 'center' }}>
        <div style={{ fontSize: 48, marginBottom: 14 }}>📋</div>
        <h3 style={{ fontFamily: 'Syne, sans-serif', fontSize: 20, fontWeight: 800, color: 'var(--text-primary)', marginBottom: 8 }}>Application Tracker</h3>
        <p style={{ fontSize: 14, color: 'var(--text-secondary)', maxWidth: 360, margin: '0 auto 24px', lineHeight: 1.65 }}>
          Track every application from Applied → Offer, auto-updated as the agent works. Gold users only.
        </p>
        <button onClick={() => onUpgrade('tracker')}
          style={{ padding: '13px 32px', borderRadius: 12, background: 'linear-gradient(135deg, #d97706, #f59e0b)',
            color: '#1e1b4b', fontSize: 14, fontWeight: 800, border: 'none', cursor: 'pointer',
            fontFamily: 'DM Sans, sans-serif', boxShadow: '0 4px 16px rgba(217,119,6,0.35)' }}>
          👑 Unlock with Gold — ₹299/mo
        </button>
      </div>
    );
  }
  return (
    <div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12 }} className="tracker-kanban">
        {STAGES.map(st => {
          const items = applications.filter(a => a.stage === st.key);
          return (
            <div key={st.key} style={{ background: 'var(--card)', border: '1px solid var(--border-subtle)', borderRadius: 14, padding: 10, minHeight: 120 }}>
              <h4 style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-secondary)', margin: '2px 4px 10px', display: 'flex', justifyContent: 'space-between', fontFamily: 'DM Sans, sans-serif' }}>
                <span>{st.label}</span><span style={{ color: 'var(--text-muted)' }}>{items.length}</span>
              </h4>
              {items.map(a => (
                <div key={a.id} style={{ background: "var(--card)", border: '1px solid var(--border-subtle)', borderRadius: 9, padding: '9px 10px', marginBottom: 8, fontSize: 13 }}>
                  <div style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{a.title}</div>
                  <div style={{ color: 'var(--text-muted)', fontSize: 12 }}>{a.company}</div>
                  <div style={{ display: 'flex', gap: 6, marginTop: 6, flexWrap: 'wrap' }}>
                    {STAGES.filter(s => s.key !== st.key).map(s => (
                      <button key={s.key} onClick={() => moveApplication(a.id, s.key)}
                        style={{ padding: '3px 8px', borderRadius: 6, border: '1px solid var(--border-subtle)', background: "var(--card)",
                          fontSize: 11, cursor: 'pointer', color: 'var(--text-secondary)', fontFamily: 'DM Sans, sans-serif' }}>
                        → {s.label}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
              {items.length === 0 && <div style={{ fontSize: 12, color: 'var(--text-muted)', padding: '4px 6px' }}>Empty</div>}
            </div>
          );
        })}
      </div>
      {applications.length === 0 && (
        <p style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 12 }}>
          Nothing here yet — apply to a job and it lands in "Applied".
        </p>
      )}
    </div>
  );
}

// ─── Pricing Tiers ────────────────────────────────────────────────────────────

function PricingTiers() {
  const { plan } = useApp();
  const FEATURES: [string, string][] = [
    ['match', 'Match score'],
    ['tailor', 'Resume tailor (Gold only)'],
    ['autoApply', 'Auto apply (Gold only)'],
    ['tracker', 'Application tracker (Gold only)'],
  ];
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16 }} className="pricing-grid">
      {Object.values(PLANS).map(p => {
        const featured = p.id === 'gold';
        const current = plan === p.id;
        return (
          <div key={p.id} style={{ background: "var(--card)", border: `${featured ? '2px solid #d97706' : '1px solid var(--border-subtle)'}`,
            borderRadius: 16, padding: 20, display: 'flex', flexDirection: 'column',
            boxShadow: featured ? '0 4px 20px rgba(217,119,6,0.15)' : 'none' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <strong style={{ fontSize: 16, fontFamily: 'Syne, sans-serif', color: 'var(--text-primary)' }}>{p.name}</strong>
              {featured && <span style={{ fontSize: 10, fontWeight: 700, padding: '3px 10px', borderRadius: 99, background: 'rgba(217,119,6,0.10)', color: '#d97706', border: '1px solid rgba(217,119,6,0.2)' }}>👑 Best</span>}
              {p.id === 'pro' && <span style={{ fontSize: 10, fontWeight: 700, padding: '3px 10px', borderRadius: 99, background: 'rgba(200,169,81,0.10)', color: 'var(--accent-primary)', border: '1px solid rgba(200,169,81,0.2)' }}>Popular</span>}
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', marginTop: 6 }}>
              {'originalPrice' in p && p.originalPrice && (
                <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                  <span style={{ fontSize: 12, textDecoration: 'line-through', color: 'var(--text-muted)', fontWeight: 600, fontFamily: 'Syne, sans-serif' }}>
                    ₹{p.originalPrice}
                  </span>
                  <span style={{ fontSize: 8, fontWeight: 700, background: 'rgba(220,38,38,0.1)', color: '#dc2626', padding: '1px 5px', borderRadius: 99, textTransform: 'uppercase', letterSpacing: '0.05em', fontFamily: 'DM Sans, sans-serif' }}>
                    20 Days Offer
                  </span>
                </div>
              )}
              <div style={{ fontFamily: 'Syne, sans-serif', fontSize: 28, fontWeight: 700, color: 'var(--text-primary)' }}>
                ₹{p.price}<span style={{ fontSize: 14, color: 'var(--text-muted)', fontWeight: 400, fontFamily: 'DM Sans, sans-serif' }}>/mo</span>
              </div>
            </div>
            <p style={{ fontSize: 13, color: 'var(--text-muted)', margin: '4px 0 14px', fontFamily: 'DM Sans, sans-serif' }}>{p.blurb}</p>
            <div style={{ borderTop: '1px solid var(--border-subtle)', paddingTop: 12, flex: 1 }}>
              {FEATURES.map(([k, label]) => {
                const feat = (p.features as Record<string, boolean>)[k];
                return (
                  <div key={k} style={{ display: 'flex', gap: 10, alignItems: 'center', padding: '6px 0', fontSize: 14 }}>
                    <span style={{ color: feat ? '#16a34a' : 'var(--border-subtle)', fontWeight: 700 }}>{feat ? '✓' : '—'}</span>
                    <span style={{ color: feat ? 'var(--text-primary)' : 'var(--text-muted)', fontFamily: 'DM Sans, sans-serif' }}>
                      {label}{k === 'match' && p.matchLimit !== Infinity ? ` · ${p.matchLimit}/mo` : ''}
                    </span>
                  </div>
                );
              })}
            </div>
            <Link href="/dashboard/settings"
              style={{ display: 'block', textAlign: 'center', marginTop: 14, padding: '11px', borderRadius: 11,
                background: current ? 'var(--bg)' : p.id === 'gold' ? '#d97706' : 'var(--accent-primary)',
                color: current ? 'var(--text-muted)' : 'var(--text-primary)', fontSize: 14, fontWeight: 700, textDecoration: 'none',
                fontFamily: 'DM Sans, sans-serif', pointerEvents: current ? 'none' : 'auto',
                border: 'none', cursor: current ? 'not-allowed' : 'pointer' }}>
              {current ? 'Current plan' : p.id === 'free' ? 'Downgrade' : `Choose ${p.name}`}
            </Link>
          </div>
        );
      })}
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function ChromeAgentPage() {
  const [tab, setTab] = useState<'apply' | 'tracker' | 'plans'>('apply');
  const [upgradeFor, setUpgradeFor] = useState<string | null>(null);
  const [authChecked, setAuthChecked] = useState(false);
  const [isGuest, setIsGuest] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setIsGuest(!session);
      setAuthChecked(true);
    });
  }, []);

  const onUpgrade = (feature: string) => { setUpgradeFor(feature); setTab('plans'); };

  if (!authChecked) {
    return (
      <div style={{ background: 'var(--bg)', minHeight: '100vh' }}>
        <DashboardHeader title="Chrome Agent ⚡" subtitle="Apply on autopilot — one profile, every job" />
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', paddingTop: 80 }}>
          <div style={{ width: 32, height: 32, border: '3px solid var(--border-subtle)', borderTopColor: 'var(--accent-primary)', borderRadius: '50%', animation: 'agentSpin 0.8s linear infinite' }} />
          <style>{`@keyframes agentSpin { to { transform: rotate(360deg); } }`}</style>
        </div>
      </div>
    );
  }

  if (isGuest) {
    return (
      <div style={{ background: 'var(--bg)', minHeight: '100vh' }}>
        <DashboardHeader title="Chrome Agent ⚡" subtitle="Apply on autopilot — one profile, every job" />
        <div style={{ maxWidth: 480, margin: '80px auto', padding: '0 24px', textAlign: 'center' }}>
          <div style={{ fontSize: 56, marginBottom: 16 }}>⚡</div>
          <h2 style={{ fontFamily: 'Syne, sans-serif', fontSize: 24, fontWeight: 800, color: 'var(--text-primary)', marginBottom: 10 }}>
            Sign in to use Chrome Agent
          </h2>
          <p style={{ fontSize: 14, color: 'var(--text-secondary)', lineHeight: 1.7, marginBottom: 28, fontFamily: 'DM Sans, sans-serif' }}>
            Chrome Agent is available to registered users. Create a free account to get started.
          </p>
          <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link href="/auth/signup" style={{ display: 'inline-flex', alignItems: 'center', gap: 7, padding: '12px 28px', borderRadius: 12, background: 'var(--accent-primary)', color: 'var(--text-primary)', fontSize: 14, fontWeight: 700, textDecoration: 'none', fontFamily: 'DM Sans, sans-serif' }}>
              Create Free Account
            </Link>
            <Link href="/auth/login" style={{ display: 'inline-flex', alignItems: 'center', gap: 7, padding: '12px 28px', borderRadius: 12, background: "var(--card)", color: 'var(--text-primary)', fontSize: 14, fontWeight: 600, textDecoration: 'none', fontFamily: 'DM Sans, sans-serif', border: '1px solid var(--border-subtle)' }}>
              Sign In
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <AppProvider>
      <ChromeAgentInner tab={tab} setTab={setTab} upgradeFor={upgradeFor} onUpgrade={onUpgrade} />
    </AppProvider>
  );
}

function ChromeAgentInner({
  tab, setTab, upgradeFor, onUpgrade
}: {
  tab: 'apply' | 'tracker' | 'plans';
  setTab: (t: 'apply' | 'tracker' | 'plans') => void;
  upgradeFor: string | null;
  onUpgrade: (f: string) => void;
}) {
  const { plan, planObj, ready } = useApp();
  if (!ready) return null;
  const isGold = plan === 'gold';

  return (
    <>
      <style>{`
        @keyframes agentPulse { 0%,100%{opacity:1} 50%{opacity:.4} }
        @keyframes agentSpin  { to { transform: rotate(360deg); } }
        .tracker-kanban { display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; }
        .pricing-grid   { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; }
        .agent-layout   { display: grid; grid-template-columns: 300px 1fr; gap: 20px; align-items: start; }
        .profile-grid   { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
        .agent-container { max-width: 1200px; margin: 0 auto; padding: 28px; }
        @media (max-width: 900px) { .agent-layout { grid-template-columns: 1fr; } }
        @media (max-width: 760px) { 
          .tracker-kanban { grid-template-columns: repeat(2, 1fr); } 
          .pricing-grid { grid-template-columns: 1fr; } 
        }
        @media (max-width: 480px) { 
          .tracker-kanban { grid-template-columns: 1fr; } 
          .profile-grid { grid-template-columns: 1fr; }
          .agent-container { padding: 16px; }
        }
      `}</style>

      <div style={{ background: 'var(--bg)', minHeight: '100vh' }}>
        <DashboardHeader title="Chrome Agent" subtitle="One profile. AI scores each job, tailors your resume, applies above your threshold." />

        <div className="agent-container">

          {/* Header row: plan pill + tabs */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 22, flexWrap: 'wrap', gap: 12 }}>
            <div style={{ display: 'flex', gap: 4, background: "var(--card)", border: '1px solid var(--border-subtle)', borderRadius: 99, padding: 4 }}>
              {(['apply', 'tracker', 'plans'] as const).map(t => (
                <button key={t} onClick={() => setTab(t)}
                  style={{ padding: '8px 18px', borderRadius: 99, fontSize: 13, fontWeight: 600, border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6,
                    background: tab === t ? 'var(--text-primary)' : 'transparent', color: tab === t ? 'var(--bg)' : 'var(--text-secondary)',
                    fontFamily: 'DM Sans, sans-serif', transition: 'all 0.2s' }}>
                  {t === 'apply' ? <><Zap size={14} /> Apply</> : t === 'tracker' ? <><ClipboardList size={14} /> Tracker</> : <><Package size={14} /> Plans</>}
                </button>
              ))}
            </div>
            <button onClick={() => setTab('plans')}
              style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 13, padding: '6px 14px',
                borderRadius: 99, border: '1px solid var(--border-subtle)', background: "var(--card)", cursor: 'pointer', fontFamily: 'DM Sans, sans-serif' }}>
              <span style={{ width: 8, height: 8, borderRadius: '50%',
                background: plan === 'gold' ? '#d97706' : plan === 'pro' ? 'var(--accent-primary)' : 'var(--text-muted)' }} />
              {planObj.name} plan
            </button>
          </div>

          {/* Apply tab */}
          {tab === 'apply' && (
            <>
              {/* Chrome Extension Download Card */}
              <div style={{
                background: isGold ? 'linear-gradient(135deg, #1e1b4b, #311042)' : 'linear-gradient(135deg, var(--card), #292524)',
                color: 'var(--text-primary)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 16,
                padding: '20px 24px', marginBottom: 20, display: 'flex', justifyContent: 'space-between',
                alignItems: 'center', flexWrap: 'wrap', gap: 16, boxShadow: '0 4px 20px rgba(0,0,0,0.08)'
              }}>
                <div style={{ flex: 1, minWidth: 280 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                    <Plug size={20} />
                    <h3 style={{ fontSize: 16, fontWeight: 700, margin: 0, fontFamily: 'Syne, sans-serif' }}>
                      Reshire Chrome Agent Extension
                    </h3>
                    <span style={{
                      fontSize: 9, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.05em',
                      padding: '2px 8px', borderRadius: 99,
                      background: isGold ? 'rgba(245,158,11,0.2)' : 'rgba(255,255,255,0.1)',
                      color: isGold ? '#f59e0b' : 'var(--text-muted)',
                      border: isGold ? '1px solid rgba(245,158,11,0.3)' : '1px solid rgba(255,255,255,0.15)'
                    }}>
                      {isGold ? 'Gold Exclusive' : 'Locked'}
                    </span>
                  </div>
                  <p style={{ fontSize: 13, color: '#d6d3d1', margin: 0, lineHeight: 1.5 }}>
                    {isGold
                      ? <>
                          Download the extension → Open <strong style={{color:'#f59e0b'}}>chrome://extensions</strong> → Enable <em>Developer Mode</em> → <strong style={{color:'#f59e0b'}}>Drag the .crx file</strong> onto the page → Click <em>Add Extension</em>. Done! <Zap size={12} style={{ display: 'inline' }} />
                        </>
                      : 'Get the Chrome Extension to run the AI Job Agent on LinkedIn and Naukri. Gold membership required.'}
                  </p>
                </div>
                <div>
                  {isGold ? (
                    <button
                      onClick={async () => {
                        try {
                          const { data: { session } } = await (await import('@/lib/supabase')).supabase.auth.getSession();
                          if (!session) { alert('Please sign in first.'); return; }
                          const res = await fetch('/api/extension/download', {
                            headers: { Authorization: `Bearer ${session.access_token}` }
                          });
                          if (!res.ok) {
                            const err = await res.json();
                            alert(err.error || 'Download failed. Please try again.');
                            return;
                          }
                          const blob = await res.blob();
                          const url = URL.createObjectURL(blob);
                          const a = document.createElement('a');
                          a.href = url;
                          a.download = 'reshire-chrome-agent.zip';
                          document.body.appendChild(a);
                          a.click();
                          setTimeout(() => { URL.revokeObjectURL(url); a.remove(); }, 1000);
                        } catch (e: any) {
                          alert('Download error: ' + (e.message || 'Unknown error'));
                        }
                      }}
                      style={{
                        display: 'inline-flex', alignItems: 'center', gap: 8, padding: '10px 20px',
                        borderRadius: 10, background: '#f59e0b', color: '#1e1b4b', fontWeight: 700,
                        fontSize: 13, border: 'none', cursor: 'pointer',
                        transition: 'all 0.2s', fontFamily: 'DM Sans, sans-serif'
                      }}>
                      <span>⬇️</span> Add to Chrome (.crx)
                    </button>
                  ) : (
                    <button onClick={() => setTab('plans')}
                      style={{
                        display: 'inline-flex', alignItems: 'center', gap: 8, padding: '10px 20px',
                        borderRadius: 10, background: 'rgba(255,255,255,0.08)', color: "var(--text-primary)", fontWeight: 700,
                        fontSize: 13, border: '1px solid rgba(255,255,255,0.15)', cursor: 'pointer',
                        transition: 'all 0.2s', fontFamily: 'DM Sans, sans-serif'
                      }}>
                      <span>🔒</span> Upgrade to Gold to Download
                    </button>
                  )}
                </div>
              </div>

              <div className="agent-layout">
                <ProfilePanel />
                <JobFeed onUpgrade={onUpgrade} />
              </div>
            </>
          )}

          {/* Tracker tab */}
          {tab === 'tracker' && <Tracker onUpgrade={onUpgrade} />}

          {/* Plans tab */}
          {tab === 'plans' && (
            <div>
              {upgradeFor && (
                <div style={{ padding: '10px 16px', background: 'rgba(217,119,6,0.1)', border: '1px solid #fcd34d', borderRadius: 12,
                  fontSize: 13, color: '#92400e', marginBottom: 16, fontFamily: 'DM Sans, sans-serif' }}>
                  ⚡ That feature requires a higher plan — here's what unlocks it.
                </div>
              )}
              <PricingTiers />
            </div>
          )}
        </div>
      </div>
    </>
  );
}

