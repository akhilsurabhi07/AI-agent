"use client";
import { useEffect, useState, useCallback } from "react";
import { supabase } from "@/lib/supabase";

// ── Template definitions (mirrors lib/email-templates.ts) ────────────────────
const TEMPLATES = [
  { id: "ats_score",     name: "Check Your ATS Score",     icon: "📊" },
  { id: "create_resume", name: "Create Your First Resume", icon: "📝" },
  { id: "upgrade_pro",   name: "Upgrade to Pro",           icon: "⚡" },
  { id: "new_feature",   name: "New Feature: AI Job Agent", icon: "🤖" },
  { id: "special_offer", name: "Special 50% Off Pro",      icon: "🎉" },
  { id: "resume_tips",   name: "Resume Tips & Tricks",     icon: "💡" },
];

interface Campaign {
  id?: string;
  subject: string;
  audience: string;
  sent_count: number;
  status: string;
  created_at: string;
  template_id?: string;
}

interface Stats {
  totalCampaigns: number;
  totalSent: number;
  todayCount: number;
}

const AUDIENCE_OPTIONS = [
  { value: "all",     label: "All Users" },
  { value: "free",    label: "Free Only" },
  { value: "pro",     label: "Pro Only" },
  { value: "premium", label: "Premium Only" },
];

