"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Check, Globe, Copy, ExternalLink, Loader2, Sparkles, Zap } from "lucide-react";
import { PUBLISH_CONFIG } from "@/lib/publish-config";
import type { ResumeData, TemplateId } from "@/lib/types";

// ── Types ──────────────────────────────────────────────────────────────────────

interface Props {
  data: ResumeData;
  templateId: TemplateId;
  onClose: () => void;
}

type Status = "pricing" | "paying" | "publishing-free" | "success" | "error";

// ── Razorpay script loader ─────────────────────────────────────────────────────

function loadRazorpay(): Promise<boolean> {
  return new Promise((resolve) => {
    if (typeof window === "undefined") return resolve(false);
    if (window.Razorpay) return resolve(true);
    const s = document.createElement("script");
    s.src = "https://checkout.razorpay.com/v1/checkout.js";
    s.onload  = () => resolve(true);
    s.onerror = () => resolve(false);
    document.head.appendChild(s);
  });
}

// ── Slug preview helper ────────────────────────────────────────────────────────

function nameToSlugPreview(name: string): string {
  return "reshire-" + name
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .slice(0, 30);
}

// ── Feature list item ──────────────────────────────────────────────────────────

function Feature({ text, color = "#36E0C8" }: { text: string; color?: string }) {
  return (
    <li style={{ display: "flex", alignItems: "center", gap: 10, fontSize: 13, color: "rgba(248,250,252,0.7)" }}>
      <span style={{
        display: "flex", alignItems: "center", justifyContent: "center",
        width: 20, height: 20, borderRadius: "50%",
        background: "rgba(124,92,255,0.15)", flexShrink: 0,
      }}>
        <Check size={11} color={color} strokeWidth={2.5} />
      </span>
      {text}
    </li>
  );
}

// ── Main component ─────────────────────────────────────────────────────────────

