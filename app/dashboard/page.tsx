"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import DashboardHeader from "@/components/dashboard/DashboardHeader";
import { supabase } from "@/lib/supabase";
import { getScoreColor } from "@/lib/data";
import OnboardingTour from "@/components/dashboard/OnboardingTour";

import { FilePlus, BarChart, Bot, MessageSquare, FileText, Sparkles, Microscope, Puzzle, Crown, Zap, Globe } from "lucide-react";

const quickActions = [
  { icon: <FilePlus size={20} />, label: "New Resume",  desc: "Start from scratch with AI",   href: "/dashboard/resume-builder", bg: "rgba(200,169,81,0.1)", color: "var(--accent-primary)" },
  { icon: <BarChart size={20} />, label: "ATS Score",  desc: "Check compatibility score",     href: "/dashboard/ats-score",      bg: "rgba(22,163,74,0.1)", color: "#16a34a" },
  { icon: <Bot size={20} />, label: "Job Agent",  desc: "AI finds your best-fit jobs",   href: "/dashboard/agent",          bg: "rgba(217,119,6,0.1)", color: "#d97706" },
  { icon: <MessageSquare size={20} />, label: "AI Coach",   desc: "Chat with AI career coach",     href: "/dashboard/ai-assistant",   bg: "rgba(200,169,81,0.1)", color: "var(--accent-primary)" },
];

