"use client";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import Link from "next/link";

interface DiagResult {
  razorpayKeyId: string;
  razorpayKeySecret: string;
  publicKeyId: string;
  webhookSecret: string;
  appUrl: string;
  webhookUrl: string;
  isLiveMode: boolean;
  keysMatch: boolean;
  razorpayReachable: boolean;
  razorpayError: string | null;
  checks: Record<string, boolean>;
}

export default function AdminPaymentsPage() {
  const [diag, setDiag]       = useState<DiagResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState("");

  useEffect(() => {
    supabase.auth.getSession().then(async ({ data: { session } }) => {
      if (!session) return;
      try {
        const res  = await fetch("/api/admin/diagnostics", {
          headers: { Authorization: `Bearer ${session.access_token}` },
        });
        const data = await res.json();
        if (!res.ok) setError(data.error ?? "Failed");
        else setDiag(data);
      } catch (e: any) {
        setError(e.message);
      } finally {
        setLoading(false);
      }
    });
  }, []);

  const allOk = diag ? Object.values(diag.checks).every(Boolean) : false;

  return (
    <div style={{ background: "#f0ede8", minHeight: "100vh", fontFamily: "DM Sans, sans-serif" }}>
      <style>{`
        *, *::before, *::after { box-sizing: border-box; }
        @keyframes spin { to { transform: rotate(360deg); } }
        @keyframes fadeUp { from{opacity:0;transform:translateY(12px)} to{opacity:1;transform:translateY(0)} }
        .fu { animation: fadeUp 0.35s ease forwards; opacity: 0; }
        .check-row { display: flex; align-items: center; gap: 10px; padding: 13px 18px; border-bottom: 1px solid #f0ede8; }
        .check-row:last-child { border-bottom: none; }
        .copy-btn { background: #1c1917; color: #fff; border: none; padding: 5px 12px; border-radius: 7px; font-size: 11px; font-weight: 600; cursor: pointer; font-family: DM Sans,sans-serif; transition: all 0.15s; }
        .copy-btn:hover { background: #292524; }
        .step-card { background: #fff; border: 1px solid #e5e1da; border-radius: 14px; padding: 20px 22px; }
        .step-num { width: 28px; height: 28px; border-radius: 50%; background: #1c1917; color: #fff; font-size: 13px; font-weight: 700; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
        .evt-chip { display: inline-block; padding: 3px 9px; border-radius: 6px; font-size: 11px; font-weight: 600; background: #f0ede8; color: #57534e; font-family: monospace; margin: 3px 2px; }
      `}</style>

      {/* Header */}
      <div style={{ padding: "32px 36px 0" }}>
        <h1 style={{ fontFamily: "Syne, sans-serif", fontSize: 28, fontWeight: 800, color: "#1c1917", margin: 0 }}>
          💳 Razorpay Payments
        </h1>
        <p style={{ fontSize: 13, color: "#78716c", margin: "4px 0 0" }}>
          Live diagnostics, configuration guide &amp; setup instructions
        </p>
      </div>

      <div style={{ padding: "24px 36px", display: "flex", flexDirection: "column", gap: 24 }}>

        {/* Status banner */}
        {loading ? (
          <div style={{ background: "#fff", border: "1px solid #e5e1da", borderRadius: 16, padding: 32, display: "flex", alignItems: "center", gap: 14 }}>
            <div style={{ width: 28, height: 28, border: "3px solid rgba(91,82,232,0.2)", borderTopColor: "#5b52e8", borderRadius: "50%", animation: "spin 0.8s linear infinite" }} />
            <p style={{ fontSize: 13, color: "#78716c", margin: 0 }}>Running diagnostics…</p>
          </div>
        ) : error ? (
          <div style={{ background: "#fee2e2", border: "1px solid #fecaca", borderRadius: 14, padding: "18px 22px", color: "#dc2626", fontSize: 14 }}>
            ❌ {error}
          </div>
        ) : diag && (
          <>
            {/* Overall status */}
            <div className="fu" style={{
              background: allOk ? "#dcfce7" : "#fef3c7",
              border: `1px solid ${allOk ? "#86efac" : "#fde68a"}`,
              borderRadius: 16, padding: "20px 24px",
              display: "flex", alignItems: "center", gap: 14,
            }}>
              <span style={{ fontSize: 28 }}>{allOk ? "✅" : "⚠️"}</span>
              <div>
                <p style={{ fontSize: 15, fontWeight: 700, color: allOk ? "#166534" : "#92400e", margin: 0 }}>
                  {allOk ? "Razorpay is fully configured & working!" : "Some configuration issues found — see checklist below"}
                </p>
                <p style={{ fontSize: 12, color: allOk ? "#15803d" : "#b45309", margin: "3px 0 0" }}>
                  {allOk
                    ? `Live mode active · Webhook: ${diag.webhookUrl}`
                    : "Fix the ❌ items below then redeploy"}
                </p>
              </div>
            </div>

            {/* Diagnostics checklist */}
            <div className="fu" style={{ background: "#fff", border: "1px solid #e5e1da", borderRadius: 16, overflow: "hidden" }}>
              <div style={{ padding: "16px 22px", borderBottom: "1px solid #f0ede8", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <p style={{ fontSize: 11, fontWeight: 700, color: "#a8a29e", textTransform: "uppercase", letterSpacing: "0.1em", margin: 0 }}>🔍 Config Diagnostics</p>
                <span style={{ fontSize: 12, fontWeight: 600, padding: "3px 10px", borderRadius: 99, background: diag.isLiveMode ? "#dcfce7" : "#fee2e2", color: diag.isLiveMode ? "#166534" : "#dc2626" }}>
                  {diag.isLiveMode ? "🟢 LIVE MODE" : "🔴 TEST MODE — not real payments"}
                </span>
              </div>
              {Object.entries(diag.checks).map(([label, ok]) => (
                <div key={label} className="check-row">
                  <span style={{ fontSize: 18 }}>{ok ? "✅" : "❌"}</span>
                  <span style={{ flex: 1, fontSize: 13, fontWeight: ok ? 400 : 600, color: ok ? "#57534e" : "#dc2626" }}>{label}</span>
                  {!ok && <span style={{ fontSize: 11, color: "#dc2626", fontWeight: 600 }}>Needs fix</span>}
                </div>
              ))}
              {diag.razorpayError && (
                <div style={{ padding: "12px 18px", background: "#fee2e2", fontSize: 12, color: "#dc2626" }}>
                  🔴 Razorpay API Error: {diag.razorpayError}
                </div>
              )}
            </div>

            {/* Config values */}
            <div className="fu" style={{ background: "#fff", border: "1px solid #e5e1da", borderRadius: 16, overflow: "hidden" }}>
              <div style={{ padding: "16px 22px", borderBottom: "1px solid #f0ede8" }}>
                <p style={{ fontSize: 11, fontWeight: 700, color: "#a8a29e", textTransform: "uppercase", letterSpacing: "0.1em", margin: 0 }}>🔐 Environment Variables (Vercel)</p>
              </div>
              {[
                { label: "RAZORPAY_KEY_ID",            value: diag.razorpayKeyId },
                { label: "RAZORPAY_KEY_SECRET",         value: diag.razorpayKeySecret },
                { label: "NEXT_PUBLIC_RAZORPAY_KEY_ID", value: diag.publicKeyId },
                { label: "RAZORPAY_WEBHOOK_SECRET",     value: diag.webhookSecret },
                { label: "NEXT_PUBLIC_APP_URL",         value: diag.appUrl },
              ].map(({ label, value }) => (
                <div key={label} className="check-row">
                  <code style={{ fontSize: 12, color: "#1c1917", fontFamily: "monospace", flex: 1 }}>{label}</code>
                  <span style={{ fontSize: 12, color: "#57534e" }}>{value}</span>
                </div>
              ))}
            </div>

            {/* Webhook URL to copy */}
            <div className="fu" style={{ background: "#fff", border: "1px solid #e5e1da", borderRadius: 16, padding: "20px 22px" }}>
              <p style={{ fontSize: 11, fontWeight: 700, color: "#a8a29e", textTransform: "uppercase", letterSpacing: "0.1em", margin: "0 0 12px" }}>🔗 Webhook URL (paste in Razorpay Dashboard)</p>
              <div style={{ display: "flex", alignItems: "center", gap: 10, background: "#f0ede8", borderRadius: 10, padding: "12px 16px" }}>
                <code style={{ flex: 1, fontSize: 13, color: "#1c1917", wordBreak: "break-all" }}>{diag.webhookUrl}</code>
                <button className="copy-btn" onClick={() => navigator.clipboard.writeText(diag.webhookUrl)}>Copy</button>
              </div>
              <p style={{ fontSize: 12, color: "#78716c", margin: "8px 0 0" }}>
                Required events: <span className="evt-chip">payment.captured</span><span className="evt-chip">payment.failed</span><span className="evt-chip">subscription.charged</span><span className="evt-chip">subscription.cancelled</span><span className="evt-chip">subscription.halted</span>
              </p>
            </div>
          </>
        )}

        {/* Step-by-step Razorpay setup guide */}
        <div style={{ background: "#fff", border: "1px solid #e5e1da", borderRadius: 16, padding: "22px 24px" }}>
          <p style={{ fontSize: 11, fontWeight: 700, color: "#a8a29e", textTransform: "uppercase", letterSpacing: "0.1em", margin: "0 0 20px" }}>📋 Razorpay Dashboard Setup Guide</p>

          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            {[
              {
                step: 1,
                title: "Enable Live Mode in Razorpay",
                desc: "Go to Razorpay Dashboard → top-right corner → toggle from Test to Live mode.",
                action: "Open Razorpay Dashboard",
                url: "https://dashboard.razorpay.com/",
              },
              {
                step: 2,
                title: "Get your Live API Keys",
                desc: "Settings → API Keys → Generate Live Key. Copy Key ID and Secret to your Vercel environment variables.",
                action: "Go to API Keys",
                url: "https://dashboard.razorpay.com/app/keys",
              },
              {
                step: 3,
                title: "Configure Webhook",
                desc: `Settings → Webhooks → Add New Webhook. Paste the webhook URL above. Enable all 5 events. Set secret to: ReshireAI_webhook_secret_2025`,
                action: "Go to Webhooks",
                url: "https://dashboard.razorpay.com/app/webhooks",
              },
              {
                step: 4,
                title: "Activate your Razorpay Account",
                desc: "Settings → Business Details → Complete KYC. Your account must be fully activated to accept live payments from customers.",
                action: "Complete KYC",
                url: "https://dashboard.razorpay.com/app/website-app-settings/business-details",
              },
            ].map(({ step, title, desc, action, url }) => (
              <div key={step} className="step-card">
                <div style={{ display: "flex", alignItems: "flex-start", gap: 14 }}>
                  <div className="step-num">{step}</div>
                  <div style={{ flex: 1 }}>
                    <p style={{ fontSize: 14, fontWeight: 700, color: "#1c1917", margin: "0 0 4px" }}>{title}</p>
                    <p style={{ fontSize: 12, color: "#78716c", margin: "0 0 10px", lineHeight: 1.6 }}>{desc}</p>
                    <a href={url} target="_blank" rel="noopener noreferrer"
                      style={{ display: "inline-flex", alignItems: "center", gap: 5, fontSize: 12, fontWeight: 600, color: "#5b52e8", textDecoration: "none", padding: "6px 14px", border: "1px solid #c4bffd", borderRadius: 8 }}>
                      {action} ↗
                    </a>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Payment test flow */}
        <div style={{ background: "#1c1917", border: "1px solid #292524", borderRadius: 16, padding: "22px 24px" }}>
          <p style={{ fontSize: 11, fontWeight: 700, color: "#78716c", textTransform: "uppercase", letterSpacing: "0.1em", margin: "0 0 14px" }}>🧪 Test Your Payment Flow</p>
          <p style={{ fontSize: 13, color: "#a8a29e", margin: "0 0 14px", lineHeight: 1.7 }}>
            Go to <Link href="/dashboard/settings" style={{ color: "#a78bfa" }}>/dashboard/settings</Link> → click "Upgrade to Pro" or "Upgrade to Gold" → the Razorpay checkout will open. After successful payment:
          </p>
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {[
              "User plan in DB updates to pro/premium",
              "Credits reset to 100 (Pro) or 500 (Gold)",
              "Payment recorded in payments table",
              "Success screen shows Gold 👑 or Blue ⚡ animation",
              "Email confirmation sent to user",
            ].map((s, i) => (
              <div key={i} style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <span style={{ color: "#22c55e", fontSize: 14 }}>✓</span>
                <span style={{ fontSize: 13, color: "#d6d3d1" }}>{s}</span>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
}
