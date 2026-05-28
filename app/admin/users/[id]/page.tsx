"use client";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { supabase } from "@/lib/supabase";

interface UserDetail {
  profile: any;
  resumes: any[];
  payments: any[];
  atsCount: number;
  chatCount: number;
}

const PLAN_META: Record<string, { color: string; bg: string; label: string; icon: string; limit: number }> = {
  free:    { color: "#78716c", bg: "rgba(120,113,108,0.10)", label: "Free",  icon: "👤", limit: 10  },
  pro:     { color: "#3b82f6", bg: "rgba(59,130,246,0.12)",  label: "Pro",   icon: "⚡", limit: 100 },
  premium: { color: "#d4a017", bg: "rgba(212,160,23,0.12)",  label: "Gold",  icon: "👑", limit: 500 },
};

const STATUS_META: Record<string, { color: string; bg: string }> = {
  captured: { color: "#16a34a", bg: "#dcfce7" },
  created:  { color: "#d97706", bg: "#fef3c7" },
  failed:   { color: "#ef4444", bg: "#fee2e2" },
};

export default function AdminUserDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [detail, setDetail]       = useState<UserDetail | null>(null);
  const [loading, setLoading]     = useState(true);
  const [error, setError]         = useState("");
  const [upgrading, setUpgrading] = useState(false);
  const [upgradeMsg, setUpgradeMsg] = useState("");
  const [token, setToken]         = useState("");

  const loadDetail = async (tok: string) => {
    try {
      const res  = await fetch(`/api/admin/users/${id}`, { headers: { Authorization: `Bearer ${tok}` } });
      const data = await res.json();
      if (!res.ok) { setError(data.error ?? "Failed"); return; }
      setDetail(data);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (!session) return;
      setToken(session.access_token);
      loadDetail(session.access_token);
    });
  }, [id]);

  const upgradePlan = async (newPlan: "free" | "pro" | "premium") => {
    if (!token || !detail) return;
    setUpgrading(true);
    setUpgradeMsg("");
    try {
      const res  = await fetch(`/api/admin/users/${id}`, {
        method:  "PATCH",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body:    JSON.stringify({ plan: newPlan }),
      });
      const data = await res.json();
      if (res.ok) {
        setUpgradeMsg(`✅ Plan updated to ${PLAN_META[newPlan].label}`);
        await loadDetail(token);
      } else {
        setUpgradeMsg(`❌ ${data.error ?? "Failed to update plan"}`);
      }
    } catch (e: any) {
      setUpgradeMsg(`❌ ${e.message}`);
    } finally {
      setUpgrading(false);
    }
  };

  if (loading) return (
    <div style={{ padding: 40, background: "#f0ede8", minHeight: "100vh", fontFamily: "DM Sans, sans-serif", display: "flex", alignItems: "center", gap: 14 }}>
      <div style={{ width: 32, height: 32, border: "3px solid rgba(91,82,232,0.2)", borderTopColor: "#5b52e8", borderRadius: "50%", animation: "spin 0.8s linear infinite" }} />
      <p style={{ color: "#78716c", margin: 0 }}>Loading user profile…</p>
      <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
    </div>
  );

  if (error) return (
    <div style={{ padding: 40, background: "#f0ede8", minHeight: "100vh", fontFamily: "DM Sans, sans-serif" }}>
      <p style={{ color: "#ef4444", marginBottom: 12 }}>❌ {error}</p>
      <Link href="/admin/users" style={{ color: "#5b52e8", fontSize: 13 }}>← Back to Members</Link>
    </div>
  );

  if (!detail) return null;

  const { profile, resumes, payments, atsCount, chatCount } = detail;
  const plan      = profile.plan ?? "free";
  const meta      = PLAN_META[plan] ?? PLAN_META.free;
  const planLimit = profile.ai_credits_limit ?? meta.limit;
  const creditsUsed = profile.ai_credits_used ?? 0;
  const creditsPct  = Math.min(100, Math.round((creditsUsed / planLimit) * 100));
  const totalPaid   = payments.filter((p: any) => p.status === "captured").reduce((s: number, p: any) => s + (p.amount ?? 0), 0);

  return (
    <div style={{ background: "#f0ede8", minHeight: "100vh", fontFamily: "DM Sans, sans-serif" }}>
      <style>{`
        *, *::before, *::after { box-sizing: border-box; }
        @keyframes spin{to{transform:rotate(360deg)}}
        .res-row:hover { background: #fafaf9 !important; }
        .upg-btn {
          flex: 1; padding: 10px 0; border-radius: 11px; font-size: 13px; font-weight: 700;
          border: none; cursor: pointer; font-family: DM Sans,sans-serif;
          transition: all 0.15s; display: flex; align-items: center; justify-content: center; gap: 6px;
        }
        .upg-btn:hover:not(:disabled) { transform: translateY(-1px); filter: brightness(1.06); }
        .upg-btn:disabled { opacity: 0.5; cursor: not-allowed; }
        .detail-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; }
        @media (max-width: 760px) { .detail-grid { grid-template-columns: 1fr; } }
        .quick-stats { display: grid; grid-template-columns: repeat(5,1fr); gap: 12px; }
        @media (max-width: 860px) { .quick-stats { grid-template-columns: repeat(3,1fr); } }
        @media (max-width: 500px) { .quick-stats { grid-template-columns: repeat(2,1fr); } }
      `}</style>

      {/* Header */}
      <div style={{ padding: "32px 36px 0" }}>
        <Link href="/admin/users" style={{ fontSize: 12, color: "#78716c", textDecoration: "none", display: "inline-flex", alignItems: "center", gap: 4, marginBottom: 20 }}>
          ← Back to Members
        </Link>
        <div style={{ display: "flex", alignItems: "center", gap: 16, flexWrap: "wrap" }}>
          <div style={{
            width: 56, height: 56, borderRadius: "50%", flexShrink: 0,
            background: `hsl(${(profile.email?.charCodeAt(0) ?? 65) * 7 % 360},55%,65%)`,
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: 22, fontWeight: 800, color: "#fff", border: "3px solid white",
            boxShadow: "0 2px 12px rgba(0,0,0,0.12)",
          }}>
            {(profile.name || profile.email || "?").charAt(0).toUpperCase()}
          </div>
          <div>
            <h1 style={{ fontFamily: "Syne, sans-serif", fontSize: 24, fontWeight: 800, color: "#1c1917", margin: 0 }}>
              {profile.name || "Unnamed User"}
            </h1>
            <p style={{ fontSize: 13, color: "#78716c", margin: "3px 0 0" }}>{profile.email}</p>
          </div>
          <span style={{ marginLeft: "auto", padding: "6px 16px", borderRadius: 99, fontSize: 13, fontWeight: 700, background: meta.bg, color: meta.color, border: `1px solid ${meta.color}33` }}>
            {meta.icon} {meta.label} Plan
          </span>
        </div>
      </div>

      <div style={{ padding: "24px 36px", display: "flex", flexDirection: "column", gap: 22 }}>

        {/* Quick stats */}
        <div className="quick-stats">
          {[
            { label: "Resumes",       value: resumes.length,  icon: "📄", color: "#5b52e8" },
            { label: "ATS Runs",      value: atsCount,        icon: "📊", color: "#16a34a" },
            { label: "Chat Sessions", value: chatCount,       icon: "💬", color: "#0891b2" },
            { label: "Payments",      value: payments.length, icon: "💳", color: "#d97706" },
            { label: "Total Paid",    value: `₹${Math.round(totalPaid / 100).toLocaleString()}`, icon: "💰", color: "#16a34a" },
          ].map((s, i) => (
            <div key={i} style={{ background: "#fff", border: "1px solid #e5e1da", borderRadius: 14, padding: "16px 18px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 10 }}>
                <span style={{ fontSize: 10, fontWeight: 700, color: "#a8a29e", textTransform: "uppercase", letterSpacing: "0.08em" }}>{s.label}</span>
                <span style={{ fontSize: 18 }}>{s.icon}</span>
              </div>
              <p style={{ fontFamily: "Syne, sans-serif", fontSize: 28, fontWeight: 800, color: s.color, margin: 0 }}>{s.value}</p>
            </div>
          ))}
        </div>

        {/* Manual Plan Upgrade */}
        <div style={{ background: "#fff", border: "1px solid #e5e1da", borderRadius: 16, padding: 24 }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }}>
            <p style={{ fontSize: 11, fontWeight: 700, color: "#a8a29e", textTransform: "uppercase", letterSpacing: "0.1em", margin: 0 }}>⚙️ Manual Plan Override</p>
            <span style={{ padding: "4px 12px", borderRadius: 99, fontSize: 12, fontWeight: 700, background: meta.bg, color: meta.color }}>
              Currently: {meta.icon} {meta.label}
            </span>
          </div>
          <p style={{ fontSize: 13, color: "#57534e", margin: "0 0 16px" }}>
            Manually upgrade or downgrade this user's plan. Credits will be reset to the plan's default allocation.
          </p>
          <div style={{ display: "flex", gap: 10 }}>
            {(["free", "pro", "premium"] as const).map((p) => {
              const m = PLAN_META[p];
              const isCurrent = plan === p;
              return (
                <button
                  key={p}
                  className="upg-btn"
                  disabled={upgrading || isCurrent}
                  onClick={() => upgradePlan(p)}
                  style={{
                    background: isCurrent ? m.bg : p === "premium"
                      ? "linear-gradient(135deg,#d4a017,#f59e0b)"
                      : p === "pro"
                      ? "linear-gradient(135deg,#3b82f6,#6366f1)"
                      : "#f0ede8",
                    color: isCurrent ? m.color : p === "free" ? "#57534e" : "#fff",
                    border: isCurrent ? `2px solid ${m.color}` : "none",
                    boxShadow: isCurrent ? "none" : p !== "free" ? "0 4px 14px rgba(0,0,0,0.15)" : "none",
                    opacity: isCurrent ? 0.7 : 1,
                  }}
                >
                  {upgrading ? "…" : `${m.icon} ${m.label}`}
                  {isCurrent && " ✓"}
                </button>
              );
            })}
          </div>
          {upgradeMsg && (
            <p style={{ fontSize: 13, marginTop: 12, color: upgradeMsg.startsWith("✅") ? "#16a34a" : "#ef4444", fontWeight: 600 }}>
              {upgradeMsg}
            </p>
          )}
        </div>

        {/* Profile + Credits */}
        <div className="detail-grid">
          {/* Profile info */}
          <div style={{ background: "#fff", border: "1px solid #e5e1da", borderRadius: 16, padding: 24 }}>
            <p style={sectionLabel}>Profile Details</p>
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              {[
                { label: "User ID",  value: profile.id },
                { label: "Email",    value: profile.email },
                { label: "Name",     value: profile.name || "—" },
                { label: "Plan",     value: `${meta.icon} ${meta.label}` },
                { label: "Joined",   value: new Date(profile.created_at).toLocaleString("en-IN") },
                { label: "Updated",  value: new Date(profile.updated_at ?? profile.created_at).toLocaleString("en-IN") },
              ].map(({ label, value }) => (
                <div key={label} style={{ display: "flex", gap: 12 }}>
                  <span style={{ fontSize: 12, color: "#a8a29e", width: 72, flexShrink: 0, paddingTop: 1 }}>{label}</span>
                  <span style={{ fontSize: 13, color: "#1c1917", fontWeight: 500, wordBreak: "break-all" }}>{value}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Credits */}
          <div style={{ background: "#fff", border: "1px solid #e5e1da", borderRadius: 16, padding: 24 }}>
            <p style={sectionLabel}>AI Credits Usage</p>
            <div style={{ marginBottom: 20 }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
                <span style={{ fontSize: 13, color: "#57534e" }}>Used</span>
                <span style={{ fontSize: 15, fontWeight: 700, color: "#1c1917" }}>{creditsUsed} / {planLimit}</span>
              </div>
              <div style={{ background: "#f0ede8", borderRadius: 99, height: 10, overflow: "hidden" }}>
                <div style={{
                  width: `${creditsPct}%`, height: "100%", borderRadius: 99, transition: "width 1s ease",
                  background: creditsPct > 80
                    ? "linear-gradient(90deg,#ef4444,#f87171)"
                    : creditsPct > 50
                    ? "linear-gradient(90deg,#d97706,#fbbf24)"
                    : plan === "premium"
                    ? "linear-gradient(90deg,#d4a017,#f59e0b)"
                    : "linear-gradient(90deg,#3b82f6,#6366f1)",
                }} />
              </div>
              <p style={{ fontSize: 12, color: "#a8a29e", margin: "6px 0 0" }}>{creditsPct}% of plan limit used</p>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {[
                { label: "Plan Limit",    value: meta.limit },
                { label: "Stored Limit",  value: planLimit },
                { label: "Credits Used",  value: creditsUsed },
                { label: "Remaining",     value: Math.max(0, planLimit - creditsUsed) },
              ].map(({ label, value }) => (
                <div key={label} style={{ display: "flex", justifyContent: "space-between" }}>
                  <span style={{ fontSize: 12, color: "#a8a29e" }}>{label}</span>
                  <span style={{ fontSize: 13, fontWeight: 600, color: "#1c1917" }}>{value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Resumes */}
        {resumes.length > 0 && (
          <div style={{ background: "#fff", border: "1px solid #e5e1da", borderRadius: 16, overflow: "hidden" }}>
            <div style={{ padding: "16px 22px", borderBottom: "1px solid #f0ede8" }}>
              <p style={{ ...sectionLabel, marginBottom: 0 }}>📄 Resumes ({resumes.length})</p>
            </div>
            <div style={{ overflowX: "auto" }}>
              <table style={{ width: "100%", borderCollapse: "collapse", minWidth: 540 }}>
                <thead>
                  <tr style={{ background: "#fafaf9" }}>
                    {["Title", "Template", "Status", "ATS Score", "Last Updated"].map(h => (
                      <th key={h} style={{ padding: "10px 18px", textAlign: "left", fontSize: 10, fontWeight: 700, color: "#a8a29e", textTransform: "uppercase", letterSpacing: "0.06em" }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {resumes.map((r: any) => (
                    <tr key={r.id} className="res-row" style={{ borderTop: "1px solid #f5f5f4" }}>
                      <td style={{ padding: "12px 18px", fontSize: 13, fontWeight: 600, color: "#1c1917" }}>{r.title}</td>
                      <td style={{ padding: "12px 18px", fontSize: 12, color: "#57534e", textTransform: "capitalize" }}>{r.template}</td>
                      <td style={{ padding: "12px 18px" }}>
                        <span style={{ padding: "2px 8px", borderRadius: 99, fontSize: 11, fontWeight: 600, background: r.status === "complete" ? "#dcfce7" : "#f5f5f4", color: r.status === "complete" ? "#16a34a" : "#78716c", textTransform: "capitalize" }}>
                          {r.status}
                        </span>
                      </td>
                      <td style={{ padding: "12px 18px", fontSize: 13, fontWeight: 700, color: r.ats_score > 70 ? "#16a34a" : r.ats_score > 40 ? "#d97706" : "#ef4444" }}>
                        {r.ats_score ? `${r.ats_score}/100` : "—"}
                      </td>
                      <td style={{ padding: "12px 18px", fontSize: 11, color: "#a8a29e" }}>
                        {new Date(r.updated_at).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Payments */}
        {payments.length > 0 && (
          <div style={{ background: "#fff", border: "1px solid #e5e1da", borderRadius: 16, overflow: "hidden" }}>
            <div style={{ padding: "16px 22px", borderBottom: "1px solid #f0ede8" }}>
              <p style={{ ...sectionLabel, marginBottom: 0 }}>💳 Payment History ({payments.length})</p>
            </div>
            <div style={{ overflowX: "auto" }}>
              <table style={{ width: "100%", borderCollapse: "collapse", minWidth: 540 }}>
                <thead>
                  <tr style={{ background: "#fafaf9" }}>
                    {["Plan", "Amount", "Status", "Payment ID", "Date"].map(h => (
                      <th key={h} style={{ padding: "10px 18px", textAlign: "left", fontSize: 10, fontWeight: 700, color: "#a8a29e", textTransform: "uppercase", letterSpacing: "0.06em" }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {payments.map((p: any) => {
                    const pm = PLAN_META[p.plan] ?? PLAN_META.free;
                    const sm = STATUS_META[p.status] ?? { color: "#78716c", bg: "#f5f5f4" };
                    return (
                      <tr key={p.id} style={{ borderTop: "1px solid #f5f5f4" }}>
                        <td style={{ padding: "12px 18px" }}>
                          <span style={{ padding: "3px 10px", borderRadius: 99, fontSize: 11, fontWeight: 700, background: pm.bg, color: pm.color, textTransform: "uppercase" }}>
                            {pm.icon} {pm.label}
                          </span>
                        </td>
                        <td style={{ padding: "12px 18px", fontSize: 13, fontWeight: 700, color: "#1c1917" }}>
                          ₹{Math.round((p.amount ?? 0) / 100).toLocaleString()}
                        </td>
                        <td style={{ padding: "12px 18px" }}>
                          <span style={{ padding: "3px 10px", borderRadius: 99, fontSize: 11, fontWeight: 600, background: sm.bg, color: sm.color, textTransform: "capitalize" }}>
                            {p.status}
                          </span>
                        </td>
                        <td style={{ padding: "12px 18px", fontSize: 11, color: "#a8a29e", fontFamily: "monospace", maxWidth: 180, overflow: "hidden", textOverflow: "ellipsis" }}>
                          {p.razorpay_payment_id || p.razorpay_order_id || "—"}
                        </td>
                        <td style={{ padding: "12px 18px", fontSize: 11, color: "#a8a29e" }}>
                          {new Date(p.created_at).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Empty state if no activity */}
        {resumes.length === 0 && payments.length === 0 && (
          <div style={{ background: "#fff", border: "1px solid #e5e1da", borderRadius: 16, padding: "40px", textAlign: "center" }}>
            <p style={{ fontSize: 32, margin: "0 0 10px" }}>🌱</p>
            <p style={{ fontSize: 14, color: "#a8a29e", fontFamily: "DM Sans, sans-serif" }}>No resumes or payments yet for this user.</p>
          </div>
        )}

      </div>
    </div>
  );
}

const sectionLabel: React.CSSProperties = {
  fontSize: 11, fontWeight: 700, color: "#a8a29e",
  textTransform: "uppercase", letterSpacing: "0.10em",
  fontFamily: "DM Sans, sans-serif", margin: "0 0 16px",
};
