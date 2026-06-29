'use client';
import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import DashboardHeader from '@/components/dashboard/DashboardHeader';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import { Briefcase, FileText, Search, Play, Copy, UploadCloud, SearchCode, Target, HelpCircle, FileSearch, Navigation, Crosshair } from 'lucide-react';


const PLATFORMS = [
  {
    name: 'LinkedIn',
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="var(--accent-secondary)">
        <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
      </svg>
    ),
    bg: 'rgba(200,169,81,0.05)',
    border: 'rgba(200,169,81,0.2)',
    color: 'var(--accent-secondary)',
    desc: 'Scans your LinkedIn profile — work history, skills, education, certifications, and summary.',
    url: 'https://linkedin.com',
  },
  {
    name: 'Naukri',
    icon: <span style={{ fontSize: 22 }}><Briefcase size={24} /></span>,
    bg: 'var(--card)7ED',
    border: '#FED7AA',
    color: '#C2410C',
    desc: 'Extracts your complete Naukri resume profile including all experience and skills data.',
    url: 'https://naukri.com',
  },
  {
    name: 'Foundit',
    icon: <span style={{ fontSize: 22 }}>🔍</span>,
    bg: '#F0FDF4',
    border: '#BBF7D0',
    color: '#15803D',
    desc: 'Reads your Foundit (Monster India) profile and pulls all structured resume data.',
    url: 'https://foundit.in',
  },
  {
    name: 'Shine',
    icon: <span style={{ fontSize: 22 }}>⭐</span>,
    bg: 'var(--card)1F2',
    border: '#FECDD3',
    color: '#BE123C',
    desc: 'Captures your Shine.com profile resume and formats it for AI analysis.',
    url: 'https://shine.com',
  },
  {
    name: 'Indeed',
    icon: <span style={{ fontSize: 22 }}>🔎</span>,
    bg: '#FEFCE8',
    border: '#FEF08A',
    color: '#A16207',
    desc: 'Pulls your Indeed resume profile including skills, experience, and job preferences.',
    url: 'https://in.indeed.com',
  },
  {
    name: 'Internshala',
    icon: <span style={{ fontSize: 22 }}>🎓</span>,
    bg: 'rgba(200,169,81,0.05)',
    border: 'rgba(200,169,81,0.2)',
    color: '#1E40AF',
    desc: 'Scans your Internshala profile — great for freshers, students, and early-career profiles.',
    url: 'https://internshala.com',
  },
];

const STEPS = [
  {
    num: 1,
    title: 'Install the Extension',
    desc: 'Add ReshireAI Chrome Extension from the Chrome Web Store. It takes under 10 seconds.',
    icon: '🧩',
    accent: 'var(--accent-primary)',
  },
  {
    num: 2,
    title: 'Open any job platform',
    desc: 'Navigate to your profile on LinkedIn, Naukri, Foundit, Shine, Indeed, or Internshala.',
    icon: '🌐',
    accent: 'var(--accent-secondary)',
  },
  {
    num: 3,
    title: 'Click the extension',
    desc: 'Click the ReshireAI icon in your Chrome toolbar. It scans the page automatically.',
    icon: '⚡',
    accent: 'var(--accent-primary)',
  },
  {
    num: 4,
    title: 'Get your content ready',
    desc: 'Your full profile is extracted, structured, and ready to import into your resume builder.',
    icon: '✅',
    accent: '#16a34a',
  },
];

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, delay: i * 0.08, ease: [0.22, 1, 0.36, 1] as const }
  })
};

const staggerContainer = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.05 } }
};

