"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";

interface Stats {
  totalMembers: number;
  newToday: number;
  newThisWeek: number;
  planBreakdown: { free: number; pro: number; premium: number };
  totalResumes: number;
  totalRevenue: number;
  totalPaidPayments: number;
  totalPageViews: number;
  todayPageViews: number;
  recentUsers: RecentUser[];
}

interface RecentUser {
  id: string;
  name: string;
  email: string;
  plan: string;
  created_at: string;
  ai_credits_used: number;
}

const planColor: Record<string, string> = {
  free: "#a8a29e",
  pro: "#5b52e8",
  premium: "#d97706",
};

const planBg: Record<string, string> = {
  free: "#f5f5f4",
  pro: "#ede9fe",
  premium: "#fef3c7",
};

export default function AdminDashboard() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const load = async () => {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        if (!session) return;

        const res = await fetch("/api/admin/stats", {
          headers: { Authorization: `Bearer ${session.access_token}` },
        });
        const data = await res.json();
        if (!res.ok) { setError(data.error ?? "Failed to load"); return; }
        setStats(data);
      } catch (e: any) {
        setError(e.message);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  if (loading) return <PageShell><LoadingGrid /></PageShell>;
  if (error) return <PageShell><p style={{ color: "#ef4444", padding: 32 }}>{error}</p></PageShell>;
  if (!stats) return null;

  const paidPercent = stats.totalMembers > 0
    ? Math.round(((stats.planBreakdown.pro + stats.planBreakdown.premium) / stats.totalMembers) * 100)
    : 0;

  return (
    <PageShell>
      <style>{`
        *, *::before, *::after { box-sizing: border-box; }
        @keyframes fadeUp { from { opacity:0; transform:translateY(14px); } to { opacity:1; transform:translateY(0); } }
        .fu { animation: fadeUp 0.4s ease forwards; opacity:0; }
        .stat-card { background:#fff; border:1px solid #e5e1da; border-radius:14px; padding:20px; transition: transform 0.2s, box-shadow 0.2s; }
        .stat-card:hover { transform:translateY(-2px); box-shadow:0 6px 20px rgba(0,0,0,0.07); }
        .row-hover:hover { background:#fafaf9 !important; }

        /* Responsive grids */
        .adm-top-grid { display:grid; grid-template-columns:repeat(4,minmax(0,1fr)); gap:16px; }
        .adm-bottom-row { display:grid; grid-template-columns:300px 1fr; gap:20px; }
        .adm-recent-table { overflow-x: auto; }

        @media (max-width: 1024px) {
          .adm-top-grid { grid-template-columns: repeat(2,1fr); }
        }
        @media (max-width: 768px) {
          .adm-top-grid   { grid-template-columns: repeat(2,1fr); gap:10px; }
          .adm-bottom-row { grid-template-columns: 1fr; }
          .stat-card      { padding: 14px 16px; }
        }
        @media (max-width: 480px) {
          .adm-top-grid { grid-template-columns: 1fr 1fr; gap:8px; }
        }
      `}</style>

      {/* Header */}
      <div style={{ padding: "28px 32px 0", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div>
          <h1 style={{ fontFamily: "Syne, sans-serif", fontSize: 24, fontWeight: 800, color: "#1c1917", margin: 0 }}>Overview</h1>
          <p style={{ fontSize: 13, color: "#78716c", margin: "4px 0 0" }}>Real-time platform statistics</p>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 8, background: "#dcfce7", border: "1px solid #86efac", borderRadius: 99, padding: "6px 14px" }}>
          <span style={{ width: 8, height: 8, borderRadius: "50%", background: "#16a34a", display: "inline-block" }} />
          <span style={{ fontSize: 12, fontWeight: 600, color: "#16a34a" }}>Live</span>
        </div>
      </div>

      <div style={{ padding: "24px 32px", display: "flex", flexDirection: "column", gap: 28 }}>

        {/* Top stats row */}
        <div className="adm-top-grid">
          {[
            { label: "Total Members",    value: stats.totalMembers,    suffix: "registered",  icon: "👥", color: "#5b52e8", delay: "0.05s" },
            { label: "New Today",        value: stats.newToday,        suffix: "signups",      icon: "✨", color: "#16a34a", delay: "0.10s" },
            { label: "This Week",        value: stats.newThisWeek,     suffix: "new users",    icon: "📈", color: "#d97706", delay: "0.15s" },
            { label: "Page Views Today", value: stats.todayPageViews,  suffix: "visits",       icon: "👁️", color: "#e11d48", delay: "0.20s" },
          ].map((s, i) => (
            <div key={i} className="stat-card fu" style={{ animationDelay: s.delay }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
                <span style={{ fontSize: 11, fontWeight: 700, color: "#a8a29e", textTransform: "uppercase", letterSpacing: "0.08em" }}>{s.label}</span>
                <span style={{ fontSize: 20 }}>{s.icon}</span>
              </div>
              <p style={{ fontFamily: "Syne, sans-serif", fontSize: 32, fontWeight: 800, color: s.color, margin: 0, lineHeight: 1 }}>
                {s.value.toLocaleString()}
                <span style={{ fontSize: 12, fontWeight: 400, color: "#a8a29e", marginLeft: 6, fontFamily: "DM Sans, sans-serif" }}>{s.suffix}</span>
              </p>
            </div>
          ))}
        </div>

        {/* Second row */}
        <div className="adm-top-grid">
          {[
            { label: "Total Resumes",  value: stats.totalResumes,      suffix: "created",   icon: "📄", color: "#0891b2", delay: "0.05s" },
            { label: "Total Visits",   value: stats.totalPageViews,    suffix: "all time",  icon: "🌐", color: "#7c3aed", delay: "0.10s" },
            { label: "Revenue",        value: `₹${(stats.totalRevenue / 100).toLocaleString()}`, suffix: "earned", icon: "💰", color: "#16a34a", delay: "0.15s" },
            { label: "Paid Signups",   value: `${paidPercent}%`,       suffix: "converted", icon: "⭐", color: "#d97706", delay: "0.20s" },
          ].map((s, i) => (
            <div key={i} className="stat-card fu" style={{ animationDelay: s.delay }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
                <span style={{ fontSize: 11, fontWeight: 700, color: "#a8a29e", textTransform: "uppercase", letterSpacing: "0.08em" }}>{s.label}</span>
                <span style={{ fontSize: 20 }}>{s.icon}</span>
              </div>
              <p style={{ fontFamily: "Syne, sans-serif", fontSize: 32, fontWeight: 800, color: s.color, margin: 0, lineHeight: 1 }}>
                {s.value}
                <span style={{ fontSize: 12, fontWeight: 400, color: "#a8a29e", marginLeft: 6, fontFamily: "DM Sans, sans-serif" }}>{s.suffix}</span>
              </p>
            </div>
          ))}
        </div>

        {/* Plan breakdown + Recent Users side by side */}
        <div className="adm-bottom-row">

          {/* Plan breakdown */}
          <div style={{ background: "#fff", border: "1px solid #e5e1da", borderRadius: 14, padding: 22 }}>
            <p style={sectionLabel}>Plan Breakdown</p>
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              {(["free", "pro", "premium"] as const).map((plan) => {
                const count = stats.planBreakdown[plan];
                const pct = stats.totalMembers > 0 ? Math.round((count / stats.totalMembers) * 100) : 0;
                return (
                  <div key={plan}>
                    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                      <span style={{ display: "flex", alignItems: "center", gap: 8 }}>
                        <span style={{ display: "inline-block", padding: "2px 10px", borderRadius: 99, fontSize: 11, fontWeight: 700, background: planBg[plan], color: planColor[plan], textTransform: "uppercase" }}>{plan}</span>
                      </span>
                      <span style={{ fontSize: 13, fontWeight: 700, color: "#1c1917" }}>{count} <span style={{ fontWeight: 400, color: "#a8a29e" }}>({pct}%)</span></span>
                    </div>
                    <div style={{ background: "#f5f5f4", borderRadius: 99, height: 6, overflow: "hidden" }}>
                      <div style={{ width: `${pct}%`, background: planColor[plan], height: "100%", borderRadius: 99, transition: "width 0.8s ease" }} />
                    </div>
                  </div>
                );
              })}
            </div>

            <div style={{ marginTop: 20, paddingTop: 16, borderTop: "1px solid #f0ede8" }}>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, color: "#57534e" }}>
                <span>Paid transactions</span>
                <span style={{ fontWeight: 700, color: "#1c1917" }}>{stats.totalPaidPayments}</span>
              </div>
            </div>
          </div>

          {/* Recent signups */}
          <div style={{ background: "#fff", border: "1px solid #e5e1da", borderRadius: 14, overflow: "hidden" }}>
            <div style={{ padding: "18px 22px", borderBottom: "1px solid #f0ede8", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <p style={{ ...sectionLabel, marginBottom: 0 }}>Recent Signups</p>
              <Link href="/admin/users" style={{ fontSize: 12, fontWeight: 600, color: "#5b52e8", textDecoration: "none" }}>View all →</Link>
            </div>
            <div className="adm-recent-table">
            <table style={{ width: "100%", borderCollapse: "collapse", minWidth: 480 }}>
              <thead>
                <tr style={{ background: "#fafaf9" }}>
                  {["Name / Email", "Plan", "Credits Used", "Joined"].map((h) => (
                    <th key={h} style={{ padding: "10px 16px", textAlign: "left", fontSize: 11, fontWeight: 700, color: "#a8a29e", textTransform: "uppercase", letterSpacing: "0.06em" }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {stats.recentUsers.map((u) => (
                  <tr key={u.id} className="row-hover" style={{ borderTop: "1px solid #f5f5f4", cursor: "pointer" }}
                    onClick={() => window.location.href = `/admin/users/${u.id}`}>
                    <td style={{ padding: "12px 16px" }}>
                      <p style={{ fontSize: 13, fontWeight: 600, color: "#1c1917", margin: 0 }}>{u.name || "—"}</p>
                      <p style={{ fontSize: 11, color: "#a8a29e", margin: 0 }}>{u.email}</p>
                    </td>
                    <td style={{ padding: "12px 16px" }}>
                      <span style={{ padding: "3px 10px", borderRadius: 99, fontSize: 11, fontWeight: 700, background: planBg[u.plan] ?? "#f5f5f4", color: planColor[u.plan] ?? "#78716c", textTransform: "uppercase" }}>
                        {u.plan}
                      </span>
                    </td>
                    <td style={{ padding: "12px 16px", fontSize: 13, color: "#57534e", fontWeight: 600 }}>
                      {u.ai_credits_used}
                    </td>
                    <td style={{ padding: "12px 16px", fontSize: 12, color: "#a8a29e" }}>
                      {new Date(u.created_at).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            </div>
          </div>
        </div>

      </div>
    </PageShell>
  );
}

function PageShell({ children }: { children: React.ReactNode }) {
  return (
    <div style={{ background: "#f0ede8", minHeight: "100vh", fontFamily: "DM Sans, sans-serif" }}>
      {children}
    </div>
  );
}

function LoadingGrid() {
  return (
    <div style={{ padding: 32 }}>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 16 }}>
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} style={{ height: 90, borderRadius: 14, background: "linear-gradient(90deg, #f0ede8 25%, #e8e4de 50%, #f0ede8 75%)", backgroundSize: "200% 100%", animation: "shimmer 1.4s infinite" }} />
        ))}
      </div>
    </div>
  );
}

const sectionLabel: React.CSSProperties = {
  fontSize: 11, fontWeight: 700, color: "#a8a29e",
  textTransform: "uppercase", letterSpacing: "0.10em",
  fontFamily: "DM Sans, sans-serif", margin: "0 0 16px",
};
