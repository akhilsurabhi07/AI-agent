"use client";
import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";

interface TrafficRow {
  id: string;
  path: string;
  country: string | null;
  city: string | null;
  device: string;
  browser: string;
  ip: string | null;
  created_at: string;
  user: { name: string; email: string; plan: string } | null;
}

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
  liveTraffic: TrafficRow[];
}

interface RecentUser {
  id: string;
  name: string;
  email: string;
  plan: string;
  created_at: string;
  ai_credits_used: number;
}

const PLAN_META: Record<string, { color: string; bg: string; label: string; icon: string }> = {
  free:    { color: "#78716c", bg: "rgba(120,113,108,0.10)", label: "Free",  icon: "👤" },
  pro:     { color: "#3b82f6", bg: "rgba(59,130,246,0.12)",  label: "Pro",   icon: "⚡" },
  premium: { color: "#d4a017", bg: "rgba(212,160,23,0.12)",  label: "Gold",  icon: "👑" },
};

function countryFlag(code: string | null) {
  if (!code || code.length !== 2) return "🌐";
  return String.fromCodePoint(...[...code.toUpperCase()].map(c => 0x1F1E6 - 65 + c.charCodeAt(0)));
}

function timeAgo(iso: string) {
  const diff = Math.floor((Date.now() - new Date(iso).getTime()) / 1000);
  if (diff < 5)  return "Just now";
  if (diff < 60) return `${diff}s ago`;
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  return `${Math.floor(diff / 3600)}h ago`;
}

function deviceIcon(device: string) {
  if (device === "Mobile") return "📱";
  if (device === "Tablet") return "📟";
  return "💻";
}

