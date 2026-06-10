'use client';
import { useState, useEffect } from 'react';
import DashboardHeader from '@/components/dashboard/DashboardHeader';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';

const PLATFORMS = [
  {
    name: 'LinkedIn',
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="#1D4ED8">
        <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
      </svg>
    ),
    bg: '#EBF4FF',
    border: '#BFDBFE',
    color: '#1D4ED8',
    desc: 'Scans your LinkedIn profile — work history, skills, education, certifications, and summary.',
    url: 'https://linkedin.com',
  },
  {
    name: 'Naukri',
    icon: <span style={{ fontSize: 22 }}>💼</span>,
    bg: '#FFF7ED',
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
    bg: '#FFF1F2',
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
    bg: '#EFF6FF',
    border: '#BFDBFE',
    color: '#1E40AF',
    desc: 'Scans your Internshala profile — great for freshers, students, and early-career profiles.',
    url: 'https://internshala.com',
  },
];

const STEPS = [
  {
    num: 1,
    title: 'Install the Extension',
    desc: 'Add ResumeAI Chrome Extension from the Chrome Web Store. It takes under 10 seconds.',
    icon: '🧩',
    accent: '#5b52e8',
  },
  {
    num: 2,
    title: 'Open any job platform',
    desc: 'Navigate to your profile on LinkedIn, Naukri, Foundit, Shine, Indeed, or Internshala.',
    icon: '🌐',
    accent: '#7c3aed',
  },
  {
    num: 3,
    title: 'Click the extension',
    desc: 'Click the ResumeAI icon in your Chrome toolbar. It scans the page automatically.',
    icon: '⚡',
    accent: '#5b52e8',
  },
  {
    num: 4,
    title: 'Get your content ready',
    desc: 'Your full profile is extracted, structured, and ready to import into your resume builder.',
    icon: '✅',
    accent: '#16a34a',
  },
];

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
      <div style={{ background: '#efece7', minHeight: '100vh' }}>
        <DashboardHeader title="Chrome Extension" subtitle="Scan any job profile in one click" />
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', paddingTop: 80 }}>
          <div style={{ width: 32, height: 32, border: '3px solid #e0dbd3', borderTopColor: '#5b52e8', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
          <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
        </div>
      </div>
    );
  }

  // ── PRO gate ──────────────────────────────────────────────────────────────
  if (!isPro) {
    return (
      <>
        <style>{`@keyframes fadeUp { from{opacity:0;transform:translateY(18px)} to{opacity:1;transform:translateY(0)} }`}</style>
        <div style={{ background: '#efece7', minHeight: '100vh' }}>
          <DashboardHeader title="Chrome Extension" subtitle="Scan any job profile in one click" />
          <div style={{ maxWidth: 560, margin: '60px auto', padding: '0 24px', textAlign: 'center', animation: 'fadeUp 0.4s ease' }}>
            <div style={{ width: 80, height: 80, borderRadius: 24, background: 'linear-gradient(135deg,#5b52e8,#7c3aed)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 24px', fontSize: 36, boxShadow: '0 8px 28px rgba(91,82,232,0.32)' }}>🧩</div>
            <div style={{ display: 'inline-block', padding: '5px 16px', borderRadius: 99, background: 'rgba(91,82,232,0.10)', border: '1px solid rgba(91,82,232,0.25)', color: '#5b52e8', fontSize: 12, fontWeight: 700, fontFamily: 'DM Sans,sans-serif', marginBottom: 16 }}>⚡ PRO FEATURE</div>
            <h2 style={{ fontFamily: 'Syne,sans-serif', fontSize: 28, fontWeight: 800, color: '#1c1917', marginBottom: 12, letterSpacing: '-0.02em' }}>
              Chrome Extension
            </h2>
            <p style={{ fontSize: 15, color: '#57534e', lineHeight: 1.75, fontFamily: 'DM Sans,sans-serif', marginBottom: 28 }}>
              Instantly scan your LinkedIn, Naukri, Foundit, and other profiles with one click — and get your full resume content extracted and ready to edit.
            </p>

            <div className="analyzer-features-grid" style={{ marginBottom: 28, textAlign: 'left' }}>
              {[
                '✅ Scan LinkedIn profiles',
                '✅ Scan Naukri resumes',
                '✅ Scan Foundit profiles',
                '✅ Scan Shine & Indeed',
                '✅ Instant AI formatting',
                '✅ One-click import to builder',
              ].map(f => (
                <div key={f} style={{ padding: '10px 14px', background: 'white', border: '1px solid #e0dbd3', borderRadius: 10, fontSize: 13, color: '#374151', fontFamily: 'DM Sans,sans-serif', fontWeight: 500 }}>{f}</div>
              ))}
            </div>

            <Link href="/dashboard/settings" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, padding: '16px 32px', borderRadius: 14, background: 'linear-gradient(135deg,#5b52e8,#7c3aed)', color: 'white', fontSize: 16, fontWeight: 700, textDecoration: 'none', fontFamily: 'DM Sans,sans-serif', boxShadow: '0 6px 22px rgba(91,82,232,0.32)', marginBottom: 14 }}>
              ⚡ Upgrade to Pro — ₹79/mo
            </Link>
            <p style={{ fontSize: 13, color: '#a8a29e', fontFamily: 'DM Sans,sans-serif' }}>
              Includes unlimited AI credits, all templates, and full Chrome Extension access
            </p>
          </div>
        </div>
      </>
    );
  }

  // ── PRO user view ─────────────────────────────────────────────────────────
  return (
    <>
      <style>{`
        @keyframes fadeUp { from{opacity:0;transform:translateY(18px)} to{opacity:1;transform:translateY(0)} }
        @keyframes pulse  { 0%,100%{opacity:1} 50%{opacity:0.4} }
        .plat-card {
          display:flex; flex-direction:column; gap:10px; padding:18px 20px;
          background:white; border:1.5px solid #e0dbd3; border-radius:16px;
          transition:all 0.22s cubic-bezier(0.34,1.56,0.64,1); cursor:default;
        }
        .plat-card:hover {
          transform:translateY(-4px);
          box-shadow:0 12px 32px rgba(0,0,0,0.09);
          border-color:#a5a0f5;
        }
        .step-card {
          display:flex; gap:16px; padding:20px 22px;
          background:white; border:1px solid #e0dbd3; border-radius:16px;
          transition:all 0.2s;
        }
        .step-card:hover { box-shadow:0 6px 20px rgba(0,0,0,0.07); transform:translateY(-2px); }
        .install-btn {
          display:inline-flex; align-items:center; justify-content:center; gap:10px;
          padding:16px 36px; border-radius:14px;
          background:linear-gradient(135deg,#5b52e8,#7c3aed);
          color:white; font-size:16px; font-weight:700; text-decoration:none;
          font-family:'DM Sans',sans-serif; border:none; cursor:pointer;
          box-shadow:0 6px 22px rgba(91,82,232,0.32); transition:all 0.22s;
        }
        .install-btn:hover { transform:translateY(-2px); box-shadow:0 10px 32px rgba(91,82,232,0.44); }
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
          color: white;
          font-size: 14px;
          outline: none;
          font-family: 'DM Sans', sans-serif;
          transition: all 0.2s;
        }
        .wishlist-input:focus {
          border-color: #a78bfa;
          background: rgba(255,255,255,0.12);
        }
        .wishlist-submit {
          padding: 12px 24px;
          border-radius: 12px;
          border: none;
          background: white;
          color: #5b52e8;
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
          background: linear-gradient(135deg,#1e1b4b,#312e81);
          border-radius: 24px;
          padding: 40px 48px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 32px;
          flex-wrap: wrap;
          animation: fadeUp 0.4s ease;
          position: relative;
          overflow: hidden;
        }
        .hero-banner-features {
          position: relative;
          z-index: 1;
          display: flex;
          gap: 12px;
          flex-shrink: 0;
        }

        @media (max-width: 992px) {
          .platforms-grid {
            grid-template-columns: repeat(2, 1fr);
          }
          .steps-grid {
            grid-template-columns: repeat(2, 1fr);
          }
        }

        @media (max-width: 768px) {
          .hero-banner-wrap {
            padding: 32px 24px;
            flex-direction: column;
            align-items: flex-start;
          }
          .hero-banner-features {
            width: 100%;
            justify-content: space-between;
          }
          .wishlist-form {
            flex-direction: column;
            width: 100%;
          }
          .wishlist-submit {
            width: 100%;
          }
        }

        @media (max-width: 576px) {
          .platforms-grid {
            grid-template-columns: 1fr;
          }
          .steps-grid {
            grid-template-columns: 1fr;
          }
          .hero-banner-features {
            display: grid;
            grid-template-columns: repeat(3, 1fr);
            gap: 8px;
            width: 100%;
          }
        }

        .analyzer-features-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 10px;
        }
        .analyzer-tips-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 10px;
        }
        @media (max-width: 640px) {
          .analyzer-features-grid {
            grid-template-columns: 1fr;
          }
          .analyzer-tips-grid {
            grid-template-columns: 1fr;
          }
        }
      `}</style>

      <div style={{ background: '#efece7', minHeight: '100vh' }}>
        <DashboardHeader
          title="Chrome Extension"
          subtitle="Scan any job profile — LinkedIn, Naukri, Foundit and more — in one click"
        />

        <div style={{ maxWidth: 1100, margin: '0 auto', padding: '32px 28px', display: 'flex', flexDirection: 'column', gap: 32 }}>

          {/* ── Hero CTA ── */}
          <div className="hero-banner-wrap">
            <div style={{ position: 'absolute', top: -60, right: -60, width: 240, height: 240, borderRadius: '50%', background: 'rgba(167,139,250,0.10)', pointerEvents: 'none' }} />
            <div style={{ position: 'absolute', inset: 0, backgroundImage: 'radial-gradient(circle,rgba(255,255,255,0.05) 1px,transparent 1px)', backgroundSize: '28px 28px', pointerEvents: 'none' }} />
            <div style={{ position: 'relative', zIndex: 1, flex: 1, minWidth: 280 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
                <div style={{ width: 10, height: 10, borderRadius: '50%', background: '#4ade80', boxShadow: '0 0 0 3px rgba(74,222,128,0.25)', animation: 'pulse 2s infinite' }} />
                <span style={{ fontSize: 13, fontWeight: 700, color: 'rgba(255,255,255,0.7)', fontFamily: 'DM Sans,sans-serif' }}>PRO · Active on your account</span>
              </div>
              <h2 style={{ fontFamily: 'Syne,sans-serif', fontSize: 28, fontWeight: 800, color: 'white', margin: '0 0 10px', letterSpacing: '-0.02em' }}>
                ResumeAI Chrome Extension
              </h2>
              <p style={{ fontSize: 15, color: 'rgba(255,255,255,0.65)', fontFamily: 'DM Sans,sans-serif', lineHeight: 1.65, margin: '0 0 16px', maxWidth: 520 }}>
                Instantly scan your LinkedIn, Naukri, Foundit, and other profiles with one click — and get your full resume content extracted and ready to edit.
              </p>

              {/* Wishlist form */}
              <div style={{ marginTop: 24 }}>
                <span style={{ fontSize: 12, fontWeight: 700, color: '#a78bfa', textTransform: 'uppercase', letterSpacing: '0.05em', display: 'block', marginBottom: 8 }}>🚀 Chrome Extension — Coming Soon</span>
                {submitted ? (
                  <div style={{ color: '#4ade80', fontWeight: 600, fontSize: 14 }}>{msg}</div>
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
                {!submitted && msg && <p style={{ fontSize: 12, color: '#ef4444', marginTop: 6, margin: '6px 0 0' }}>{msg}</p>}
              </div>

            </div>
            <div className="hero-banner-features">
              {[
                { icon: '🔍', label: 'Auto-scan' },
                { icon: '⚡', label: 'Instant extract' },
                { icon: '📋', label: 'Copy-ready' },
              ].map(b => (
                <div key={b.label} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, padding: '16px 18px', background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.14)', borderRadius: 14, minWidth: 80, flex: 1, textAlign: 'center' }}>
                  <span style={{ fontSize: 24 }}>{b.icon}</span>
                  <span style={{ fontSize: 12, fontWeight: 600, color: 'rgba(255,255,255,0.8)', fontFamily: 'DM Sans,sans-serif' }}>{b.label}</span>
                </div>
              ))}
            </div>
          </div>

          {/* ── How it works ── */}
          <div style={{ animation: 'fadeUp 0.4s ease 0.08s both', opacity: 0 }}>
            <p style={{ fontSize: 11, fontWeight: 700, color: '#a8a29e', textTransform: 'uppercase', letterSpacing: '0.10em', fontFamily: 'DM Sans,sans-serif', margin: '0 0 16px' }}>How it works</p>
            <div className="steps-grid">
              {STEPS.map((s, i) => (
                <div key={s.num} className="step-card" style={{ flexDirection: 'column', gap: 12, animationDelay: `${i * 0.07}s` }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <div style={{ width: 34, height: 34, borderRadius: 10, background: `${s.accent}14`, border: `1px solid ${s.accent}28`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16, flexShrink: 0 }}>{s.icon}</div>
                    <div style={{ width: 24, height: 24, borderRadius: '50%', background: s.accent, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, fontWeight: 800, color: 'white', fontFamily: 'Syne,sans-serif', flexShrink: 0 }}>{s.num}</div>
                  </div>
                  <div>
                    <p style={{ fontSize: 14, fontWeight: 700, color: '#1c1917', fontFamily: 'Syne,sans-serif', margin: '0 0 5px' }}>{s.title}</p>
                    <p style={{ fontSize: 13, color: '#57534e', fontFamily: 'DM Sans,sans-serif', lineHeight: 1.6, margin: 0 }}>{s.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* ── Supported platforms ── */}
          <div style={{ animation: 'fadeUp 0.4s ease 0.14s both', opacity: 0 }}>
            <p style={{ fontSize: 11, fontWeight: 700, color: '#a8a29e', textTransform: 'uppercase', letterSpacing: '0.10em', fontFamily: 'DM Sans,sans-serif', margin: '0 0 16px' }}>Supported platforms</p>
            <div className="platforms-grid">
              {PLATFORMS.map(p => (
                <div key={p.name} className="plat-card">
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <div style={{ width: 44, height: 44, borderRadius: 13, background: p.bg, border: `1px solid ${p.border}`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                      {p.icon}
                    </div>
                    <div>
                      <p style={{ fontSize: 15, fontWeight: 700, color: '#1c1917', fontFamily: 'Syne,sans-serif', margin: '0 0 2px' }}>{p.name}</p>
                      <span style={{ fontSize: 11, fontWeight: 600, color: p.color, background: p.bg, border: `1px solid ${p.border}`, borderRadius: 99, padding: '2px 9px', fontFamily: 'DM Sans,sans-serif' }}>Supported</span>
                    </div>
                  </div>
                  <p style={{ fontSize: 13, color: '#57534e', fontFamily: 'DM Sans,sans-serif', lineHeight: 1.6, margin: 0 }}>{p.desc}</p>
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
                </div>
              ))}
            </div>
          </div>

          {/* ── Usage tips ── */}
          <div style={{ background: 'white', border: '1px solid #e0dbd3', borderRadius: 18, padding: '24px 28px', animation: 'fadeUp 0.4s ease 0.20s both', opacity: 0 }}>
            <p style={{ fontSize: 14, fontWeight: 700, color: '#1c1917', fontFamily: 'Syne,sans-serif', margin: '0 0 16px' }}>💡 Tips for best results</p>
            <div className="analyzer-tips-grid">
              {[
                'Make sure you are logged in to the platform before scanning',
                'On LinkedIn, go to your own profile page — not the job listings',
                'On Naukri, open your resume/profile page before clicking the extension',
                'The extension captures only your own data — never job listings',
                'After scanning, click "Import to Builder" to pre-fill your resume',
                'You can scan multiple platforms and merge the best data',
              ].map((tip, i) => (
                <div key={i} style={{ display: 'flex', gap: 10, padding: '12px 14px', background: '#faf7f4', border: '1px solid #e0dbd3', borderRadius: 10 }}>
                  <div style={{ width: 20, height: 20, borderRadius: '50%', background: 'rgba(91,82,232,0.10)', border: '1px solid rgba(91,82,232,0.22)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, fontWeight: 800, color: '#5b52e8', flexShrink: 0, fontFamily: 'Syne,sans-serif' }}>{i + 1}</div>
                  <p style={{ fontSize: 13, color: '#374151', fontFamily: 'DM Sans,sans-serif', lineHeight: 1.55, margin: 0 }}>{tip}</p>
                </div>
              ))}
            </div>
          </div>

          {/* ── Bottom Waitlist Form ── */}
          <div style={{ textAlign: 'center', padding: '8px 0 16px', animation: 'fadeUp 0.4s ease 0.25s both', opacity: 0 }}>
            {submitted ? (
              <div style={{ color: '#5b52e8', fontWeight: 700, fontSize: 15 }}>{msg}</div>
            ) : (
              <form onSubmit={handleJoinWishlist} style={{ display: 'inline-flex', gap: 10, width: '100%', maxWidth: 440, justifyContent: 'center', flexWrap: 'wrap', padding: '0 10px' }}>
                <input
                  type="email"
                  required
                  placeholder="Enter email to join waitlist"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  style={{
                    padding: '12px 16px', borderRadius: 12, border: '1.5px solid #cdc8c0',
                    background: 'white', color: '#1c1917', fontSize: 14, outline: 'none', boxSizing: 'border-box',
                    flex: 1, minWidth: 200
                  }}
                />
                <button type="submit" disabled={submitting} className="install-btn" style={{ padding: '12px 24px', fontSize: 14, boxShadow: 'none', width: '100%', maxWidth: 160 }}>
                  {submitting ? 'Joining...' : 'Join Waitlist'}
                </button>
              </form>
            )}
            <p style={{ fontSize: 12, color: '#a8a29e', fontFamily: 'DM Sans,sans-serif', marginTop: 12 }}>
              Extension launching soon for Chrome, Brave, Edge, and all Chromium browsers
            </p>
          </div>

        </div>
      </div>
    </>
  );
}
