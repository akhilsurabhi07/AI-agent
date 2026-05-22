"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import DashboardHeader from "@/components/dashboard/DashboardHeader";
import { supabase } from "@/lib/supabase";
import { getScoreColor } from "@/lib/data";

const quickActions = [
  { icon: "✚", label: "New Resume",  desc: "Start from scratch with AI",   href: "/dashboard/resume-builder", bg: "#ede9fe", color: "#5b52e8" },
  { icon: "📊", label: "ATS Score",  desc: "Check compatibility score",     href: "/dashboard/ats-score",      bg: "#dcfce7", color: "#16a34a" },
  { icon: "🤖", label: "Job Agent",  desc: "AI finds your best-fit jobs",   href: "/dashboard/agent",          bg: "#fef3c7", color: "#d97706" },
  { icon: "💬", label: "AI Coach",   desc: "Chat with AI career coach",     href: "/dashboard/ai-assistant",   bg: "#ede9fe", color: "#5b52e8" },
];

export default function DashboardPage() {
  const [resumes, setResumes]   = useState<any[]>([]);
  const [credits, setCredits]   = useState<{ used: number; limit: number }>({ used: 0, limit: 10 });
  const [userName, setUserName] = useState("there");
  const [plan, setPlan]         = useState("free");
  const [loading, setLoading]   = useState(true);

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

        if (data.resumes) setResumes(data.resumes);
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

  const isPremium   = plan === "premium";
  const isPro       = plan === "pro" || isPremium;
  const planColor   = isPremium ? "#d97706" : isPro ? "#5b52e8" : "#57534e";
  const planBg      = isPremium ? "rgba(217,119,6,0.08)"  : isPro ? "rgba(91,82,232,0.08)"  : "transparent";
  const planBorder  = isPremium ? "rgba(217,119,6,0.25)"  : isPro ? "rgba(91,82,232,0.22)"  : "transparent";
  const planGrad    = isPremium ? "linear-gradient(135deg,#d97706,#fbbf24)"
                    : isPro     ? "linear-gradient(135deg,#5b52e8,#a78bfa)"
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
        .shimmer  { background: linear-gradient(90deg,#f0ede8 25%,#e8e4de 50%,#f0ede8 75%); background-size:200% 100%; animation:shimmer 1.4s infinite; border-radius:8px; }

        .stat-card { background:#fff; border:1px solid #e5e1da; border-radius:14px; padding:18px 20px; transition:transform 0.2s,box-shadow 0.2s; }
        .stat-card:hover { transform:translateY(-2px); box-shadow:0 6px 20px rgba(0,0,0,0.07); }

        .qa-card { display:flex; align-items:center; gap:14px; padding:16px 18px; background:#fff; border:1px solid #e5e1da; border-radius:14px; text-decoration:none; transition:border-color 0.18s,transform 0.18s,box-shadow 0.18s; }
        .qa-card:hover { border-color:#a5a0f5; transform:translateY(-2px); box-shadow:0 6px 20px rgba(0,0,0,0.07); }

        .res-card { background:#fff; border:1px solid #e5e1da; border-radius:14px; padding:20px; transition:transform 0.2s,box-shadow 0.2s; }
        .res-card:hover { transform:translateY(-2px); box-shadow:0 6px 20px rgba(0,0,0,0.07); }

        .fix-btn { display:inline-flex; align-items:center; gap:6px; padding:10px 20px; border-radius:10px; background:#5b52e8; color:#fff; font-size:13px; font-weight:600; text-decoration:none; font-family:'DM Sans',sans-serif; white-space:nowrap; flex-shrink:0; transition:background 0.2s,transform 0.2s; }
        .fix-btn:hover { background:#4f47d0; transform:translateY(-1px); }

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
          .stats-grid   { grid-template-columns: repeat(2, 1fr); }
          .actions-grid { grid-template-columns: repeat(2, 1fr); }
          .resumes-grid { grid-template-columns: repeat(2, 1fr); }
        }
        @media (max-width: 600px) {
          .stats-grid   { grid-template-columns: repeat(2, 1fr); gap: 10px; }
          .actions-grid { grid-template-columns: repeat(2, 1fr); gap: 10px; }
          .resumes-grid { grid-template-columns: 1fr; gap: 12px; }
          .tip-row      { flex-direction: column; align-items: flex-start; }
          .fix-btn      { width: 100%; justify-content: center; margin-top: 8px; }
          .stat-card    { padding: 14px 16px; }
          .qa-card      { padding: 14px; }
        }
      `}</style>

      <div style={{ background: "#f0ede8", minHeight: "100vh", fontFamily: "'DM Sans', sans-serif" }}>
        <DashboardHeader
          title="Dashboard"
          subtitle={`Good ${greeting}, ${userName} 👋`}
          action={{ label: "New Resume", href: "/dashboard/resume-builder" }}
          plan={plan}
        />

        <div style={{ maxWidth: 1100, margin: "0 auto", padding: "24px 20px 32px", display: "flex", flexDirection: "column", gap: 28 }}>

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
                <div style={{ width: 44, height: 44, borderRadius: 12, background: "rgba(255,255,255,0.20)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22, flexShrink: 0 }}>
                  {isPremium ? "👑" : "⚡"}
                </div>
                <div>
                  <p style={{ fontSize: 15, fontWeight: 700, color: "#fff", margin: "0 0 3px", fontFamily: "Syne, sans-serif" }}>
                    {isPremium ? "Premium Plan Active" : "Pro Plan Active"}
                  </p>
                  <p style={{ fontSize: 13, color: "rgba(255,255,255,0.80)", margin: 0 }}>
                    {credits.limit - credits.used} of {credits.limit} AI credits remaining this month
                  </p>
                </div>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <div style={{ textAlign: "right" }}>
                  <p style={{ fontSize: 11, color: "rgba(255,255,255,0.65)", margin: "0 0 4px" }}>Monthly credits</p>
                  <div style={{ width: 120, height: 6, background: "rgba(255,255,255,0.25)", borderRadius: 99, overflow: "hidden" }}>
                    <div style={{ height: "100%", borderRadius: 99, background: "#fff", width: `${Math.min(100, (credits.used / (credits.limit || 1)) * 100)}%` }} />
                  </div>
                </div>
                <Link href="/dashboard/settings" style={{ padding: "8px 16px", borderRadius: 9, background: "rgba(255,255,255,0.20)", color: "#fff", fontSize: 12, fontWeight: 600, textDecoration: "none", border: "1px solid rgba(255,255,255,0.30)", flexShrink: 0 }}>
                  Manage Plan
                </Link>
              </div>
            </div>
          )}

          {/* Stats */}
          <section>
            <p style={sectionLabel}>Overview</p>
            <div className="stats-grid">
              {[
                { label: "Resumes Created", value: loading ? "—" : resumes.length,                             suffix: "total",  color: isPro ? planColor : "#5b52e8", icon: "📄", delay: "0.05s" },
                { label: "Avg ATS Score",   value: loading ? "—" : (avg || "—"),                              suffix: "/100",   color: getScoreColor(avg), icon: "📊", delay: "0.10s" },
                { label: "AI Suggestions",  value: loading ? "—" : `${credits.used}/${credits.limit}`,        suffix: "used",   color: "#d97706", icon: "✨", delay: "0.15s" },
                { label: "Analysis Run",    value: loading ? "—" : credits.used,                              suffix: "total",  color: "#16a34a", icon: "🔬", delay: "0.20s" },
              ].map((s, i) => (
                <div key={i} className="stat-card fade-up" style={{ animationDelay: s.delay }}>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 14 }}>
                    <span style={{ fontSize: 11, fontWeight: 700, color: "#a8a29e", textTransform: "uppercase", letterSpacing: "0.08em" }}>{s.label}</span>
                    <span style={{ fontSize: 20 }}>{s.icon}</span>
                  </div>
                  <p style={{ fontFamily: "Syne, sans-serif", fontSize: 28, fontWeight: 800, color: s.color, margin: 0, lineHeight: 1 }}>
                    {s.value}
                    <span style={{ fontSize: 12, fontWeight: 400, color: "#a8a29e", marginLeft: 5, fontFamily: "DM Sans, sans-serif" }}>{s.suffix}</span>
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* Quick Actions */}
          <section>
            <p style={sectionLabel}>Quick Actions</p>
            <div className="actions-grid">
              {quickActions.map((a, i) => (
                <Link key={i} href={a.href} className="qa-card">
                  <div style={{ width: 42, height: 42, borderRadius: 12, background: a.bg, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20, flexShrink: 0 }}>
                    {a.icon}
                  </div>
                  <div style={{ minWidth: 0 }}>
                    <p style={{ fontSize: 13, fontWeight: 600, color: "#1c1917", margin: "0 0 2px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{a.label}</p>
                    <p style={{ fontSize: 11, color: "#a8a29e", margin: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{a.desc}</p>
                  </div>
                </Link>
              ))}
            </div>
          </section>

          {/* My Resumes */}
          <section>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
              <p style={{ ...sectionLabel, marginBottom: 0 }}>My Resumes</p>
              <Link href="/dashboard/resumes" style={{ fontSize: 12, fontWeight: 600, color: "#5b52e8", textDecoration: "none", display: "flex", alignItems: "center", gap: 4 }}>
                View all <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M5 12h14M12 5l7 7-7 7" /></svg>
              </Link>
            </div>

            {loading ? (
              <div className="resumes-grid">
                {[0,1,2].map(i => <div key={i} className="shimmer" style={{ height: 120 }} />)}
              </div>
            ) : resumes.length === 0 ? (
              <div style={{ background: "#fff", border: "2px dashed #cdc8c0", borderRadius: 14, padding: "40px 24px", textAlign: "center" }}>
                <p style={{ fontSize: 32, margin: "0 0 12px" }}>📄</p>
                <p style={{ fontSize: 15, fontWeight: 600, color: "#1c1917", margin: "0 0 6px", fontFamily: "Syne, sans-serif" }}>No resumes yet</p>
                <p style={{ fontSize: 13, color: "#a8a29e", margin: "0 0 20px" }}>Create your first resume to get started</p>
                <Link href="/dashboard/resume-builder" style={{ display: "inline-flex", alignItems: "center", gap: 6, padding: "10px 20px", borderRadius: 10, background: "#5b52e8", color: "white", fontSize: 13, fontWeight: 600, textDecoration: "none" }}>
                  ✚ Create Resume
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
                          <p style={{ fontSize: 14, fontWeight: 700, color: "#1c1917", fontFamily: "Syne, sans-serif", margin: "0 0 4px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{r.title}</p>
                          <p style={{ fontSize: 11, color: "#a8a29e", margin: 0 }}>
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
                        <Link href={`/dashboard/resume-builder?id=${r.id}`} style={{ flex: 1, textAlign: "center", padding: "8px", borderRadius: 9, background: "#5b52e8", color: "white", fontSize: 12, fontWeight: 600, textDecoration: "none" }}>Edit</Link>
                        <Link href="/dashboard/ats-score" style={{ flex: 1, textAlign: "center", padding: "8px", borderRadius: 9, background: "#efece7", color: "#57534e", fontSize: 12, fontWeight: 600, textDecoration: "none", border: "1px solid #e0dbd3" }}>Check ATS</Link>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          {/* Tip */}
          <div style={{ padding: "20px 24px", background: "#fff", border: "1px solid #e5e1da", borderRadius: 14 }}>
            <div className="tip-row">
              <div style={{ display: "flex", alignItems: "center", gap: 16, minWidth: 0, flex: 1 }}>
                <div style={{ width: 44, height: 44, borderRadius: 13, background: "#ede9fe", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22, flexShrink: 0 }}>🧩</div>
                <div style={{ minWidth: 0 }}>
                  <p style={{ fontSize: 14, fontWeight: 700, color: "#1c1917", margin: "0 0 4px" }}>
                    💡 Pro Tip: Import your LinkedIn or Naukri profile in one click
                  </p>
                  <p style={{ fontSize: 13, color: "#78716c", margin: 0 }}>
                    Install the Chrome Extension and scan any job platform instantly.
                  </p>
                </div>
              </div>
              <Link href="/dashboard/job-analyzer" className="fix-btn">Job Analyzer →</Link>
            </div>
          </div>

        </div>
      </div>
    </>
  );
}

const sectionLabel: React.CSSProperties = {
  fontSize: 12, fontWeight: 700, color: "#a8a29e",
  textTransform: "uppercase", letterSpacing: "0.10em",
  fontFamily: "'DM Sans', sans-serif", margin: "0 0 16px",
};