export default function PublishModal({ data, templateId, onClose }: Props) {
  const [status, setStatus]       = useState<Status>("pricing");
  const [publicUrl, setPublicUrl] = useState("");
  const [copied, setCopied]       = useState(false);
  const [errorMsg, setErrorMsg]   = useState("");

  const { price, productName } = PUBLISH_CONFIG;
  const slugPreview = nameToSlugPreview(data.name || "your-name");
  const appUrl = PUBLISH_CONFIG.appUrl;

  // ── Free publish ─────────────────────────────────────────────────────────────

  async function handleFreePublish() {
    setStatus("publishing-free");
    setErrorMsg("");
    try {
      const res = await fetch("/api/publish/free", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ data, templateId }),
      });
      if (!res.ok) throw new Error(await res.text());
      const { publicUrl: url } = await res.json();
      setPublicUrl(url);
      setStatus("success");
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Could not publish. Try again.");
      setStatus("error");
    }
  }

  // ── Paid publish ─────────────────────────────────────────────────────────────

  async function handlePaidPublish() {
    setStatus("paying");
    setErrorMsg("");

    const loaded = await loadRazorpay();
    if (!loaded) {
      setErrorMsg("Could not load payment SDK. Check your connection.");
      setStatus("error");
      return;
    }

    let order: { orderId: string; amount: number; currency: string; keyId: string };
    try {
      const res = await fetch("/api/publish/order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ data, templateId }),
      });
      if (!res.ok) throw new Error(await res.text());
      order = await res.json();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Could not create order.");
      setStatus("error");
      return;
    }

    const rzpOptions = {
      key:         order.keyId,
      amount:      order.amount,
      currency:    order.currency,
      name:        productName,
      description: PUBLISH_CONFIG.description,
      order_id:    order.orderId,
      prefill:     { name: data.name, email: data.email ?? "" },
      theme:       { color: "#7C5CFF" },
      modal:       { ondismiss: () => setStatus("pricing") },
      handler: async (response: {
        razorpay_order_id:   string;
        razorpay_payment_id: string;
        razorpay_signature:  string;
      }) => {
        try {
          const vRes = await fetch("/api/publish/verify", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              razorpay_order_id:   response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature:  response.razorpay_signature,
            }),
          });
          if (!vRes.ok) throw new Error(await vRes.text());
          const { publicUrl: url } = await vRes.json();
          setPublicUrl(url);
          setStatus("success");
        } catch (err) {
          setErrorMsg(err instanceof Error ? err.message : "Payment verified but activation failed.");
          setStatus("error");
        }
      },
    };

    const rzp = new window.Razorpay(rzpOptions as Record<string, unknown>);
    rzp.open();
  }

  async function copyUrl() {
    await navigator.clipboard.writeText(publicUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <AnimatePresence>
      {/* Backdrop */}
      <motion.div
        key="backdrop"
        style={{
          position: "fixed", inset: 0, zIndex: 90,
          background: "rgba(0,0,0,0.75)",
          backdropFilter: "blur(6px)",
          WebkitBackdropFilter: "blur(6px)",
        }}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={status !== "paying" && status !== "publishing-free" ? onClose : undefined}
      />

      {/* Card container — centered */}
      <motion.div
        key="card"
        style={{
          position: "fixed", inset: 0, zIndex: 91,
          display: "flex", alignItems: "center", justifyContent: "center",
          padding: "16px",
        }}
        initial={{ opacity: 0, scale: 0.94, y: 16 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.94, y: 16 }}
        transition={{ type: "spring", stiffness: 340, damping: 28 }}
      >
        <div style={{
          position: "relative",
          width: "100%",
          maxWidth: 480,
          overflow: "hidden",
          borderRadius: 24,
          border: "1px solid rgba(255,255,255,0.1)",
          background: "#0f0f1a",
          boxShadow: "0 32px 80px rgba(0,0,0,0.65)",
        }}>
          {/* Top glow line */}
          <div style={{
            position: "absolute", top: 0, left: 0, right: 0, height: 2,
            background: "linear-gradient(to right, transparent, #7C5CFF, #36E0C8, transparent)",
          }} />

          {/* Close button */}
          {status !== "paying" && status !== "publishing-free" && (
            <button
              onClick={onClose}
              style={{
                position: "absolute", top: 16, right: 16, zIndex: 10,
                display: "flex", alignItems: "center", justifyContent: "center",
                width: 32, height: 32, borderRadius: "50%",
                background: "rgba(255,255,255,0.06)",
                border: "1px solid rgba(255,255,255,0.08)",
                color: "rgba(255,255,255,0.4)",
                cursor: "pointer", transition: "background 0.2s, color 0.2s",
              }}
              onMouseEnter={e => {
                (e.currentTarget as HTMLButtonElement).style.background = "rgba(255,255,255,0.12)";
                (e.currentTarget as HTMLButtonElement).style.color = "#fff";
              }}
              onMouseLeave={e => {
                (e.currentTarget as HTMLButtonElement).style.background = "rgba(255,255,255,0.06)";
                (e.currentTarget as HTMLButtonElement).style.color = "rgba(255,255,255,0.4)";
              }}
            >
              <X size={15} />
            </button>
          )}

          {/* ── PRICING ──────────────────────────────────────────────────── */}
          {status === "pricing" && (
            <div style={{ padding: "28px 28px 24px" }}>

              {/* Header */}
              <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 24 }}>
                <div style={{
                  display: "flex", alignItems: "center", justifyContent: "center",
                  width: 44, height: 44, borderRadius: 14, flexShrink: 0,
                  background: "linear-gradient(135deg, #7C5CFF, #36E0C8)",
                }}>
                  <Globe size={20} color="white" />
                </div>
                <div>
                  <p style={{ fontSize: 10, letterSpacing: "0.15em", textTransform: "uppercase", color: "#7C5CFF", marginBottom: 2 }}>
                    Ready to share
                  </p>
                  <h2 style={{ fontFamily: "var(--font-display), 'Syne', sans-serif", fontSize: 18, fontWeight: 700, color: "#f8fafc" }}>
                    Publish Your Portfolio
                  </h2>
                </div>
              </div>

              {/* ── FREE TIER ── */}
              <div style={{
                borderRadius: 16, border: "1px solid rgba(54,224,200,0.25)",
                background: "rgba(54,224,200,0.05)", padding: "18px 20px",
                marginBottom: 12,
              }}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 10 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <Zap size={14} color="#36E0C8" />
                    <span style={{ fontSize: 13, fontWeight: 600, color: "#36E0C8" }}>Free Link</span>
                  </div>
                  <span style={{
                    fontSize: 11, fontWeight: 700, color: "#36E0C8",
                    background: "rgba(54,224,200,0.12)", borderRadius: 99,
                    padding: "2px 10px", border: "1px solid rgba(54,224,200,0.2)",
                  }}>FREE</span>
                </div>

                {/* URL preview */}
                <div style={{
                  background: "rgba(0,0,0,0.3)", borderRadius: 10,
                  padding: "8px 12px", marginBottom: 12,
                  fontFamily: "monospace", fontSize: 11,
                  color: "rgba(248,250,252,0.5)", wordBreak: "break-all",
                }}>
                  <span style={{ color: "#36E0C8" }}>{appUrl}/p/</span>
                  <span>{slugPreview}</span>
                </div>

                <ul style={{ listStyle: "none", padding: 0, margin: "0 0 14px 0", display: "flex", flexDirection: "column", gap: 6 }}>
                  <Feature text="Instant free link — no payment" color="#36E0C8" />
                  <Feature text="All 4 portfolio templates" color="#36E0C8" />
                  <Feature text="reshire.in/p/reshire-your-name URL" color="#36E0C8" />
                </ul>

                <button
                  onClick={handleFreePublish}
                  style={{
                    width: "100%", padding: "11px 20px",
                    background: "rgba(54,224,200,0.12)",
                    border: "1px solid rgba(54,224,200,0.35)",
                    borderRadius: 12, cursor: "pointer",
                    fontFamily: "var(--font-body), 'DM Sans', sans-serif",
                    fontSize: 13, fontWeight: 600, color: "#36E0C8",
                    display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
                    transition: "background 0.2s",
                  }}
                  onMouseEnter={e => (e.currentTarget.style.background = "rgba(54,224,200,0.2)")}
                  onMouseLeave={e => (e.currentTarget.style.background = "rgba(54,224,200,0.12)")}
                >
                  <Zap size={13} /> Publish Free →
                </button>
              </div>

              {/* Divider */}
              <div style={{ display: "flex", alignItems: "center", gap: 10, margin: "16px 0" }}>
                <div style={{ flex: 1, height: 1, background: "rgba(255,255,255,0.07)" }} />
                <span style={{ fontSize: 11, color: "rgba(255,255,255,0.25)", whiteSpace: "nowrap" }}>or upgrade for a premium link</span>
                <div style={{ flex: 1, height: 1, background: "rgba(255,255,255,0.07)" }} />
              </div>

              {/* ── PAID TIER ── */}
              <div style={{
                borderRadius: 16, border: "1px solid rgba(124,92,255,0.25)",
                background: "rgba(124,92,255,0.05)", padding: "18px 20px",
              }}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 8 }}>
                  <div style={{ display: "flex", alignItems: "baseline", gap: 6 }}>
                    <span style={{ fontFamily: "var(--font-display), 'Syne', sans-serif", fontSize: 30, fontWeight: 800, color: "#f8fafc" }}>
                      {price.display}
                    </span>
                    <span style={{ fontSize: 12, color: "rgba(255,255,255,0.35)" }}>{price.label}</span>
                  </div>
                  <span style={{
                    fontSize: 11, fontWeight: 700, color: "#7C5CFF",
                    background: "rgba(124,92,255,0.15)", borderRadius: 99,
                    padding: "2px 10px", border: "1px solid rgba(124,92,255,0.2)",
                  }}>PREMIUM</span>
                </div>
                <p style={{ fontSize: 12, color: "rgba(255,255,255,0.4)", marginBottom: 12 }}>
                  {PUBLISH_CONFIG.description}
                </p>
                <ul style={{ listStyle: "none", padding: 0, margin: "0 0 14px 0", display: "flex", flexDirection: "column", gap: 6 }}>
                  <Feature text="Permanent custom short URL" />
                  <Feature text="All 4 premium templates" />
                  <Feature text="No expiry · no subscription" />
                  <Feature text="Instant activation" />
                </ul>

                <button
                  onClick={handlePaidPublish}
                  className="btn-accent"
                  style={{ width: "100%", padding: "11px 20px", borderRadius: 12, fontSize: 13 }}
                >
                  <Sparkles size={14} /> Pay {price.display} &amp; Publish →
                </button>
              </div>

              <p style={{ marginTop: 14, textAlign: "center", fontSize: 11, color: "rgba(255,255,255,0.2)" }}>
                Secure payment · Powered by Razorpay
              </p>
            </div>
          )}

          {/* ── PAYING ───────────────────────────────────────────────────── */}
          {status === "paying" && (
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "56px 28px", textAlign: "center" }}>
              <Loader2 size={36} color="#7C5CFF" style={{ animation: "spin 1s linear infinite" }} />
              <p style={{ marginTop: 16, fontFamily: "var(--font-display)", fontSize: 18, fontWeight: 600, color: "#f8fafc" }}>Opening payment…</p>
              <p style={{ marginTop: 6, fontSize: 13, color: "rgba(255,255,255,0.4)" }}>Complete the payment in the Razorpay window</p>
            </div>
          )}

          {/* ── PUBLISHING FREE ───────────────────────────────────────────── */}
          {status === "publishing-free" && (
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "56px 28px", textAlign: "center" }}>
              <div style={{ position: "relative", width: 48, height: 48, marginBottom: 20 }}>
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ repeat: Infinity, duration: 1.2, ease: "linear" }}
                  style={{
                    position: "absolute", inset: 0, borderRadius: "50%",
                    border: "2px solid rgba(54,224,200,0.2)",
                    borderTopColor: "#36E0C8",
                  }}
                />
              </div>
              <p style={{ fontFamily: "var(--font-display)", fontSize: 18, fontWeight: 600, color: "#f8fafc" }}>Publishing your portfolio…</p>
              <p style={{ marginTop: 6, fontSize: 13, color: "rgba(255,255,255,0.4)" }}>Setting up your free link</p>
            </div>
          )}

          {/* ── SUCCESS ──────────────────────────────────────────────────── */}
          {status === "success" && (
            <div style={{ padding: "32px 28px", textAlign: "center" }}>
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", stiffness: 300, damping: 20 }}
                style={{
                  margin: "0 auto 16px",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  width: 64, height: 64, borderRadius: "50%",
                  background: "linear-gradient(135deg, #36E0C8, #7C5CFF)",
                }}
              >
                <Check size={30} color="white" strokeWidth={2.5} />
              </motion.div>

              <h2 style={{ fontFamily: "var(--font-display)", fontSize: 22, fontWeight: 700, color: "#f8fafc", marginBottom: 6 }}>
                Portfolio is live! 🎉
              </h2>
              <p style={{ fontSize: 13, color: "rgba(255,255,255,0.5)", marginBottom: 20 }}>
                Your portfolio is publicly accessible. Share the link below.
              </p>

              {/* URL box */}
              <div style={{
                display: "flex", alignItems: "center", gap: 8,
                borderRadius: 14, background: "rgba(255,255,255,0.05)",
                padding: "12px 14px", marginBottom: 16,
                border: "1px solid rgba(255,255,255,0.08)",
              }}>
                <Globe size={14} color="#7C5CFF" style={{ flexShrink: 0 }} />
                <span style={{
                  flex: 1, fontFamily: "monospace", fontSize: 12,
                  color: "rgba(255,255,255,0.7)", textAlign: "left",
                  overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap",
                }}>
                  {publicUrl}
                </span>
                <button
                  onClick={copyUrl}
                  style={{
                    flexShrink: 0, padding: "5px 12px", borderRadius: 8,
                    background: "rgba(255,255,255,0.1)", border: "none",
                    fontSize: 11, fontWeight: 500, color: "rgba(255,255,255,0.7)",
                    cursor: "pointer", transition: "background 0.2s",
                  }}
                  onMouseEnter={e => (e.currentTarget.style.background = "rgba(255,255,255,0.18)")}
                  onMouseLeave={e => (e.currentTarget.style.background = "rgba(255,255,255,0.1)")}
                >
                  {copied ? "Copied!" : <Copy size={12} />}
                </button>
              </div>

              <div style={{ display: "flex", gap: 10 }}>
                <a
                  href={publicUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-accent"
                  style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", gap: 6, padding: "11px 16px", borderRadius: 12, fontSize: 13, textDecoration: "none" }}
                >
                  <ExternalLink size={14} /> Open portfolio
                </a>
                <button
                  onClick={onClose}
                  className="btn-secondary"
                  style={{ padding: "11px 20px", borderRadius: 12, fontSize: 13 }}
                >
                  Done
                </button>
              </div>
            </div>
          )}

          {/* ── ERROR ────────────────────────────────────────────────────── */}
          {status === "error" && (
            <div style={{ padding: "32px 28px", textAlign: "center" }}>
              <div style={{
                margin: "0 auto 16px",
                display: "flex", alignItems: "center", justifyContent: "center",
                width: 64, height: 64, borderRadius: "50%",
                background: "rgba(220,38,38,0.1)",
              }}>
                <X size={28} color="#f87171" />
              </div>
              <h2 style={{ fontFamily: "var(--font-display)", fontSize: 20, fontWeight: 700, color: "#f8fafc", marginBottom: 8 }}>
                Something went wrong
              </h2>
              <p style={{ fontSize: 13, color: "rgba(255,255,255,0.5)", marginBottom: 24 }}>
                {errorMsg || "Please try again."}
              </p>
              <div style={{ display: "flex", gap: 10 }}>
                <button
                  onClick={() => setStatus("pricing")}
                  className="btn-accent"
                  style={{ flex: 1, padding: "11px 16px", borderRadius: 12, fontSize: 13 }}
                >
                  Try again
                </button>
                <button
                  onClick={onClose}
                  className="btn-secondary"
                  style={{ padding: "11px 20px", borderRadius: 12, fontSize: 13 }}
                >
                  Cancel
                </button>
              </div>
            </div>
          )}
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