export default function JobAnalyzerPage() {
  const [isPro, setIsPro] = useState(false);
  const [loading, setLoading] = useState(true);
  
  // Wishlist state
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [msg, setMsg] = useState('');

  useEffect(() => {
    const check = async () => {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        if (!session) { setLoading(false); return; }
        
        // Prefill email
        setEmail(session.user.email ?? '');

        const res = await fetch('/api/credits', {
          headers: { Authorization: `Bearer ${session.access_token}` },
        });
        const data = await res.json();
        if (data.plan === 'pro' || data.plan === 'premium') setIsPro(true);
      } catch {}
      finally { setLoading(false); }
    };
    check();
  }, []);

  const handleJoinWishlist = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubmitting(true);
    setMsg('');
    try {
      const { error } = await supabase.from('wishlist').insert({ email: email.trim(), feature: 'chrome_extension' });
      if (error) throw error;
      setSubmitted(true);
      setMsg('🎉 Successfully joined the Chrome Extension Wishlist!');
    } catch (err) {
      setMsg('❌ Failed to join. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div style={{ background: 'var(--bg)', minHeight: '100vh', fontFamily: 'DM Sans, sans-serif' }}>
        <DashboardHeader title="Chrome Extension 🧩" subtitle="Scan any job profile in one click" />
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', paddingTop: 80 }}>
          <div style={{ width: 32, height: 32, border: '3px solid var(--border-subtle)', borderTopColor: 'var(--accent-primary)', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
          <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
        </div>
      </div>
    );
  }

  // ── PRO gate ──────────────────────────────────────────────────────────────
  if (!isPro) {
    return (
      <div style={{ background: 'var(--bg)', minHeight: '100vh', fontFamily: 'DM Sans, sans-serif' }}>
        <DashboardHeader title="Chrome Extension 🧩" subtitle="Scan any job profile in one click" />
        <div style={{ maxWidth: 560, margin: '60px auto', padding: '0 24px', textAlign: 'center' }}>
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ type: 'spring', damping: 15 }}
            style={{ width: 80, height: 80, borderRadius: 24, background: 'linear-gradient(135deg,var(--accent-primary),var(--accent-secondary))', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 24px', fontSize: 36, boxShadow: '0 8px 28px rgba(200,169,81,0.32)' }}
          >
            🧩
          </motion.div>
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            style={{ display: 'inline-block', padding: '5px 16px', borderRadius: 99, background: 'rgba(200,169,81,0.10)', border: '1px solid rgba(200,169,81,0.25)', color: 'var(--accent-primary)', fontSize: 12, fontWeight: 700, marginBottom: 16 }}
          >
            ⚡ PRO FEATURE
          </motion.div>
          <motion.h2
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            style={{ fontFamily: 'Syne,sans-serif', fontSize: 28, fontWeight: 800, color: 'var(--text-primary)', marginBottom: 12, letterSpacing: '-0.02em' }}
          >
            Chrome Extension
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            style={{ fontSize: 15, color: 'var(--text-secondary)', lineHeight: 1.75, marginBottom: 28 }}
          >
            Instantly scan your LinkedIn, Naukri, Foundit, and other profiles with one click — and get your full resume content extracted and ready to edit.
          </motion.p>

          <motion.div
            variants={staggerContainer}
            initial="hidden"
            animate="visible"
            className="analyzer-features-grid"
            style={{ marginBottom: 28, textAlign: 'left' }}
          >
            {[
              '✅ Scan LinkedIn profiles',
              '✅ Scan Naukri resumes',
              '✅ Scan Foundit profiles',
              '✅ Scan Shine & Indeed',
              '✅ Instant AI formatting',
              '✅ One-click import to builder',
            ].map((f, idx) => (
              <motion.div
                key={f}
                variants={fadeUp}
                custom={idx}
                style={{ padding: '10px 14px', background: "var(--card)", border: '1px solid var(--border-subtle)', borderRadius: 10, fontSize: 13, color: 'var(--text-primary)', fontWeight: 500 }}
              >
                {f}
              </motion.div>
            ))}
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
          >
            <Link href="/dashboard/settings" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, padding: '16px 32px', borderRadius: 14, background: 'linear-gradient(135deg,var(--accent-primary),var(--accent-secondary))', color: 'var(--text-primary)', fontSize: 16, fontWeight: 700, textDecoration: 'none', boxShadow: '0 6px 22px rgba(200,169,81,0.32)', marginBottom: 14 }}>
              ⚡ Upgrade to Pro — ₹79/mo
            </Link>
            <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>
              Includes unlimited AI credits, all templates, and full Chrome Extension access
            </p>
          </motion.div>
        </div>
      </div>
    );
  }

  // ── PRO user view ─────────────────────────────────────────────────────────
  return (
    <>
      <style>{`
        .plat-card {
          display:flex; flex-direction:column; gap:10px; padding:18px 20px;
          background: "var(--card)"; border:1.5px solid var(--border-subtle); border-radius:16px;
          transition:all 0.22s cubic-bezier(0.34,1.56,0.64,1); cursor:default;
        }
        .plat-card:hover {
          transform:translateY(-4px);
          box-shadow:0 12px 32px rgba(0,0,0,0.09);
          border-color:var(--accent-primary);
        }
        .step-card {
          display:flex; gap:16px; padding:20px 22px;
          background: "var(--card)"; border:1px solid var(--border-subtle); border-radius:16px;
          transition:all 0.2s;
        }
        .step-card:hover { box-shadow:0 6px 20px rgba(0,0,0,0.07); transform:translateY(-2px); }
        .install-btn {
          display:inline-flex; align-items:center; justify-content:center; gap:10px;
          padding:16px 36px; border-radius:14px;
          background:linear-gradient(135deg,var(--accent-primary),var(--accent-secondary));
          color:var(--text-primary); font-size:16px; font-weight:700; text-decoration:none;
          font-family:'DM Sans',sans-serif; border:none; cursor:pointer;
          box-shadow:0 6px 22px rgba(200,169,81,0.32); transition:all 0.22s;
        }
        .install-btn:hover { transform:translateY(-2px); box-shadow:0 10px 32px rgba(200,169,81,0.44); }
        .platform-link {
          display:inline-flex; align-items:center; gap:6px; padding:8px 16px;
          border-radius:9px; font-size:12px; font-weight:700;
          text-decoration:none; font-family:'DM Sans',sans-serif; transition:all 0.18s;
        }
        .wishlist-form {
          display: flex;
          gap: 10px;
          max-width: 480px;
          margin-top: 16px;
        }
        .wishlist-input {
          flex: 1;
          padding: 12px 16px;
          border-radius: 12px;
          border: 1.5px solid rgba(255,255,255,0.2);
          background: rgba(255,255,255,0.08);
          color: var(--text-primary);
          font-size: 14px;
          outline: none;
          font-family: 'DM Sans', sans-serif;
          transition: all 0.2s;
        }
        .wishlist-input:focus {
          border-color: var(--accent-muted);
          background: rgba(255,255,255,0.12);
        }
        .wishlist-submit {
          padding: 12px 24px;
          border-radius: 12px;
          border: none;
          background: "var(--card)";
          color: var(--accent-primary);
          font-weight: 700;
          font-size: 14px;
          cursor: pointer;
          font-family: 'DM Sans', sans-serif;
          transition: all 0.2s;
        }
        .wishlist-submit:hover {
          transform: translateY(-1px);
          box-shadow: 0 4px 12px rgba(255,255,255,0.2);
        }

        /* ─── RESPONSIVE STYLES ─── */
        .steps-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 14px;
        }
        .platforms-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 14px;
        }
        .hero-banner-wrap {
          background: linear-gradient(135deg,#1e1b4b,var(--accent-primary));
          border-radius: 24px;
          padding: 40px 48px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 40px;
          position: relative;
          overflow: hidden;
        }
        
        /* Mock extension styles */
        @keyframes pulseDot {
          0%, 100% { opacity: 1; transform: scale(1); }
          50% { opacity: 0.5; transform: scale(0.75); }
        }
        @keyframes floatUp {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-6px); }
        }
        .ext-popup-btn-primary {
          display: block;
          width: 100%;
          padding: 10px;
          border-radius: 8px;
          background: var(--accent-primary);
          color: var(--text-primary);
          font-size: 12px;
          font-weight: 700;
          text-align: center;
          border: none;
          cursor: pointer;
          font-family: 'DM Sans', sans-serif;
          transition: all 0.2s;
          box-sizing: border-box;
        }
        .ext-popup-btn-primary:hover { background: var(--accent-secondary); }
        .ext-popup-btn-secondary {
          display: block;
          width: 100%;
          padding: 10px;
          border-radius: 8px;
          background: var(--bg);
          color: var(--text-secondary);
          font-size: 12px;
          font-weight: 700;
          text-align: center;
          border: 1px solid var(--border);
          cursor: pointer;
          font-family: 'DM Sans', sans-serif;
          transition: all 0.2s;
          box-sizing: border-box;
        }
        .ext-popup-btn-secondary:hover { border-color: var(--text-muted); background: var(--card-hover); }

        @media (max-width: 992px) {
          .platforms-grid { grid-template-columns: repeat(2, 1fr); }
          .steps-grid { grid-template-columns: repeat(2, 1fr); }
        }
        @media (max-width: 900px) {
          .ext-mock-wrap { display: none !important; }
        }
        @media (max-width: 768px) {
          .hero-banner-wrap { padding: 32px 24px; flex-direction: column; align-items: flex-start; }
          .wishlist-form { flex-direction: column; width: 100%; }
          .wishlist-submit { width: 100%; }
        }
        @media (max-width: 576px) {
          .platforms-grid { grid-template-columns: 1fr; }
          .steps-grid { grid-template-columns: 1fr; }
        }
        .analyzer-features-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 10px; }
        .analyzer-tips-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 10px; }
        @media (max-width: 640px) {
          .analyzer-features-grid { grid-template-columns: 1fr; }
          .analyzer-tips-grid { grid-template-columns: 1fr; }
        }
      `}</style>

      <div style={{ background: 'var(--bg)', minHeight: '100vh', fontFamily: 'DM Sans, sans-serif' }}>
        <DashboardHeader
          title="Chrome Extension 🧩"
          subtitle="Scan any job profile — LinkedIn, Naukri, Foundit and more — in one click"
        />

        <div style={{ maxWidth: 1100, margin: '0 auto', padding: '32px 28px', display: 'flex', flexDirection: 'column', gap: 32 }}>

          {/* ── Hero CTA ── */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            className="hero-banner-wrap"
          >
            <div style={{ position: 'absolute', top: -60, right: -60, width: 240, height: 240, borderRadius: '50%', background: 'rgba(167,139,250,0.10)', pointerEvents: 'none' }} />
            <div style={{ position: 'absolute', inset: 0, backgroundImage: 'radial-gradient(circle,rgba(255,255,255,0.05) 1px,transparent 1px)', backgroundSize: '28px 28px', pointerEvents: 'none' }} />
            <div style={{ position: 'relative', zIndex: 1, flex: 1, minWidth: 280 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
                <div style={{ width: 10, height: 10, borderRadius: '50%', background: '#4ade80', boxShadow: '0 0 0 3px rgba(74,222,128,0.25)', animation: 'pulse 2s infinite' }} />
                <span style={{ fontSize: 13, fontWeight: 700, color: 'rgba(255,255,255,0.7)' }}>PRO · Active on your account</span>
              </div>
              <h2 style={{ fontFamily: 'Syne,sans-serif', fontSize: 28, fontWeight: 800, color: 'var(--text-primary)', margin: '0 0 10px', letterSpacing: '-0.02em' }}>
                ReshireAI Chrome Extension
              </h2>
              <p style={{ fontSize: 15, color: 'rgba(255,255,255,0.65)', lineHeight: 1.65, margin: '0 0 16px', maxWidth: 520 }}>
                Instantly scan your LinkedIn, Naukri, Foundit, and other profiles with one click — and get your full resume content extracted and ready to edit.
              </p>

              {/* Wishlist form */}
              <div style={{ marginTop: 24 }}>
                <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--accent-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', display: 'block', marginBottom: 8 }}>🚀 Chrome Extension — Coming Soon</span>
                {submitted ? (
                  <motion.div initial={{ scale: 0.9 }} animate={{ scale: 1 }} style={{ color: '#4ade80', fontWeight: 600, fontSize: 14 }}>{msg}</motion.div>
                ) : (
                  <form onSubmit={handleJoinWishlist} className="wishlist-form">
                    <input
                      type="email"
                      required
                      placeholder="Enter email to join wishlist"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="wishlist-input"
                    />
                    <button type="submit" disabled={submitting} className="wishlist-submit">
                      {submitting ? 'Joining...' : 'Join Wishlist'}
                    </button>
                  </form>
                )}
                {!submitted && msg && <p style={{ fontSize: 12, color: '#ef4444', marginTop: 6 }}>{msg}</p>}
              </div>

            </div>
            
            {/* RIGHT Column: browser mockup & extension popup */}
            <div
              className="ext-mock-wrap"
              style={{ flexShrink: 0, position: 'relative', width: 370, zIndex: 1 }}
            >
              {/* Browser window */}
              <div
                style={{
                  background: 'var(--card)',
                  border: '1px solid var(--border)',
                  borderRadius: 20,
                  overflow: 'hidden',
                  boxShadow: '0 14px 44px rgba(0,0,0,0.11)',
                }}
              >
                {/* Browser bar */}
                <div
                  style={{
                    background: 'var(--card-hover)',
                    borderBottom: '1px solid var(--border)',
                    padding: '11px 14px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8,
                  }}
                >
                  <div style={{ display: 'flex', gap: 5 }}>
                    {['#ff5f57', '#febc2e', '#28c840'].map(c => (
                      <div key={c} style={{ width: 10, height: 10, borderRadius: '50%', background: c }} />
                    ))}
                  </div>
                  <div
                    style={{
                      flex: 1,
                      background: 'var(--card)',
                      border: '1px solid var(--border)',
                      borderRadius: 6,
                      padding: '5px 10px',
                      fontSize: 11,
                      color: 'var(--text-muted)',
                      fontFamily: 'DM Sans, sans-serif',
                    }}
                  >
                    linkedin.com/jobs/view/...
                  </div>
                </div>
                {/* Fake page */}
                <div style={{ padding: 16 }}>
                  <div
                    style={{
                      background: 'var(--bg)',
                      border: '1px solid var(--border)',
                      borderRadius: 12,
                      padding: 14,
                    }}
                  >
                    <div style={{ display: 'flex', gap: 10, marginBottom: 12 }}>
                      <div style={{ width: 38, height: 38, background: 'var(--border)', borderRadius: 8, flexShrink: 0 }} />
                      <div style={{ flex: 1 }}>
                        <div style={{ height: 10, background: 'var(--border)', borderRadius: 4, marginBottom: 7, width: '70%' }} />
                        <div style={{ height: 8, background: 'var(--card-hover)', borderRadius: 4, width: '50%' }} />
                      </div>
                    </div>
                    {[100, 100, 60].map((w, j) => (
                      <div key={j} style={{ height: 7, background: 'var(--border-subtle)', borderRadius: 4, marginBottom: 6, width: `${w}%` }} />
                    ))}
                  </div>
                </div>
              </div>

              {/* Extension popup */}
              <div
                style={{
                  position: 'absolute',
                  right: -24,
                  top: 52,
                  width: 234,
                  background: 'var(--card)',
                  border: '1px solid var(--border)',
                  borderRadius: 20,
                  overflow: 'hidden',
                  boxShadow: '0 20px 56px rgba(0,0,0,0.14), 0 4px 16px rgba(0,0,0,0.07)',
                  animation: 'floatUp 3s ease-in-out infinite',
                }}
              >
                {/* Header */}
                <div
                  style={{
                    background: 'var(--bg)',
                    borderBottom: '1px solid var(--border)',
                    padding: '12px 16px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <div
                      style={{
                        width: 26,
                        height: 26,
                        borderRadius: 8,
                        background: 'linear-gradient(135deg, var(--accent-primary), var(--accent-muted))',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="var(--text-primary)">
                        <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" />
                      </svg>
                    </div>
                    <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-primary)', fontFamily: 'Syne, sans-serif' }}>
                      ReshireAI
                    </span>
                  </div>
                  <div
                    style={{
                      width: 9,
                      height: 9,
                      borderRadius: '50%',
                      background: '#16a34a',
                      boxShadow: '0 0 0 3px rgba(22,163,74,0.22)',
                      animation: 'pulseDot 2s ease-in-out infinite',
                    }}
                  />
                </div>

                {/* Body */}
                <div style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 12 }}>
                  <div>
                    <p style={{ fontSize: 11, fontWeight: 600, color: 'var(--text-muted)', marginBottom: 4, fontFamily: 'DM Sans, sans-serif' }}>
                      Job Detected
                    </p>
                    <p style={{ fontSize: 14, fontWeight: 700, color: 'var(--text-primary)', marginBottom: 2, fontFamily: 'Syne, sans-serif' }}>
                      Senior Software Engineer
                    </p>
                    <p style={{ fontSize: 12, fontWeight: 600, color: 'var(--accent-primary)', fontFamily: 'DM Sans, sans-serif' }}>
                      Stripe · San Francisco
                    </p>
                  </div>

                  <div
                    style={{
                      background: 'rgba(22,163,74,0.08)',
                      border: '1px solid rgba(22,163,74,0.22)',
                      borderRadius: 10,
                      padding: '10px 12px',
                      display: 'flex',
                      alignItems: 'center',
                      gap: 10,
                    }}
                  >
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#16a34a" strokeWidth="2">
                      <circle cx="12" cy="12" r="3" />
                      <path d="M22 12l-2-2M2 12l2-2M12 2l2 2M12 22l-2-2" />
                    </svg>
                    <div>
                      <p style={{ fontSize: 13, fontWeight: 700, color: '#16a34a', fontFamily: 'DM Sans, sans-serif' }}>74% Match</p>
                      <p style={{ fontSize: 11, color: 'var(--text-secondary)', fontFamily: 'DM Sans, sans-serif' }}>5 skills missing</p>
                    </div>
                  </div>

                  <button className="ext-popup-btn-primary" type="button">Use this job for resume</button>
                  <button className="ext-popup-btn-secondary" type="button">Customize resume for role</button>
                </div>
              </div>
            </div>
          </motion.div>

          {/* ── How it works ── */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.5 }}
          >
            <p style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.10em', margin: '0 0 16px' }}>How it works</p>
            <motion.div variants={staggerContainer} initial="hidden" animate="visible" className="steps-grid">
              {STEPS.map((s, i) => (
                <motion.div
                  key={s.num}
                  variants={fadeUp}
                  custom={i}
                  className="step-card"
                  style={{ flexDirection: 'column', gap: 12 }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <div style={{ width: 34, height: 34, borderRadius: 10, background: `${s.accent}14`, border: `1px solid ${s.accent}28`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16, flexShrink: 0 }}>{s.icon}</div>
                    <div style={{ width: 24, height: 24, borderRadius: '50%', background: s.accent, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, fontWeight: 800, color: 'var(--text-primary)', fontFamily: 'Syne,sans-serif', flexShrink: 0 }}>{s.num}</div>
                  </div>
                  <div>
                    <h3 style={{ fontSize: 14, fontWeight: 700, color: 'var(--text-primary)', fontFamily: 'Syne,sans-serif', margin: '0 0 5px' }}>{s.title}</h3>
                    <p style={{ fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.6, margin: 0 }}>{s.desc}</p>
                  </div>
                </motion.div>
              ))}
            </motion.div>
          </motion.div>

          {/* ── Supported platforms ── */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.5 }}
          >
            <p style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.10em', margin: '0 0 16px' }}>Supported platforms</p>
            <motion.div variants={staggerContainer} initial="hidden" animate="visible" className="platforms-grid">
              {PLATFORMS.map((p, i) => (
                <motion.div
                  key={p.name}
                  variants={fadeUp}
                  custom={i}
                  className="plat-card"
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <div style={{ width: 44, height: 44, borderRadius: 13, background: p.bg, border: `1px solid ${p.border}`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                      {p.icon}
                    </div>
                    <div>
                      <h3 style={{ fontSize: 15, fontWeight: 700, color: 'var(--text-primary)', fontFamily: 'Syne,sans-serif', margin: '0 0 2px' }}>{p.name}</h3>
                      <span style={{ fontSize: 11, fontWeight: 600, color: p.color, background: p.bg, border: `1px solid ${p.border}`, borderRadius: 99, padding: '2px 9px' }}>Supported</span>
                    </div>
                  </div>
                  <p style={{ fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.6, margin: 0 }}>{p.desc}</p>
                  <a
                    href={p.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="platform-link"
                    style={{ background: p.bg, border: `1px solid ${p.border}`, color: p.color, alignSelf: 'flex-start' }}
                  >
                    <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M18 13v6a2 2 0 01-2 2H5a2 2 0 01-2-2V8a2 2 0 012-2h6M15 3h6v6M10 14L21 3" /></svg>
                    Open {p.name} →
                  </a>
                </motion.div>
              ))}
            </motion.div>
          </motion.div>

          {/* ── Usage tips ── */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4, duration: 0.5 }}
            style={{ background: "var(--card)", border: '1px solid var(--border-subtle)', borderRadius: 18, padding: '24px 28px' }}
          >
            <p style={{ fontSize: 14, fontWeight: 700, color: 'var(--text-primary)', fontFamily: 'Syne,sans-serif', margin: '0 0 16px' }}>💡 Tips for best results</p>
            <div className="analyzer-tips-grid">
              {[
                'Make sure you are logged in to the platform before scanning',
                'On LinkedIn, go to your own profile page — not the job listings',
                'On Naukri, open your resume/profile page before clicking the extension',
                'The extension captures only your own data — never job listings',
                'After scanning, click "Import to Builder" to pre-fill your resume',
                'You can scan multiple platforms and merge the best data',
              ].map((tip, i) => (
                <div key={i} style={{ display: 'flex', gap: 10, padding: '12px 14px', background: 'var(--card)', border: '1px solid var(--border-subtle)', borderRadius: 10 }}>
                  <div style={{ width: 20, height: 20, borderRadius: '50%', background: 'rgba(200,169,81,0.10)', border: '1px solid rgba(200,169,81,0.22)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, fontWeight: 800, color: 'var(--accent-primary)', flexShrink: 0, fontFamily: 'Syne,sans-serif' }}>{i + 1}</div>
                  <p style={{ fontSize: 13, color: 'var(--text-primary)', lineHeight: 1.55, margin: 0 }}>{tip}</p>
                </div>
              ))}
            </div>
          </motion.div>

          {/* ── Bottom Waitlist Form ── */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5, duration: 0.5 }}
            style={{ textAlign: 'center', padding: '8px 0 16px' }}
          >
            {submitted ? (
              <div style={{ color: 'var(--accent-primary)', fontWeight: 700, fontSize: 15 }}>{msg}</div>
            ) : (
              <form onSubmit={handleJoinWishlist} style={{ display: 'inline-flex', gap: 10, width: '100%', maxWidth: 440, justifyContent: 'center', flexWrap: 'wrap', padding: '0 10px' }}>
                <input
                  type="email"
                  required
                  placeholder="Enter email to join waitlist"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  style={{
                    padding: '12px 16px', borderRadius: 12, border: '1.5px solid var(--border)',
                    background: "var(--card)", color: 'var(--text-primary)', fontSize: 14, outline: 'none', boxSizing: 'border-box',
                    flex: 1, minWidth: 200
                  }}
                />
                <button type="submit" disabled={submitting} className="install-btn" style={{ padding: '12px 24px', fontSize: 14, boxShadow: 'none', width: '100%', maxWidth: 160 }}>
                  {submitting ? 'Joining...' : 'Join Waitlist'}
                </button>
              </form>
            )}
            <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 12 }}>
              Extension launching soon for Chrome, Brave, Edge, and all Chromium browsers
            </p>
          </motion.div>

        </div>
      </div>
    </>
  );
}