export default function AdminEmailsPage() {
  const [loading, setLoading] = useState(true);
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [stats, setStats] = useState<Stats>({ totalCampaigns: 0, totalSent: 0, todayCount: 0 });

  // Composer state
  const [templateId, setTemplateId] = useState("");
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const [audience, setAudience] = useState("all");
  const [showPreview, setShowPreview] = useState(false);
  const [sending, setSending] = useState(false);
  const [sendingTest, setSendingTest] = useState(false);
  const [toast, setToast] = useState<{ msg: string; type: "success" | "error" } | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);

  // ── Auto-fill templates ──────────────────────────────────────────────────
  const loadTemplateContent = useCallback(async (id: string) => {
    if (!id) return;
    // Dynamically import templates (they're server-side, so we fetch via a trick)
    // Instead, we define the template subjects/bodies inline here to avoid importing server code
    const appUrl = typeof window !== "undefined" ? window.location.origin : "";
    const templateMap: Record<string, { subject: string; body: string }> = {
      ats_score: {
        subject: "📊 Do you know your resume ATS score?",
        body: getTemplateBody("ats_score", appUrl),
      },
      create_resume: {
        subject: "📝 Ready to build your perfect resume?",
        body: getTemplateBody("create_resume", appUrl),
      },
      upgrade_pro: {
        subject: "⚡ Unlock the full power of ReshireAI Pro",
        body: getTemplateBody("upgrade_pro", appUrl),
      },
      new_feature: {
        subject: "🤖 NEW: AI Job Agent just launched!",
        body: getTemplateBody("new_feature", appUrl),
      },
      special_offer: {
        subject: "🎉 Limited Time: 50% OFF ReshireAI Pro!",
        body: getTemplateBody("special_offer", appUrl),
      },
      resume_tips: {
        subject: "💡 5 resume tips that actually get interviews",
        body: getTemplateBody("resume_tips", appUrl),
      },
    };
    const t = templateMap[id];
    if (t) {
      setSubject(t.subject);
      setBody(t.body);
    }
  }, []);

  useEffect(() => {
    if (templateId) loadTemplateContent(templateId);
    else { setSubject(""); setBody(""); }
  }, [templateId, loadTemplateContent]);

  // ── Load campaigns ────────────────────────────────────────────────────────
  const load = useCallback(async () => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) return;
      const res = await fetch("/api/admin/emails", {
        headers: { Authorization: `Bearer ${session.access_token}` },
      });
      const data = await res.json();
      if (res.ok) {
        setCampaigns(data.campaigns ?? []);
        setStats(data.stats ?? { totalCampaigns: 0, totalSent: 0, todayCount: 0 });
      }
    } catch {
      // Fail silently
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  // ── Toast auto-dismiss ─────────────────────────────────────────────────────
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 4000);
    return () => clearTimeout(t);
  }, [toast]);

  // ── Send test ──────────────────────────────────────────────────────────────
  const handleSendTest = async () => {
    if (!subject || !body) { setToast({ msg: "Subject and body are required", type: "error" }); return; }
    setSendingTest(true);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) return;
      const res = await fetch("/api/admin/emails/send", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${session.access_token}`,
        },
        body: JSON.stringify({ subject, body }),
      });
      const data = await res.json();
      if (res.ok) setToast({ msg: "✅ Test email sent to your inbox!", type: "success" });
      else setToast({ msg: data.error ?? "Failed to send test", type: "error" });
    } catch (err: any) {
      setToast({ msg: err.message ?? "Failed", type: "error" });
    } finally {
      setSendingTest(false);
    }
  };

  // ── Send campaign ──────────────────────────────────────────────────────────
  const handleSendCampaign = async () => {
    setConfirmOpen(false);
    if (!subject || !body) { setToast({ msg: "Subject and body are required", type: "error" }); return; }
    setSending(true);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) return;
      const res = await fetch("/api/admin/emails", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${session.access_token}`,
        },
        body: JSON.stringify({ subject, body, audience, templateId }),
      });
      const data = await res.json();
      if (res.ok) {
        setToast({ msg: `🚀 Campaign sent to ${data.sent} users!`, type: "success" });
        setTemplateId(""); setSubject(""); setBody("");
        load();
      } else {
        setToast({ msg: data.error ?? "Failed to send campaign", type: "error" });
      }
    } catch (err: any) {
      setToast({ msg: err.message ?? "Failed", type: "error" });
    } finally {
      setSending(false);
    }
  };

  return (
    <div style={{ background: "#f0ede8", minHeight: "100vh", fontFamily: "DM Sans, sans-serif" }}>
      <style>{`
        *, *::before, *::after { box-sizing: border-box; }
        @keyframes fadeUp { from{opacity:0;transform:translateY(14px)} to{opacity:1;transform:translateY(0)} }
        @keyframes shimmer { from{background-position:-200% 0} to{background-position:200% 0} }
        @keyframes pulse { 0%,100%{opacity:1} 50%{opacity:0.5} }
        @keyframes slideIn { from{opacity:0;transform:translateY(-10px)} to{opacity:1;transform:translateY(0)} }
        .fu { animation: fadeUp 0.4s ease forwards; opacity:0; }
        .em-stat-card {
          background: #fff; border: 1px solid #e5e1da; border-radius: 16px;
          padding: 22px 24px; transition: transform 0.2s, box-shadow 0.2s;
          position: relative; overflow: hidden;
        }
        .em-stat-card::before {
          content:''; position:absolute; top:0; left:0; right:0; height:3px;
          background: var(--card-accent, transparent);
        }
        .em-stat-card:hover { transform: translateY(-3px); box-shadow: 0 10px 28px rgba(0,0,0,0.08); }
        .em-stats-grid { display: grid; grid-template-columns: repeat(3,1fr); gap: 16px; }
        .em-main-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; }
        .em-select, .em-input {
          width: 100%; padding: 10px 14px; border-radius: 10px; border: 1px solid #e5e1da;
          font-size: 14px; font-family: 'DM Sans', sans-serif; color: #1c1917;
          background: #fff; outline: none; transition: border-color 0.15s;
        }
        .em-select:focus, .em-input:focus { border-color: #5b52e8; }
        .em-textarea {
          width: 100%; padding: 12px 14px; border-radius: 10px; border: 1px solid #e5e1da;
          font-size: 13px; font-family: 'DM Sans', sans-serif; color: #1c1917;
          background: #fff; outline: none; resize: vertical; min-height: 200px;
          transition: border-color 0.15s; line-height: 1.5;
        }
        .em-textarea:focus { border-color: #5b52e8; }
        .em-btn {
          padding: 10px 20px; border-radius: 10px; border: none; font-size: 13px;
          font-weight: 700; cursor: pointer; font-family: 'DM Sans', sans-serif;
          transition: all 0.15s; display: inline-flex; align-items: center; gap: 6px;
        }
        .em-btn:disabled { opacity: 0.5; cursor: not-allowed; }
        .em-btn-primary { background: linear-gradient(135deg,#5b52e8,#7c3aed); color: #fff; }
        .em-btn-primary:hover:not(:disabled) { box-shadow: 0 4px 16px rgba(91,82,232,0.3); transform: translateY(-1px); }
        .em-btn-dark { background: #1c1917; color: #fff; }
        .em-btn-dark:hover:not(:disabled) { background: #292524; }
        .em-btn-outline { background: #fff; color: #1c1917; border: 1px solid #e5e1da; }
        .em-btn-outline:hover:not(:disabled) { background: #f9f7f4; }
        .refresh-btn { background: #1c1917; color: #fff; border: none; padding: 8px 18px; border-radius: 10px; font-size: 13px; font-weight: 600; cursor: pointer; font-family: 'DM Sans',sans-serif; transition: all 0.15s; display: flex; align-items: center; gap: 6px; }
        .refresh-btn:hover { background: #292524; }
        .em-toast {
          position: fixed; top: 20px; right: 20px; z-index: 9999;
          padding: 14px 22px; border-radius: 12px; font-size: 14px; font-weight: 600;
          font-family: 'DM Sans', sans-serif; animation: slideIn 0.3s ease; max-width: 400px;
          box-shadow: 0 8px 24px rgba(0,0,0,0.12);
        }
        .em-badge {
          padding: 3px 10px; border-radius: 99px; font-size: 11px; font-weight: 700;
          text-transform: uppercase; display: inline-block;
        }
        .em-overlay {
          position: fixed; inset: 0; background: rgba(0,0,0,0.5); z-index: 999;
          display: flex; align-items: center; justify-content: center;
          animation: fadeUp 0.2s ease;
        }
        .em-modal {
          background: #fff; border-radius: 16px; padding: 28px; max-width: 420px;
          width: 90%; box-shadow: 0 20px 60px rgba(0,0,0,0.2);
        }
        .row-hover:hover { background: #f9f7f4 !important; }
        @media (max-width: 900px) {
          .em-stats-grid { grid-template-columns: 1fr 1fr; }
          .em-main-grid { grid-template-columns: 1fr; }
        }
        @media (max-width: 600px) {
          .em-stats-grid { grid-template-columns: 1fr; }
        }
      `}</style>

      {/* Toast */}
      {toast && (
        <div className="em-toast" style={{
          background: toast.type === "success" ? "#f0fdf4" : "#fef2f2",
          color: toast.type === "success" ? "#16a34a" : "#dc2626",
          border: `1px solid ${toast.type === "success" ? "#bbf7d0" : "#fecaca"}`,
        }}>
          {toast.msg}
        </div>
      )}

      {/* Confirmation Modal */}
      {confirmOpen && (
        <div className="em-overlay" onClick={() => setConfirmOpen(false)}>
          <div className="em-modal" onClick={(e) => e.stopPropagation()}>
            <p style={{ fontSize: 18, fontWeight: 700, color: "#1c1917", margin: "0 0 8px", fontFamily: "Syne, sans-serif" }}>
              🚀 Send Campaign?
            </p>
            <p style={{ fontSize: 14, color: "#57534e", margin: "0 0 20px", lineHeight: 1.6 }}>
              This will send <strong>"{subject}"</strong> to <strong>{AUDIENCE_OPTIONS.find(a => a.value === audience)?.label ?? "All Users"}</strong>. This action cannot be undone.
            </p>
            <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
              <button className="em-btn em-btn-outline" onClick={() => setConfirmOpen(false)}>Cancel</button>
              <button className="em-btn em-btn-primary" onClick={handleSendCampaign}>Yes, Send It</button>
            </div>
          </div>
        </div>
      )}

      {/* Page Header */}
      <div style={{ padding: "32px 36px 0", display: "flex", alignItems: "flex-start", justifyContent: "space-between", flexWrap: "wrap", gap: 16 }}>
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 6 }}>
            <span style={{ fontSize: 24 }}>📧</span>
            <h1 style={{ fontFamily: "Syne, sans-serif", fontSize: 28, fontWeight: 800, color: "#1c1917", margin: 0 }}>Email Campaigns</h1>
          </div>
          <p style={{ fontSize: 13, color: "#78716c", margin: "4px 0 0" }}>Send targeted campaigns to your users</p>
        </div>
        <button className="refresh-btn" onClick={() => { setLoading(true); load(); }}>
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5"><path d="M23 4v6h-6M1 20v-6h6"/><path d="M3.51 9a9 9 0 0114.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0020.49 15"/></svg>
          Refresh
        </button>
      </div>

      <div style={{ padding: "24px 36px", display: "flex", flexDirection: "column", gap: 24 }}>
        {loading ? (
          <LoadingState />
        ) : (
          <>
            {/* Stats Row */}
            <div className="em-stats-grid">
              {[
                { label: "Total Campaigns", value: stats.totalCampaigns, suffix: "sent", icon: "📨", color: "#5b52e8", accent: "linear-gradient(90deg,#5b52e8,#a78bfa)", delay: "0.05s" },
                { label: "Emails Delivered", value: stats.totalSent, suffix: "total", icon: "✉️", color: "#16a34a", accent: "linear-gradient(90deg,#16a34a,#4ade80)", delay: "0.10s" },
                { label: "Sent Today", value: stats.todayCount, suffix: "campaigns", icon: "📅", color: "#d4a017", accent: "linear-gradient(90deg,#d4a017,#fbbf24)", delay: "0.15s" },
              ].map((s, i) => (
                <div key={i} className="em-stat-card fu" style={{ animationDelay: s.delay, "--card-accent": s.accent } as any}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
                    <span style={{ fontSize: 10, fontWeight: 700, color: "#a8a29e", textTransform: "uppercase", letterSpacing: "0.1em" }}>{s.label}</span>
                    <div style={{ width: 34, height: 34, borderRadius: 10, background: `${s.color}15`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18 }}>{s.icon}</div>
                  </div>
                  <p style={{ fontFamily: "Syne, sans-serif", fontSize: 36, fontWeight: 800, color: s.color, margin: 0, lineHeight: 1 }}>
                    {typeof s.value === "number" ? s.value.toLocaleString() : s.value}
                  </p>
                  <p style={{ fontSize: 12, color: "#a8a29e", margin: "4px 0 0" }}>{s.suffix}</p>
                </div>
              ))}
            </div>

            {/* Composer + Preview */}
            <div className="em-main-grid">
              {/* Campaign Composer */}
              <div className="fu" style={{ animationDelay: "0.2s", background: "#fff", border: "1px solid #e5e1da", borderRadius: 16, padding: 24 }}>
                <p style={{ fontSize: 11, fontWeight: 700, color: "#a8a29e", textTransform: "uppercase", letterSpacing: "0.1em", margin: "0 0 20px" }}>Campaign Composer</p>

                {/* Template */}
                <div style={{ marginBottom: 16 }}>
                  <label style={{ fontSize: 12, fontWeight: 600, color: "#57534e", marginBottom: 6, display: "block" }}>Template</label>
                  <select
                    className="em-select"
                    value={templateId}
                    onChange={(e) => setTemplateId(e.target.value)}
                  >
                    <option value="">Custom (blank)</option>
                    {TEMPLATES.map((t) => (
                      <option key={t.id} value={t.id}>{t.icon} {t.name}</option>
                    ))}
                  </select>
                </div>

                {/* Subject */}
                <div style={{ marginBottom: 16 }}>
                  <label style={{ fontSize: 12, fontWeight: 600, color: "#57534e", marginBottom: 6, display: "block" }}>Subject Line</label>
                  <input
                    className="em-input"
                    type="text"
                    placeholder="Enter email subject..."
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                  />
                </div>

                {/* Body */}
                <div style={{ marginBottom: 16 }}>
                  <label style={{ fontSize: 12, fontWeight: 600, color: "#57534e", marginBottom: 6, display: "block" }}>
                    Email Body (HTML)
                    <span style={{ fontSize: 11, color: "#a8a29e", fontWeight: 400, marginLeft: 8 }}>Supports {"{{name}}"} placeholder</span>
                  </label>
                  <textarea
                    className="em-textarea"
                    placeholder="Enter HTML email body..."
                    value={body}
                    onChange={(e) => setBody(e.target.value)}
                  />
                </div>

                {/* Audience */}
                <div style={{ marginBottom: 20 }}>
                  <label style={{ fontSize: 12, fontWeight: 600, color: "#57534e", marginBottom: 6, display: "block" }}>Audience</label>
                  <select
                    className="em-select"
                    value={audience}
                    onChange={(e) => setAudience(e.target.value)}
                  >
                    {AUDIENCE_OPTIONS.map((a) => (
                      <option key={a.value} value={a.value}>{a.label}</option>
                    ))}
                  </select>
                </div>

                {/* Action buttons */}
                <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
                  <button
                    className="em-btn em-btn-outline"
                    onClick={() => setShowPreview(!showPreview)}
                  >
                    {showPreview ? "Hide" : "👁️ Show"} Preview
                  </button>
                  <button
                    className="em-btn em-btn-dark"
                    disabled={sendingTest || !subject || !body}
                    onClick={handleSendTest}
                  >
                    {sendingTest ? "Sending..." : "📧 Send Test"}
                  </button>
                  <button
                    className="em-btn em-btn-primary"
                    disabled={sending || !subject || !body}
                    onClick={() => setConfirmOpen(true)}
                  >
                    {sending ? "Sending..." : "🚀 Send Campaign"}
                  </button>
                </div>
              </div>

              {/* Preview Panel */}
              <div className="fu" style={{ animationDelay: "0.25s", background: "#fff", border: "1px solid #e5e1da", borderRadius: 16, overflow: "hidden", display: "flex", flexDirection: "column" }}>
                <div style={{ padding: "18px 24px", borderBottom: "1px solid #f0ede8", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                  <p style={{ fontSize: 11, fontWeight: 700, color: "#a8a29e", textTransform: "uppercase", letterSpacing: "0.1em", margin: 0 }}>Email Preview</p>
                  {subject && <span style={{ fontSize: 11, color: "#78716c", maxWidth: 200, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{subject}</span>}
                </div>
                <div style={{ flex: 1, overflow: "auto", background: "#f9f7f4" }}>
                  {body ? (
                    <iframe
                      srcDoc={body.replace(/\{\{name\}\}/g, "John")}
                      title="Email Preview"
                      style={{ width: "100%", height: "100%", minHeight: 400, border: "none" }}
                      sandbox=""
                    />
                  ) : (
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "center", minHeight: 400, color: "#a8a29e", fontSize: 14 }}>
                      Select a template or write content to preview
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Campaign History */}
            <div className="fu" style={{ animationDelay: "0.3s", background: "#fff", border: "1px solid #e5e1da", borderRadius: 16, overflow: "hidden" }}>
              <div style={{ padding: "18px 24px", borderBottom: "1px solid #f0ede8" }}>
                <p style={{ fontSize: 11, fontWeight: 700, color: "#a8a29e", textTransform: "uppercase", letterSpacing: "0.1em", margin: 0 }}>Campaign History</p>
              </div>
              {campaigns.length === 0 ? (
                <div style={{ padding: 40, textAlign: "center" }}>
                  <p style={{ fontSize: 28, margin: "0 0 8px" }}>📭</p>
                  <p style={{ fontSize: 14, color: "#78716c", margin: 0 }}>No campaigns sent yet. Create your first one above!</p>
                </div>
              ) : (
                <div style={{ overflowX: "auto" }}>
                  <table style={{ width: "100%", borderCollapse: "collapse", minWidth: 560 }}>
                    <thead>
                      <tr style={{ background: "#fafaf9" }}>
                        {["Subject", "Audience", "Sent", "Status", "Date"].map((h) => (
                          <th key={h} style={{ padding: "10px 18px", textAlign: "left", fontSize: 10, fontWeight: 700, color: "#a8a29e", textTransform: "uppercase", letterSpacing: "0.07em" }}>{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {campaigns.map((c, i) => (
                        <tr key={c.id ?? i} className="row-hover" style={{ borderTop: "1px solid #f5f5f4" }}>
                          <td style={{ padding: "12px 18px", fontSize: 13, fontWeight: 600, color: "#1c1917", maxWidth: 240, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                            {c.subject}
                          </td>
                          <td style={{ padding: "12px 18px" }}>
                            <span className="em-badge" style={{
                              background: c.audience === "all" ? "rgba(91,82,232,0.1)" : c.audience === "pro" ? "rgba(59,130,246,0.1)" : c.audience === "premium" ? "rgba(212,160,23,0.1)" : "rgba(120,113,108,0.1)",
                              color: c.audience === "all" ? "#5b52e8" : c.audience === "pro" ? "#3b82f6" : c.audience === "premium" ? "#d4a017" : "#78716c",
                            }}>
                              {c.audience ?? "all"}
                            </span>
                          </td>
                          <td style={{ padding: "12px 18px", fontSize: 13, fontWeight: 700, color: "#1c1917" }}>
                            {c.sent_count}
                          </td>
                          <td style={{ padding: "12px 18px" }}>
                            <span className="em-badge" style={{
                              background: c.status === "sent" ? "rgba(22,163,74,0.1)" : c.status === "partial" ? "rgba(234,179,8,0.1)" : "rgba(220,38,38,0.1)",
                              color: c.status === "sent" ? "#16a34a" : c.status === "partial" ? "#ca8a04" : "#dc2626",
                            }}>
                              {c.status}
                            </span>
                          </td>
                          <td style={{ padding: "12px 18px", fontSize: 11, color: "#a8a29e", whiteSpace: "nowrap" }}>
                            {new Date(c.created_at).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" })}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

// ── Loading skeleton ─────────────────────────────────────────────────────────
function LoadingState() {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 16 }}>
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} style={{ height: 100, borderRadius: 16, background: "linear-gradient(90deg,#f0ede8 25%,#e8e4de 50%,#f0ede8 75%)", backgroundSize: "200% 100%", animation: "shimmer 1.4s infinite" }} />
        ))}
      </div>
      <div style={{ height: 400, borderRadius: 16, background: "linear-gradient(90deg,#f0ede8 25%,#e8e4de 50%,#f0ede8 75%)", backgroundSize: "200% 100%", animation: "shimmer 1.4s infinite" }} />
    </div>
  );
}

// ── Full HTML template builder (client-side mirror of lib/email-templates) ───
function getTemplateBody(id: string, appUrl: string): string {
  const year = new Date().getFullYear();

  const wrap = (title: string, content: string, ctaText: string, ctaUrl: string) => `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8"/>
<meta name="viewport" content="width=device-width,initial-scale=1"/>
<title>${title}</title>
</head>
<body style="margin:0;padding:0;background:#f4f2ee;font-family:'DM Sans',system-ui,-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f4f2ee;">
<tr><td align="center" style="padding:32px 16px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:580px;background:#ffffff;border-radius:16px;overflow:hidden;box-shadow:0 4px 24px rgba(0,0,0,0.06);">
<tr><td style="background:linear-gradient(135deg,#5b52e8,#7c3aed);padding:36px 32px;text-align:center;">
  <table role="presentation" cellpadding="0" cellspacing="0" style="margin:0 auto;">
    <tr>
      <td style="width:36px;height:36px;border-radius:10px;background:rgba(255,255,255,0.2);text-align:center;vertical-align:middle;font-size:18px;line-height:36px;">⚡</td>
      <td style="padding-left:10px;font-family:'DM Sans',system-ui,sans-serif;font-size:20px;font-weight:800;color:#ffffff;letter-spacing:-0.02em;">ReshireAI</td>
    </tr>
  </table>
  <p style="margin:12px 0 0;font-size:22px;font-weight:700;color:#ffffff;line-height:1.3;">${title}</p>
</td></tr>
<tr><td style="padding:32px 32px 24px;">
  ${content}
</td></tr>
<tr><td style="padding:0 32px 32px;text-align:center;">
  <a href="${ctaUrl}" style="display:inline-block;padding:14px 36px;background:linear-gradient(135deg,#5b52e8,#7c3aed);color:#ffffff;font-size:15px;font-weight:700;text-decoration:none;border-radius:10px;font-family:'DM Sans',system-ui,sans-serif;letter-spacing:0.02em;">${ctaText}</a>
</td></tr>
<tr><td style="padding:20px 32px;border-top:1px solid #f0ede8;text-align:center;">
  <p style="margin:0 0 6px;font-size:12px;color:#a8a29e;">You're receiving this because you signed up for ReshireAI.</p>
  <a href="${ctaUrl}/unsubscribe" style="font-size:12px;color:#78716c;text-decoration:underline;">Unsubscribe</a>
  <p style="margin:10px 0 0;font-size:11px;color:#d6d3d1;">&copy; ${year} ReshireAI. All rights reserved.</p>
</td></tr>
</table>
</td></tr>
</table>
</body>
</html>`;

  const templates: Record<string, { title: string; content: string; cta: string; ctaUrl: string }> = {
    ats_score: {
      title: "Check Your ATS Score",
      content: `<p style="margin:0 0 16px;font-size:15px;color:#1c1917;line-height:1.6;">Hey {{name}},</p>
<p style="margin:0 0 16px;font-size:15px;color:#44403c;line-height:1.6;">Did you know that <strong style="color:#5b52e8;">75% of resumes</strong> are rejected by ATS systems before a human ever sees them?</p>
<p style="margin:0 0 16px;font-size:15px;color:#44403c;line-height:1.6;">Our AI-powered ATS scanner analyzes your resume against industry standards and gives you an instant score with actionable feedback.</p>
<table role="presentation" cellpadding="0" cellspacing="0" style="margin:0 auto 16px;background:#f9f7f4;border-radius:12px;">
  <tr><td style="padding:16px 24px;">
    <p style="margin:0 0 8px;font-size:13px;font-weight:700;color:#5b52e8;">What you'll get:</p>
    <p style="margin:0;font-size:13px;color:#57534e;line-height:1.8;">&#10003; Overall ATS compatibility score<br/>&#10003; Keyword analysis for your role<br/>&#10003; Formatting issue detection<br/>&#10003; Quick-fix suggestions</p>
  </td></tr>
</table>`,
      cta: "Check My ATS Score →",
      ctaUrl: `${appUrl}/dashboard`,
    },
    create_resume: {
      title: "Create Your First Resume",
      content: `<p style="margin:0 0 16px;font-size:15px;color:#1c1917;line-height:1.6;">Welcome {{name}}! 👋</p>
<p style="margin:0 0 16px;font-size:15px;color:#44403c;line-height:1.6;">Thanks for joining ReshireAI! You're one step away from creating a resume that <strong style="color:#5b52e8;">actually gets interviews</strong>.</p>
<p style="margin:0 0 16px;font-size:15px;color:#44403c;line-height:1.6;">Our AI-powered builder helps you craft a professional, ATS-optimized resume in minutes — not hours.</p>
<table role="presentation" cellpadding="0" cellspacing="0" style="margin:0 auto 16px;background:#f9f7f4;border-radius:12px;">
  <tr><td style="padding:16px 24px;">
    <p style="margin:0 0 8px;font-size:13px;font-weight:700;color:#5b52e8;">Get started in 3 steps:</p>
    <p style="margin:0;font-size:13px;color:#57534e;line-height:1.8;">1️⃣ Choose from stunning templates<br/>2️⃣ Fill in your details (AI auto-generates bullets!)<br/>3️⃣ Download your polished PDF</p>
  </td></tr>
</table>
<p style="margin:0;font-size:14px;color:#78716c;line-height:1.6;">It takes less than 5 minutes. Seriously.</p>`,
      cta: "Create My Resume →",
      ctaUrl: `${appUrl}/dashboard`,
    },
    upgrade_pro: {
      title: "Upgrade to Pro",
      content: `<p style="margin:0 0 16px;font-size:15px;color:#1c1917;line-height:1.6;">Hey {{name}},</p>
<p style="margin:0 0 16px;font-size:15px;color:#44403c;line-height:1.6;">You've been using ReshireAI — and we think you're ready to <strong style="color:#5b52e8;">take it to the next level</strong>.</p>
<p style="margin:0 0 16px;font-size:15px;color:#44403c;line-height:1.6;">With Pro, you get everything you need to land your dream job:</p>
<table role="presentation" cellpadding="0" cellspacing="0" style="width:100%;margin:0 0 16px;">
  <tr><td style="padding:12px 16px;background:#f9f7f4;border-radius:10px;">
    <p style="margin:0;font-size:14px;color:#1c1917;line-height:1.8;">
      ⚡ <strong>Unlimited AI Credits</strong><br/>
      🎨 <strong>Premium Templates</strong><br/>
      🤖 <strong>AI Job Agent</strong><br/>
      📊 <strong>Advanced ATS Analysis</strong><br/>
      ✉️ <strong>Cold Email Generator</strong><br/>
      💬 <strong>AI Career Coach</strong>
    </p>
  </td></tr>
</table>
<p style="margin:0;font-size:14px;color:#78716c;line-height:1.6;">Join thousands who upgraded and got hired faster.</p>`,
      cta: "Upgrade to Pro →",
      ctaUrl: `${appUrl}/pricing`,
    },
    new_feature: {
      title: "Introducing AI Job Agent",
      content: `<p style="margin:0 0 16px;font-size:15px;color:#1c1917;line-height:1.6;">Hey {{name}},</p>
<p style="margin:0 0 16px;font-size:15px;color:#44403c;line-height:1.6;">We just shipped something <strong style="color:#5b52e8;">game-changing</strong> — and you're among the first to know.</p>
<p style="margin:0 0 20px;font-size:15px;color:#44403c;line-height:1.6;">Meet the <strong>AI Job Agent</strong> 🤖 — your personal job search assistant that:</p>
<table role="presentation" cellpadding="0" cellspacing="0" style="width:100%;margin:0 0 20px;">
  <tr><td style="padding:16px 20px;background:linear-gradient(135deg,rgba(91,82,232,0.06),rgba(124,58,237,0.06));border-radius:12px;border-left:4px solid #5b52e8;">
    <p style="margin:0;font-size:14px;color:#1c1917;line-height:2;">
      🔍 Analyzes your resume to understand your skills<br/>
      🎯 Finds perfectly matching job opportunities<br/>
      📊 Scores each match based on your profile<br/>
      📝 Generates tailored cover letters instantly<br/>
      💡 Gives you a personalized job search strategy
    </p>
  </td></tr>
</table>
<p style="margin:0;font-size:14px;color:#78716c;line-height:1.6;">Stop spending hours searching. Let AI do the heavy lifting.</p>`,
      cta: "Try AI Job Agent →",
      ctaUrl: `${appUrl}/dashboard`,
    },
    special_offer: {
      title: "Special 50% Off Pro",
      content: `<p style="margin:0 0 16px;font-size:15px;color:#1c1917;line-height:1.6;">Hey {{name}},</p>
<p style="margin:0 0 16px;font-size:15px;color:#44403c;line-height:1.6;">We're running an <strong style="color:#e11d48;">exclusive flash sale</strong> — and you're on the list.</p>
<table role="presentation" cellpadding="0" cellspacing="0" style="width:100%;margin:0 0 20px;">
  <tr><td style="padding:24px;background:linear-gradient(135deg,#fef2f2,#fff1f2);border-radius:12px;text-align:center;border:1px solid #fecdd3;">
    <p style="margin:0 0 4px;font-size:40px;font-weight:800;color:#e11d48;font-family:'DM Sans',system-ui,sans-serif;">50% OFF</p>
    <p style="margin:0 0 8px;font-size:15px;color:#44403c;font-weight:600;">ReshireAI Pro — Limited Time Only</p>
    <p style="margin:0;font-size:13px;color:#78716c;">Use code <strong style="color:#e11d48;background:#fef2f2;padding:2px 8px;border-radius:4px;">RESUME50</strong> at checkout</p>
  </td></tr>
</table>
<table role="presentation" cellpadding="0" cellspacing="0" style="width:100%;margin:0 0 16px;background:#f9f7f4;border-radius:10px;">
  <tr><td style="padding:14px 20px;">
    <p style="margin:0;font-size:13px;color:#57534e;line-height:1.8;">
      &#10003; Unlimited AI credits &bull; &#10003; Premium templates<br/>
      &#10003; AI Job Agent &bull; &#10003; Cold email generator<br/>
      &#10003; Priority support &bull; &#10003; All future features
    </p>
  </td></tr>
</table>
<p style="margin:0;font-size:13px;color:#e11d48;font-weight:600;">⏰ Offer expires in 48 hours. Don't miss out!</p>`,
      cta: "Claim 50% Off →",
      ctaUrl: `${appUrl}/pricing`,
    },
    resume_tips: {
      title: "Resume Tips & Tricks",
      content: `<p style="margin:0 0 16px;font-size:15px;color:#1c1917;line-height:1.6;">Hey {{name}},</p>
<p style="margin:0 0 16px;font-size:15px;color:#44403c;line-height:1.6;">We've reviewed thousands of resumes. Here are the <strong style="color:#5b52e8;">top 5 tips</strong> that separate the ones that get interviews from the ones that get ignored:</p>
<table role="presentation" cellpadding="0" cellspacing="0" style="width:100%;margin:0 0 8px;">
  <tr><td style="padding:12px 16px;background:#f9f7f4;border-radius:10px;">
    <p style="margin:0 0 4px;font-size:14px;font-weight:700;color:#5b52e8;">1. Quantify everything</p>
    <p style="margin:0;font-size:13px;color:#57534e;line-height:1.5;">"Increased revenue by 40%" beats "Responsible for sales" every time.</p>
  </td></tr>
</table>
<table role="presentation" cellpadding="0" cellspacing="0" style="width:100%;margin:0 0 8px;">
  <tr><td style="padding:12px 16px;background:#f9f7f4;border-radius:10px;">
    <p style="margin:0 0 4px;font-size:14px;font-weight:700;color:#5b52e8;">2. Lead with action verbs</p>
    <p style="margin:0;font-size:13px;color:#57534e;line-height:1.5;">Start bullets with "Spearheaded", "Launched", "Architected" — not "Worked on".</p>
  </td></tr>
</table>
<table role="presentation" cellpadding="0" cellspacing="0" style="width:100%;margin:0 0 8px;">
  <tr><td style="padding:12px 16px;background:#f9f7f4;border-radius:10px;">
    <p style="margin:0 0 4px;font-size:14px;font-weight:700;color:#5b52e8;">3. Match keywords to the job</p>
    <p style="margin:0;font-size:13px;color:#57534e;line-height:1.5;">Mirror the exact terms from the job description. ATS systems match literally.</p>
  </td></tr>
</table>
<table role="presentation" cellpadding="0" cellspacing="0" style="width:100%;margin:0 0 8px;">
  <tr><td style="padding:12px 16px;background:#f9f7f4;border-radius:10px;">
    <p style="margin:0 0 4px;font-size:14px;font-weight:700;color:#5b52e8;">4. Keep it to one page</p>
    <p style="margin:0;font-size:13px;color:#57534e;line-height:1.5;">Unless you're 10+ years in — one focused page beats two weak ones.</p>
  </td></tr>
</table>
<table role="presentation" cellpadding="0" cellspacing="0" style="width:100%;margin:0 0 16px;">
  <tr><td style="padding:12px 16px;background:#f9f7f4;border-radius:10px;">
    <p style="margin:0 0 4px;font-size:14px;font-weight:700;color:#5b52e8;">5. Use our ATS scanner</p>
    <p style="margin:0;font-size:13px;color:#57534e;line-height:1.5;">Get an instant score and know exactly what to fix before applying.</p>
  </td></tr>
</table>
<p style="margin:0;font-size:14px;color:#78716c;line-height:1.6;">Ready to apply these tips? Our AI can do it for you instantly.</p>`,
      cta: "Optimize My Resume →",
      ctaUrl: `${appUrl}/dashboard`,
    },
  };

  const t = templates[id];
  if (!t) return "";
  return wrap(t.title, t.content, t.cta, t.ctaUrl);
}