export default function AdminDashboard() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [trafficTab, setTrafficTab] = useState<"live" | "users">("live");

  const load = useCallback(async () => {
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
  }, []);

  useEffect(() => { load(); }, [load]);

  // Auto-refresh every 15 seconds for live feel
  useEffect(() => {
    const interval = setInterval(() => load(), 15_000);
    return () => clearInterval(interval);
  }, [load]);

  return (
    <div style={{ background: "#f0ede8", minHeight: "100vh", fontFamily: "DM Sans, sans-serif" }}>
      <style>{`
        *, *::before, *::after { box-sizing: border-box; }
        @keyframes fadeUp { from{opacity:0;transform:translateY(14px)} to{opacity:1;transform:translateY(0)} }
        @keyframes shimmer { from{background-position:-200% 0} to{background-position:200% 0} }
        @keyframes pulse { 0%,100%{opacity:1} 50%{opacity:0.5} }
        @keyframes ripple { 0%{transform:scale(1);opacity:0.8} 100%{transform:scale(2.5);opacity:0} }
        .fu { animation: fadeUp 0.4s ease forwards; opacity:0; }
        .stat-card {
          background: #fff; border: 1px solid #e5e1da; border-radius: 16px;
          padding: 22px 24px; transition: transform 0.2s, box-shadow 0.2s;
          position: relative; overflow: hidden;
        }
        .stat-card::before {
          content:''; position:absolute; top:0; left:0; right:0; height:3px;
          background: var(--card-accent, transparent);
        }
        .stat-card:hover { transform: translateY(-3px); box-shadow: 0 10px 28px rgba(0,0,0,0.08); }
        .row-hover:hover { background: #f9f7f4 !important; cursor: pointer; }
        .adm-top-grid  { display: grid; grid-template-columns: repeat(4,1fr); gap: 16px; }
        .adm-mid-grid  { display: grid; grid-template-columns: repeat(4,1fr); gap: 16px; }
        .adm-bot-row   { display: grid; grid-template-columns: 280px 1fr; gap: 20px; }
        .plan-bar-wrap { height: 8px; background: #f0ede8; border-radius: 99px; overflow: hidden; }
        .refresh-btn { background: #1c1917; color: #fff; border: none; padding: 8px 18px; border-radius: 10px; font-size: 13px; font-weight: 600; cursor: pointer; font-family: 'DM Sans',sans-serif; transition: all 0.15s; display: flex; align-items: center; gap: 6px; }
        .refresh-btn:hover { background: #292524; }
        .tab-btn { padding: 6px 16px; border-radius: 8px; font-size: 12px; font-weight: 700; cursor: pointer; border: 1px solid transparent; transition: all 0.15s; font-family: 'DM Sans',sans-serif; }
        .tab-active { background: #1c1917; color: #fff; border-color: #1c1917; }
        .tab-inactive { background: transparent; color: #78716c; border-color: #e5e1da; }
        .tab-inactive:hover { border-color: #c9c4bc; color: #1c1917; }
        .live-dot { width: 8px; height: 8px; border-radius: 50%; background: #16a34a; display: inline-block; position: relative; flex-shrink: 0; }
        .live-dot::after { content:''; position: absolute; inset: 0; border-radius: 50%; background: #16a34a; animation: ripple 1.4s ease-out infinite; }
        @media (max-width: 1100px) { .adm-top-grid,.adm-mid-grid { grid-template-columns: repeat(2,1fr); } .adm-bot-row { grid-template-columns: 1fr; } }
        @media (max-width: 600px)  { .adm-top-grid,.adm-mid-grid { grid-template-columns: 1fr 1fr; gap: 10px; } .stat-card { padding: 16px; } }
      `}</style>

      {/* Page Header */}
      <div style={{ padding: "32px 36px 0", display: "flex", alignItems: "flex-start", justifyContent: "space-between", flexWrap: "wrap", gap: 16 }}>
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 6 }}>
            <div style={{ width: 10, height: 10, borderRadius: "50%", background: "#16a34a", boxShadow: "0 0 0 3px rgba(22,163,74,0.20)", animation: "pulse 2s infinite" }} />
            <span style={{ fontSize: 11, fontWeight: 700, color: "#16a34a", fontFamily: "DM Sans, sans-serif", letterSpacing: "0.08em", textTransform: "uppercase" }}>Live · Auto-refreshes every 15s</span>
          </div>
          <h1 style={{ fontFamily: "Syne, sans-serif", fontSize: 28, fontWeight: 800, color: "#1c1917", margin: 0 }}>Admin Overview</h1>
          <p style={{ fontSize: 13, color: "#78716c", margin: "4px 0 0" }}>Real-time platform statistics &amp; live visitor tracking</p>
        </div>
        <button className="refresh-btn" onClick={() => { setLoading(true); setError(""); load(); }}>
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5"><path d="M23 4v6h-6M1 20v-6h6"/><path d="M3.51 9a9 9 0 0114.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0020.49 15"/></svg>
          Refresh
        </button>
      </div>

      <div style={{ padding: "24px 36px", display: "flex", flexDirection: "column", gap: 24 }}>

        {loading ? (
          <LoadingGrid />
        ) : error ? (
          <div style={{ background: "#fee2e2", border: "1px solid #fecaca", borderRadius: 14, padding: "20px 24px", color: "#dc2626", fontSize: 14, fontFamily: "DM Sans, sans-serif" }}>
            ❌ {error}
          </div>
        ) : stats ? (
          <>
            {/* Row 1 — Key metrics */}
            <div className="adm-top-grid">
              {[
                { label: "Total Members",    value: stats.totalMembers,   suffix: "registered", icon: "👥", color: "#5b52e8", accent: "linear-gradient(90deg,#5b52e8,#a78bfa)", delay: "0.05s" },
                { label: "New Today",        value: stats.newToday,       suffix: "signups",     icon: "✨", color: "#16a34a", accent: "linear-gradient(90deg,#16a34a,#4ade80)", delay: "0.10s" },
                { label: "This Week",        value: stats.newThisWeek,    suffix: "new users",   icon: "📈", color: "#d4a017", accent: "linear-gradient(90deg,#d4a017,#fbbf24)", delay: "0.15s" },
                { label: "Page Views Today", value: stats.todayPageViews, suffix: "visits",      icon: "👁️", color: "#e11d48", accent: "linear-gradient(90deg,#e11d48,#fb7185)", delay: "0.20s" },
              ].map((s, i) => (
                <div key={i} className="stat-card fu" style={{ animationDelay: s.delay, "--card-accent": s.accent } as any}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
                    <span style={{ fontSize: 10, fontWeight: 700, color: "#a8a29e", textTransform: "uppercase", letterSpacing: "0.1em" }}>{s.label}</span>
                    <div style={{ width: 34, height: 34, borderRadius: 10, background: `${s.color}15`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18 }}>{s.icon}</div>
                  </div>
                  <p style={{ fontFamily: "Syne, sans-serif", fontSize: 36, fontWeight: 800, color: s.color, margin: 0, lineHeight: 1 }}>
                    {s.value.toLocaleString()}
                  </p>
                  <p style={{ fontSize: 12, color: "#a8a29e", margin: "4px 0 0" }}>{s.suffix}</p>
                </div>
              ))}
            </div>

            {/* Row 2 — Revenue & resumes */}
            <div className="adm-mid-grid">
              {[
                { label: "Total Resumes",   value: stats.totalResumes,    suffix: "created",   icon: "📄", color: "#0891b2", accent: "linear-gradient(90deg,#0891b2,#38bdf8)", delay: "0.05s" },
                { label: "Total Visits",    value: stats.totalPageViews,  suffix: "all time",  icon: "🌐", color: "#7c3aed", accent: "linear-gradient(90deg,#7c3aed,#a78bfa)", delay: "0.10s" },
                { label: "Revenue",         value: `₹${Math.round(stats.totalRevenue / 100).toLocaleString()}`, suffix: "earned", icon: "💰", color: "#16a34a", accent: "linear-gradient(90deg,#16a34a,#4ade80)", delay: "0.15s" },
                { label: "Paid Signups",    value: `${stats.totalMembers > 0 ? Math.round(((stats.planBreakdown.pro + stats.planBreakdown.premium) / stats.totalMembers) * 100) : 0}%`, suffix: "converted", icon: "⭐", color: "#d4a017", accent: "linear-gradient(90deg,#d4a017,#fbbf24)", delay: "0.20s" },
              ].map((s, i) => (
                <div key={i} className="stat-card fu" style={{ animationDelay: s.delay, "--card-accent": s.accent } as any}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
                    <span style={{ fontSize: 10, fontWeight: 700, color: "#a8a29e", textTransform: "uppercase", letterSpacing: "0.1em" }}>{s.label}</span>
                    <div style={{ width: 34, height: 34, borderRadius: 10, background: `${s.color}15`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18 }}>{s.icon}</div>
                  </div>
                  <p style={{ fontFamily: "Syne, sans-serif", fontSize: 36, fontWeight: 800, color: s.color, margin: 0, lineHeight: 1 }}>
                    {s.value}
                  </p>
                  <p style={{ fontSize: 12, color: "#a8a29e", margin: "4px 0 0" }}>{s.suffix}</p>
                </div>
              ))}
            </div>

            {/* Row 3 — Plan breakdown + Live traffic / Recent users */}
            <div className="adm-bot-row">

              {/* Plan breakdown */}
              <div style={{ background: "#fff", border: "1px solid #e5e1da", borderRadius: 16, padding: 24, display: "flex", flexDirection: "column", gap: 0 }}>
                <p style={{ fontSize: 11, fontWeight: 700, color: "#a8a29e", textTransform: "uppercase", letterSpacing: "0.1em", margin: "0 0 20px" }}>Plan Breakdown</p>
                <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                  {(["free", "pro", "premium"] as const).map((plan) => {
                    const count = stats.planBreakdown[plan];
                    const pct   = stats.totalMembers > 0 ? Math.round((count / stats.totalMembers) * 100) : 0;
                    const meta  = PLAN_META[plan];
                    const barBg = plan === "premium"
                      ? "linear-gradient(90deg,#d4a017,#fbbf24)"
                      : plan === "pro"
                      ? "linear-gradient(90deg,#3b82f6,#6366f1)"
                      : "#d6d3d1";
                    return (
                      <div key={plan}>
                        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
                          <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
                            <span style={{ fontSize: 14 }}>{meta.icon}</span>
                            <span style={{ padding: "2px 10px", borderRadius: 99, fontSize: 11, fontWeight: 700, background: meta.bg, color: meta.color, textTransform: "uppercase" }}>{meta.label}</span>
                          </span>
                          <span style={{ fontSize: 13, fontWeight: 700, color: "#1c1917" }}>{count} <span style={{ fontWeight: 400, color: "#a8a29e" }}>({pct}%)</span></span>
                        </div>
                        <div className="plan-bar-wrap">
                          <div style={{ width: `${pct}%`, background: barBg, height: "100%", borderRadius: 99, transition: "width 1s ease" }} />
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div style={{ marginTop: 24, paddingTop: 18, borderTop: "1px solid #f0ede8" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 13 }}>
                    <span style={{ color: "#57534e" }}>Total paid transactions</span>
                    <span style={{ fontWeight: 700, color: "#1c1917", fontSize: 16 }}>{stats.totalPaidPayments}</span>
                  </div>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 13, marginTop: 8 }}>
                    <span style={{ color: "#57534e" }}>Total revenue</span>
                    <span style={{ fontWeight: 700, color: "#16a34a", fontSize: 16 }}>₹{Math.round(stats.totalRevenue / 100).toLocaleString()}</span>
                  </div>
                </div>
              </div>

              {/* Live traffic / Recent signups tabs */}
              <div style={{ background: "#fff", border: "1px solid #e5e1da", borderRadius: 16, overflow: "hidden" }}>
                {/* Tab header */}
                <div style={{ padding: "16px 24px", borderBottom: "1px solid #f0ede8", display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
                  <div style={{ display: "flex", gap: 8 }}>
                    <button className={`tab-btn ${trafficTab === "live" ? "tab-active" : "tab-inactive"}`} onClick={() => setTrafficTab("live")}>
                      <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
                        <span className="live-dot" style={{ width: 7, height: 7 }} /> Live Traffic
                      </span>
                    </button>
                    <button className={`tab-btn ${trafficTab === "users" ? "tab-active" : "tab-inactive"}`} onClick={() => setTrafficTab("users")}>
                      Recent Signups
                    </button>
                  </div>
                  {trafficTab === "users" && (
                    <Link href="/admin/users" style={{ fontSize: 12, fontWeight: 600, color: "#5b52e8", textDecoration: "none", padding: "5px 12px", border: "1px solid #c4bffd", borderRadius: 8 }}>
                      View all →
                    </Link>
                  )}
                </div>

                {/* Live Traffic Table */}
                {trafficTab === "live" && (
                  <div style={{ overflowX: "auto" }}>
                    <table style={{ width: "100%", borderCollapse: "collapse", minWidth: 560 }}>
                      <thead>
                        <tr style={{ background: "#fafaf9" }}>
                          {["Visitor", "Page", "Location", "Device", "Time"].map((h) => (
                            <th key={h} style={{ padding: "10px 16px", textAlign: "left", fontSize: 10, fontWeight: 700, color: "#a8a29e", textTransform: "uppercase", letterSpacing: "0.07em" }}>{h}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {(stats.liveTraffic ?? []).length === 0 ? (
                          <tr>
                            <td colSpan={5} style={{ padding: "32px 16px", textAlign: "center", fontSize: 13, color: "#a8a29e" }}>
                              No visits recorded yet. Visitors will appear here in real-time as they browse.
                            </td>
                          </tr>
                        ) : (
                          (stats.liveTraffic ?? []).map((row) => (
                            <tr key={row.id} style={{ borderTop: "1px solid #f5f5f4" }}>
                              {/* Visitor */}
                              <td style={{ padding: "11px 16px" }}>
                                {row.user ? (
                                  <div>
                                    <p style={{ fontSize: 13, fontWeight: 600, color: "#1c1917", margin: 0, whiteSpace: "nowrap" }}>{row.user.name || "—"}</p>
                                    <p style={{ fontSize: 11, color: "#a8a29e", margin: 0, whiteSpace: "nowrap" }}>{row.user.email}</p>
                                  </div>
                                ) : (
                                  <span style={{ fontSize: 12, color: "#a8a29e", fontStyle: "italic" }}>Anonymous</span>
                                )}
                              </td>
                              {/* Page path */}
                              <td style={{ padding: "11px 16px" }}>
                                <span style={{ fontSize: 12, fontFamily: "monospace", background: "#f4f4f5", padding: "2px 8px", borderRadius: 6, color: "#5b52e8", whiteSpace: "nowrap" }}>
                                  {row.path}
                                </span>
                              </td>
                              {/* Location */}
                              <td style={{ padding: "11px 16px", fontSize: 13, color: "#57534e", whiteSpace: "nowrap" }}>
                                <span style={{ fontSize: 16, marginRight: 4 }}>{countryFlag(row.country)}</span>
                                {row.city ? `${row.city}, ` : ""}{row.country ?? "Unknown"}
                              </td>
                              {/* Device */}
                              <td style={{ padding: "11px 16px", fontSize: 12, color: "#78716c", whiteSpace: "nowrap" }}>
                                {deviceIcon(row.device)} {row.device} · {row.browser}
                              </td>
                              {/* Time */}
                              <td style={{ padding: "11px 16px", fontSize: 11, color: "#a8a29e", whiteSpace: "nowrap" }}>
                                {timeAgo(row.created_at)}
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                )}

                {/* Recent Signups Table */}
                {trafficTab === "users" && (
                  <div style={{ overflowX: "auto" }}>
                    <table style={{ width: "100%", borderCollapse: "collapse", minWidth: 460 }}>
                      <thead>
                        <tr style={{ background: "#fafaf9" }}>
                          {["User", "Plan", "Credits", "Joined"].map((h) => (
                            <th key={h} style={{ padding: "10px 18px", textAlign: "left", fontSize: 10, fontWeight: 700, color: "#a8a29e", textTransform: "uppercase", letterSpacing: "0.07em" }}>{h}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {stats.recentUsers.map((u) => {
                          const meta = PLAN_META[u.plan] ?? PLAN_META.free;
                          return (
                            <tr key={u.id} className="row-hover" style={{ borderTop: "1px solid #f5f5f4" }}
                              onClick={() => window.location.href = `/admin/users/${u.id}`}>
                              <td style={{ padding: "12px 18px" }}>
                                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                                  <div style={{ width: 32, height: 32, borderRadius: "50%", flexShrink: 0, background: `hsl(${(u.email?.charCodeAt(0) ?? 65) * 7 % 360},55%,65%)`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 13, fontWeight: 700, color: "#fff" }}>
                                    {(u.name || u.email || "?").charAt(0).toUpperCase()}
                                  </div>
                                  <div>
                                    <p style={{ fontSize: 13, fontWeight: 600, color: "#1c1917", margin: 0 }}>{u.name || "—"}</p>
                                    <p style={{ fontSize: 11, color: "#a8a29e", margin: 0 }}>{u.email}</p>
                                  </div>
                                </div>
                              </td>
                              <td style={{ padding: "12px 18px" }}>
                                <span style={{ padding: "3px 10px", borderRadius: 99, fontSize: 11, fontWeight: 700, background: meta.bg, color: meta.color, textTransform: "uppercase" }}>
                                  {meta.icon} {meta.label}
                                </span>
                              </td>
                              <td style={{ padding: "12px 18px", fontSize: 13, color: "#57534e", fontWeight: 600 }}>{u.ai_credits_used}</td>
                              <td style={{ padding: "12px 18px", fontSize: 11, color: "#a8a29e", whiteSpace: "nowrap" }}>
                                {new Date(u.created_at).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          </>
        ) : null}
      </div>
    </div>
  );
}

function LoadingGrid() {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 16 }}>
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} style={{ height: 100, borderRadius: 16, background: "linear-gradient(90deg,#f0ede8 25%,#e8e4de 50%,#f0ede8 75%)", backgroundSize: "200% 100%", animation: "shimmer 1.4s infinite" }} />
        ))}
      </div>
    </div>
  );
}