export default function DashboardPage() {
  const [resumes, setResumes]   = useState<any[]>([]);
  const [credits, setCredits]   = useState<{ used: number; limit: number }>({ used: 0, limit: 10 });
  const [userName, setUserName] = useState("there");
  const [plan, setPlan]         = useState("free");
  const [loading, setLoading]   = useState(true);

  // Resume -> Portfolio generator popup state
  const [showPortfolioPopup, setShowPortfolioPopup] = useState(false);
  const [selectedResumeId, setSelectedResumeId] = useState("");

  useEffect(() => {
    const load = async () => {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        if (!session) return;

        const res = await fetch("/api/dashboard", {
          headers: { Authorization: `Bearer ${session.access_token}` },
        });
        const data = await res.json();
        if (!res.ok) return;

        if (data.name) setUserName(data.name.split(" ")[0]);
        else setUserName(session.user.email?.split("@")[0] ?? "there");

        if (data.resumes) {
          setResumes(data.resumes);
          if (data.resumes.length > 0) {
            setSelectedResumeId(data.resumes[0].id);
          }
        }
        setCredits({ used: data.creditsUsed ?? 0, limit: data.creditsLimit ?? 10 });
        if (data.plan) setPlan(data.plan);
      } catch (e) {
        console.error("Dashboard load error:", e);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  useEffect(() => {
    const dismissed = localStorage.getItem("portfolio_popup_dismissed");
    if (!dismissed) {
      const timer = setTimeout(() => {
        setShowPortfolioPopup(true);
      }, 1500);
      return () => clearTimeout(timer);
    }
  }, []);

  const isPremium   = plan === "premium";
  const isPro       = plan === "pro" || isPremium;
  const planColor   = isPremium ? "#d97706" : isPro ? "var(--accent-primary)" : "var(--text-secondary)";
  const planBg      = isPremium ? "rgba(217,119,6,0.08)"  : isPro ? "rgba(200,169,81,0.08)"  : "transparent";
  const planBorder  = isPremium ? "rgba(217,119,6,0.25)"  : isPro ? "rgba(200,169,81,0.22)"  : "transparent";
  const planGrad    = isPremium ? "linear-gradient(135deg,#d97706,#fbbf24)"
                    : isPro     ? "linear-gradient(135deg,var(--accent-primary),var(--accent-muted))"
                    : "";

  const avg = resumes.length
    ? Math.round(resumes.reduce((a, r) => a + (r.ats_score ?? 0), 0) / resumes.length)
    : 0;

  const h = new Date().getHours();
  const greeting = h < 12 ? "morning" : h < 17 ? "afternoon" : "evening";

  return (
    <>
      <style>{`
        *, *::before, *::after { box-sizing: border-box; }
        @keyframes fadeUp { from { opacity:0; transform:translateY(16px); } to { opacity:1; transform:translateY(0); } }
        @keyframes shimmer { from { background-position:-200% 0; } to { background-position:200% 0; } }
        .fade-up  { animation: fadeUp 0.45s ease forwards; opacity:0; }
        .shimmer  { background: linear-gradient(90deg,var(--bg) 25%,var(--card-hover) 50%,var(--bg) 75%); background-size:200% 100%; animation:shimmer 1.4s infinite; border-radius:8px; }

        .stat-card { background:var(--card); border:1px solid var(--border); border-radius:14px; padding:18px 20px; transition:transform 0.3s cubic-bezier(0.16, 1, 0.3, 1), box-shadow 0.3s cubic-bezier(0.16, 1, 0.3, 1); min-width: 0; }
        .stat-card:hover { transform:translateY(-4px); box-shadow:0 12px 30px rgba(0,0,0,0.6), 0 0 0 1px var(--accent-dim), 0 4px 20px var(--accent-glow); }

        .qa-card { display:flex; align-items:center; gap:14px; padding:16px 18px; background:var(--card); border:1px solid var(--border); border-radius:14px; text-decoration:none; transition:transform 0.3s cubic-bezier(0.16, 1, 0.3, 1), box-shadow 0.3s cubic-bezier(0.16, 1, 0.3, 1), border-color 0.3s ease; min-width: 0; }
        .qa-card:hover { border-color:var(--accent-primary); transform:translateY(-4px); box-shadow:0 12px 30px rgba(0,0,0,0.6), 0 4px 20px var(--accent-glow); }

        .res-card { background:var(--card); border:1px solid var(--border); border-radius:14px; padding:20px; transition:transform 0.3s cubic-bezier(0.16, 1, 0.3, 1), box-shadow 0.3s cubic-bezier(0.16, 1, 0.3, 1); min-width: 0; }
        .res-card:hover { transform:translateY(-4px); box-shadow:0 12px 30px rgba(0,0,0,0.6), 0 4px 20px var(--accent-glow); }

        .fix-btn { display:inline-flex; align-items:center; gap:6px; padding:10px 20px; border-radius:10px; background:var(--accent-primary); color: "var(--text-primary)"; font-size:13px; font-weight:600; text-decoration:none; font-family:'DM Sans',sans-serif; var(--text-primary)-space:nowrap; flex-shrink:0; transition:background 0.2s,transform 0.2s; }
        .fix-btn:hover { background:var(--accent-secondary); transform:translateY(-1px); }

        /* ── Responsive grids ── */
        .stats-grid {
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          gap: 16px;
        }
        .actions-grid {
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          gap: 16px;
        }
        .resumes-grid {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 20px;
        }
        .tip-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 20px;
        }

        @media (max-width: 1024px) {
          .stats-grid   { grid-template-columns: repeat(2, minmax(0, 1fr)); }
          .actions-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
          .resumes-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
        }
        @media (max-width: 600px) {
          .stats-grid   { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; }
          .actions-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; }
          .resumes-grid { grid-template-columns: minmax(0, 1fr); gap: 12px; }
          .tip-row      { flex-direction: column; align-items: flex-start; }
          .fix-btn      { width: 100%; justify-content: center; margin-top: 8px; }
          .stat-card    { padding: 12px; }
          .qa-card      { padding: 12px; gap: 8px; }
        }
      `}</style>

      <div style={{ background: "var(--bg)", minHeight: "100vh", fontFamily: "'DM Sans', sans-serif" }}>
        <DashboardHeader
          title="Dashboard"
          subtitle={`Good ${greeting}, ${userName} 👋`}
          action={{ label: "New Resume", href: "/dashboard/resume-builder" }}
          plan={plan}
        />

        <div className="fade-in-up stagger-1" style={{ maxWidth: 1100, margin: "0 auto", padding: "24px 20px 32px", display: "flex", flexDirection: "column", gap: 28 }}>

          {/* Plan banner — only shown for Pro / Premium */}
          {isPro && !loading && (
            <div style={{
              background: planGrad,
              borderRadius: 16,
              padding: "20px 24px",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 16,
              flexWrap: "wrap",
              boxShadow: `0 4px 20px ${planColor}33`,
              animation: "fadeUp 0.4s ease",
            }}>
              <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                <div style={{ width: 44, height: 44, borderRadius: 12, background: "rgba(255,255,255,0.20)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22, flexShrink: 0, color: "var(--text-primary)" }}>
                  {isPremium ? <Crown size={24} /> : <Zap size={24} />}
                </div>
                <div>
                  <p style={{ fontSize: 15, fontWeight: 700, color: "var(--text-primary)", margin: "0 0 3px", fontFamily: "Syne, sans-serif" }}>
                    {isPremium ? "Premium Plan Active" : "Pro Plan Active"}
                  </p>
                  <p style={{ fontSize: 13, color: "rgba(255,255,255,0.80)", margin: 0 }}>
                    {(credits.limit - credits.used).toLocaleString()} of {credits.limit.toLocaleString()} AI credits remaining this month
                  </p>
                </div>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <div style={{ textAlign: "right" }}>
                  <p style={{ fontSize: 11, color: "rgba(255,255,255,0.65)", margin: "0 0 4px" }}>Monthly credits</p>
                  <div style={{ width: 120, height: 6, background: "rgba(255,255,255,0.25)", borderRadius: 99, overflow: "hidden" }}>
                    <div style={{ height: "100%", borderRadius: 99, background: "var(--card)", width: `${Math.min(100, (credits.used / (credits.limit || 1)) * 100)}%` }} />
                  </div>
                </div>
                <Link href="/dashboard/settings" style={{ padding: "8px 16px", borderRadius: 9, background: "rgba(255,255,255,0.20)", color: "var(--text-primary)", fontSize: 12, fontWeight: 600, textDecoration: "none", border: "1px solid rgba(255,255,255,0.30)", flexShrink: 0 }}>
                  Manage Plan
                </Link>
              </div>
            </div>
          )}

          {/* Highlighted Portfolio Generator Banner */}
          <div style={{
            background: 'linear-gradient(135deg, var(--accent-primary) 0%, var(--accent-secondary) 100%)',
            borderRadius: 16,
            padding: '24px 28px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 20,
            color: 'var(--text-primary)',
            boxShadow: '0 10px 25px -5px rgba(79, 70, 229, 0.4)',
            position: 'relative',
            overflow: 'hidden',
            flexWrap: 'wrap',
          }}>
            <div style={{ position: 'absolute', right: -15, top: -15, opacity: 0.12, pointerEvents: 'none' }}><Globe size={100} /></div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 16, zIndex: 1, minWidth: 0, flex: 1 }}>
              <div style={{ color: 'var(--text-primary)' }}><Sparkles size={32} /></div>
              <div style={{ minWidth: 0 }}>
                <h3 className="text-shimmer" style={{ fontFamily: 'Syne, sans-serif', fontSize: 18, fontWeight: 800, margin: '0 0 4px' }}>
                  Resume → Web Portfolio Generator
                </h3>
                <p style={{ fontSize: 13, color: 'rgba(255, 255, 255, 0.85)', margin: 0 }}>
                  Transform your static resume into a live, interactive, animated web portfolio with custom domains and themes in 1-Click!
                </p>
              </div>
            </div>
            <button 
              id="tour-portfolio"
              onClick={() => setShowPortfolioPopup(true)} 
              style={{
                padding: '12px 24px',
                borderRadius: 12,
                background: "var(--card)",
                color: 'var(--accent-primary)',
                fontSize: 13,
                fontWeight: 700,
                border: 'none',
                cursor: 'pointer',
                boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                transition: 'all 0.2s',
                whiteSpace: 'nowrap',
                zIndex: 1
              }}
            >
              <span style={{ display: "flex", alignItems: "center", gap: 6 }}>Convert Now <Zap size={16} /></span>
            </button>
          </div>

          {/* Stats */}
          <section>
            <p style={sectionLabel}>Overview</p>
            <div className="stats-grid">
              {[
                { label: "Resumes Created", value: loading ? "—" : resumes.length,                             suffix: "total",  color: isPro ? planColor : "var(--accent-primary)", icon: <FileText size={20} />, delay: "0.05s" },
                { label: "Avg ATS Score",   value: loading ? "—" : (avg || "—"),                              suffix: "/100",   color: getScoreColor(avg), icon: <BarChart size={20} />, delay: "0.10s" },
                { label: "AI Credits Used",  value: loading ? "—" : `${credits.used.toLocaleString()}/${credits.limit.toLocaleString()}`,        suffix: "credits", color: "#d97706", icon: <Sparkles size={20} />, delay: "0.15s" },
                { label: "AI Credits Spent", value: loading ? "—" : credits.used.toLocaleString(),                              suffix: "credits", color: "#16a34a", icon: <Microscope size={20} />, delay: "0.20s" },
              ].map((s, i) => (
                <div key={i} className="stat-card fade-up" style={{ animationDelay: s.delay }}>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 14 }}>
                    <span style={{ fontSize: 11, fontWeight: 700, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.08em" }}>{s.label}</span>
                    <span style={{ display: "flex", alignItems: "center", justifyContent: "center", color: "var(--text-primary)" }}>{s.icon}</span>
                  </div>
                  <p style={{ fontFamily: "Syne, sans-serif", fontSize: 28, fontWeight: 800, color: s.color, margin: 0, lineHeight: 1 }}>
                    {s.value}
                    <span style={{ fontSize: 12, fontWeight: 400, color: "var(--text-muted)", marginLeft: 5, fontFamily: "DM Sans, sans-serif" }}>{s.suffix}</span>
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* Quick Actions */}
          <section>
            <p style={sectionLabel}>Quick Actions</p>
            <div className="actions-grid">
              {quickActions.map((a, i) => {
                const tourId = a.label === "New Resume" ? "tour-new-resume" 
                             : a.label === "ATS Score" ? "tour-ats-score"
                             : a.label === "Job Agent" ? "tour-job-agent"
                             : undefined;
                return (
                  <Link key={i} href={a.href} id={tourId} className="qa-card">
                    <div style={{ width: 42, height: 42, borderRadius: 12, background: a.bg, color: a.color, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                      {a.icon}
                    </div>
                    <div style={{ minWidth: 0 }}>
                      <p style={{ fontSize: 13, fontWeight: 600, color: "var(--text-primary)", margin: "0 0 2px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{a.label}</p>
                      <p style={{ fontSize: 11, color: "var(--text-muted)", margin: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{a.desc}</p>
                    </div>
                  </Link>
                );
              })}
            </div>
          </section>

          {/* My Resumes */}
          <section>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
              <p style={{ ...sectionLabel, marginBottom: 0 }}>My Resumes</p>
              <Link href="/dashboard/resumes" style={{ fontSize: 12, fontWeight: 600, color: "var(--accent-primary)", textDecoration: "none", display: "flex", alignItems: "center", gap: 4 }}>
                View all <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M5 12h14M12 5l7 7-7 7" /></svg>
              </Link>
            </div>

            {loading ? (
              <div className="resumes-grid">
                {[0,1,2].map(i => <div key={i} className="shimmer" style={{ height: 120 }} />)}
              </div>
            ) : resumes.length === 0 ? (
              <div style={{ background: "var(--card)", border: "2px dashed var(--border)", borderRadius: 14, padding: "40px 24px", textAlign: "center" }}>
                <p style={{ margin: "0 0 12px", display: "flex", justifyContent: "center", color: "var(--text-muted)" }}><FileText size={32} /></p>
                <p style={{ fontSize: 15, fontWeight: 600, color: "var(--text-primary)", margin: "0 0 6px", fontFamily: "Syne, sans-serif" }}>No resumes yet</p>
                <p style={{ fontSize: 13, color: "var(--text-muted)", margin: "0 0 20px" }}>Create your first resume to get started</p>
                <Link href="/dashboard/resume-builder" style={{ display: "inline-flex", alignItems: "center", gap: 6, padding: "10px 20px", borderRadius: 10, background: "var(--accent-primary)", color: "var(--text-primary)", fontSize: 13, fontWeight: 600, textDecoration: "none" }}>
                  <span style={{ display: "flex", alignItems: "center", gap: 6 }}><FilePlus size={16} /> Create Resume</span>
                </Link>
              </div>
            ) : (
              <div className="resumes-grid">
                {resumes.map((r) => {
                  const score = r.ats_score ?? 0;
                  const sc = getScoreColor(score);
                  return (
                    <div key={r.id} className="res-card">
                      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 14 }}>
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <p style={{ fontSize: 14, fontWeight: 700, color: "var(--text-primary)", fontFamily: "Syne, sans-serif", margin: "0 0 4px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{r.title}</p>
                          <p style={{ fontSize: 11, color: "var(--text-muted)", margin: 0 }}>
                            {new Date(r.updated_at).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                          </p>
                        </div>
                        {score > 0 && (
                          <span style={{ fontSize: 13, fontWeight: 800, color: sc, background: `${sc}14`, border: `1px solid ${sc}28`, borderRadius: 99, padding: "3px 10px", fontFamily: "Syne, sans-serif", flexShrink: 0, marginLeft: 8 }}>
                            {score}
                          </span>
                        )}
                      </div>
                      <div style={{ display: "flex", gap: 8 }}>
                        <Link href={`/dashboard/resume-builder?id=${r.id}`} style={{ flex: 1, textAlign: "center", padding: "8px", borderRadius: 9, background: "var(--accent-primary)", color: "var(--text-primary)", fontSize: 12, fontWeight: 600, textDecoration: "none" }}>Edit</Link>
                        <Link href="/dashboard/ats-score" style={{ flex: 1, textAlign: "center", padding: "8px", borderRadius: 9, background: "var(--bg)", color: "var(--text-secondary)", fontSize: 12, fontWeight: 600, textDecoration: "none", border: "1px solid var(--border-subtle)" }}>Check ATS</Link>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          {/* Tip */}
          <div style={{ padding: "20px 24px", background: "var(--card)", border: "1px solid var(--border)", borderRadius: 14 }}>
            <div className="tip-row">
              <div style={{ display: "flex", alignItems: "center", gap: 16, minWidth: 0, flex: 1 }}>
                <div style={{ width: 44, height: 44, borderRadius: 13, background: "rgba(200,169,81,0.1)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, color: "var(--accent-primary)" }}><Puzzle size={22} /></div>
                <div style={{ minWidth: 0 }}>
                  <p style={{ fontSize: 14, fontWeight: 700, color: "var(--text-primary)", margin: "0 0 4px", display: "flex", alignItems: "center", gap: 6 }}>
                    <Sparkles size={14} color="#d97706" /> Pro Tip: Import your LinkedIn or Naukri profile in one click
                  </p>
                  <p style={{ fontSize: 13, color: "var(--text-secondary)", margin: 0 }}>
                    Install the Chrome Extension and scan any job platform instantly.
                  </p>
                </div>
              </div>
              <Link href="/dashboard/job-analyzer" className="fix-btn">Job Analyzer →</Link>
            </div>
          </div>

        </div>
      </div>

      {/* 1-Click Resume to Portfolio Popup Modal */}
      <AnimatePresence>
        {showPortfolioPopup && (
          <div style={{
            position: 'fixed',
            inset: 0,
            zIndex: 1000,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '16px',
          }}>
            {/* Backdrop Blur Overlay */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => {
                setShowPortfolioPopup(false);
                localStorage.setItem("portfolio_popup_dismissed", "true");
              }}
              style={{
                position: 'absolute',
                inset: 0,
                background: 'rgba(15, 23, 42, 0.5)',
                backdropFilter: 'blur(8px)',
              }}
            />

            {/* Modal Card */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              transition={{ type: 'spring', duration: 0.45 }}
              style={{
                position: 'relative',
                background: "var(--card)",
                borderRadius: 24,
                padding: '36px',
                maxWidth: '480px',
                width: '100%',
                boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
                zIndex: 1010,
                border: '1px solid var(--border-subtle)',
                display: 'flex',
                flexDirection: 'column',
                gap: '24px',
              }}
            >
              <div style={{ textAlign: 'center' }}>
                <div style={{
                  width: 56,
                  height: 56,
                  borderRadius: 99,
                  background: '#e0e7ff',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 28,
                  marginBottom: 16,
                  color: 'var(--accent-primary)',
                }}>
                  <Sparkles size={28} />
                </div>
                <h3 style={{
                  fontFamily: 'Syne, sans-serif',
                  fontSize: 22,
                  fontWeight: 800,
                  color: 'var(--text-primary)',
                  margin: '0 0 8px',
                }}>
                  1-Click Portfolio Generator
                </h3>
                <p style={{
                  fontSize: 14,
                  color: 'var(--text-muted)',
                  lineHeight: 1.6,
                  margin: 0,
                }}>
                  Convert any of your existing resumes into a beautiful, interactive web portfolio hosted instantly.
                </p>
              </div>

              {resumes.length > 0 ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <label style={{ fontSize: 12, fontWeight: 700, color: 'var(--border)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                    Select Resume to Convert
                  </label>
                  <select
                    value={selectedResumeId}
                    onChange={(e) => setSelectedResumeId(e.target.value)}
                    style={{
                      width: '100%',
                      padding: '12px 14px',
                      border: '1px solid var(--border-subtle)',
                      borderRadius: 10,
                      background: 'var(--card)',
                      fontSize: 14,
                      color: 'var(--text-primary)',
                      outline: 'none',
                      fontWeight: 600,
                      cursor: 'pointer',
                    }}
                  >
                    {resumes.map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.title} ({r.ats_score ? `ATS: ${r.ats_score}` : 'Draft'})
                      </option>
                    ))}
                  </select>
                </div>
              ) : (
                <div style={{
                  background: 'var(--card)',
                  border: '2px dashed var(--border-subtle)',
                  borderRadius: 12,
                  padding: '20px',
                  textAlign: 'center',
                  fontSize: 13,
                  color: 'var(--text-muted)',
                }}>
                  You don't have any resumes saved yet. Click below to upload a resume file and generate your portfolio!
                </div>
              )}

              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginTop: '4px' }}>
                {resumes.length > 0 ? (
                  <Link
                    href={`/create?resumeId=${selectedResumeId}`}
                    onClick={() => {
                      setShowPortfolioPopup(false);
                      localStorage.setItem("portfolio_popup_dismissed", "true");
                    }}
                    style={{
                      width: '100%',
                      padding: '14px',
                      borderRadius: 12,
                      background: 'linear-gradient(135deg, var(--accent-primary) 0%, var(--accent-secondary) 100%)',
                      color: 'var(--text-primary)',
                      fontWeight: 700,
                      fontSize: 14,
                      textAlign: 'center',
                      textDecoration: 'none',
                      boxShadow: '0 4px 14px rgba(79, 70, 229, 0.3)',
                    }}
                  >
                    <span style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 6 }}>Generate Portfolio Now <Zap size={16} /></span>
                  </Link>
                ) : (
                  <Link
                    href="/create"
                    onClick={() => {
                      setShowPortfolioPopup(false);
                      localStorage.setItem("portfolio_popup_dismissed", "true");
                    }}
                    style={{
                      width: '100%',
                      padding: '14px',
                      borderRadius: 12,
                      background: 'var(--accent-primary)',
                      color: 'var(--text-primary)',
                      fontWeight: 700,
                      fontSize: 14,
                      textAlign: 'center',
                      textDecoration: 'none',
                    }}
                  >
                    <span style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 6 }}>Upload Resume & Generate <Sparkles size={16} /></span>
                  </Link>
                )}
                
                <button
                  onClick={() => {
                    setShowPortfolioPopup(false);
                    localStorage.setItem("portfolio_popup_dismissed", "true");
                  }}
                  style={{
                    width: '100%',
                    padding: '12px',
                    borderRadius: 12,
                    background: "var(--card)",
                    color: 'var(--text-muted)',
                    fontWeight: 600,
                    fontSize: 13,
                    border: '1px solid var(--border-subtle)',
                    cursor: 'pointer',
                  }}
                >
                  Maybe Later
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
      <OnboardingTour />
    </>
  );
}

const sectionLabel: React.CSSProperties = {
  fontSize: 12, fontWeight: 700, color: "var(--text-muted)",
  textTransform: "uppercase", letterSpacing: "0.10em",
  fontFamily: "'DM Sans', sans-serif", margin: "0 0 16px",
};

