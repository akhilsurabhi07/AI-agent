"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Check, Globe, Copy, ExternalLink, Loader2, Sparkles } from "lucide-react";
import { PUBLISH_CONFIG } from "@/lib/publish-config";
import type { ResumeData, TemplateId } from "@/lib/types";

// ── Types ──────────────────────────────────────────────────────────────────────

interface Props {
  data: ResumeData;
  templateId: TemplateId;
  onClose: () => void;
}

type Status = "pricing" | "paying" | "success" | "error";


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

// ── Main component ─────────────────────────────────────────────────────────────

export default function PublishModal({ data, templateId, onClose }: Props) {
  const [status, setStatus]     = useState<Status>("pricing");
  const [publicUrl, setPublicUrl] = useState("");
  const [copied, setCopied]     = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const { price, features, productName } = PUBLISH_CONFIG;

  async function handlePublish() {
    setStatus("paying");
    setErrorMsg("");

    const loaded = await loadRazorpay();
    if (!loaded) {
      setErrorMsg("Could not load payment SDK. Check your connection.");
      setStatus("error");
      return;
    }

    // Create Razorpay order on server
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

    // Open Razorpay checkout popup (stays on the page)
    const rzpOptions = {
      key:         order.keyId,
      amount:      order.amount,
      currency:    order.currency,
      name:        productName,
      description: PUBLISH_CONFIG.description,
      order_id:    order.orderId,
      prefill: {
        name:  data.name,
        email: data.email ?? "",
      },
      theme:  { color: "#7C5CFF" },
      modal: {
        ondismiss: () => setStatus("pricing"),
      },
      handler: async (response: {
        razorpay_order_id: string;
        razorpay_payment_id: string;
        razorpay_signature: string;
      }) => {
        // Verify payment on server + activate portfolio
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
        className="fixed inset-0 z-[90] bg-black/70 backdrop-blur-sm"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={status !== "paying" ? onClose : undefined}
      />

      {/* Card */}
      <motion.div
        key="card"
        className="fixed inset-0 z-[91] flex items-center justify-center p-4"
        initial={{ opacity: 0, scale: 0.94, y: 16 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.94, y: 16 }}
        transition={{ type: "spring", stiffness: 340, damping: 28 }}
      >
        <div className="relative w-full max-w-md overflow-hidden rounded-3xl border border-white/10 bg-[#0f0f1a] shadow-[0_32px_80px_rgba(0,0,0,0.6)]">
          {/* Top glow bar */}
          <div className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-transparent via-[#7C5CFF] to-transparent" />

          {/* Close */}
          {status !== "paying" && (
            <button
              onClick={onClose}
              className="absolute right-4 top-4 z-10 flex h-8 w-8 items-center justify-center rounded-full bg-white/5 text-white/40 transition hover:bg-white/10 hover:text-white"
            >
              <X size={15} />
            </button>
          )}

          {/* ── PRICING state ─────────────────────────────────────────────── */}
          {status === "pricing" && (
            <div className="p-8">
              {/* Header */}
              <div className="mb-6 flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-[#7C5CFF] to-[#36E0C8]">
                  <Globe size={20} className="text-white" />
                </div>
                <div>
                  <p className="text-[11px] uppercase tracking-widest text-[#7C5CFF]">Ready to share</p>
                  <h2 className="font-display text-lg font-semibold text-white">Publish Your Portfolio</h2>
                </div>
              </div>

              {/* Price */}
              <div className="mb-6 rounded-2xl bg-white/[0.04] p-5">
                <div className="flex items-end gap-1.5">
                  <span className="font-display text-5xl font-bold text-white">{price.display}</span>
                  <span className="mb-1.5 text-sm text-white/40">{price.label}</span>
                </div>
                <p className="mt-1 text-[13px] text-white/50">{PUBLISH_CONFIG.description}</p>

                {/* Features */}
                <ul className="mt-5 space-y-2.5">
                  {features.map((f) => (
                    <li key={f} className="flex items-center gap-2.5 text-[13px] text-white/70">
                      <span className="flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full bg-[#7C5CFF]/20">
                        <Check size={11} className="text-[#36E0C8]" strokeWidth={2.5} />
                      </span>
                      {f}
                    </li>
                  ))}
                </ul>
              </div>

              {/* CTA */}
              <button
                onClick={handlePublish}
                className="group relative w-full overflow-hidden rounded-2xl bg-gradient-to-r from-[#7C5CFF] to-[#5B3ECC] px-6 py-4 font-display text-base font-semibold text-white shadow-lg shadow-[#7C5CFF]/30 transition hover:shadow-[#7C5CFF]/50"
              >
                <span className="relative flex items-center justify-center gap-2">
                  <Sparkles size={16} />
                  Publish Now &rarr;
                </span>
                <div className="absolute inset-0 bg-white/0 transition group-hover:bg-white/5" />
              </button>

              <p className="mt-3 text-center text-[11px] text-white/25">
                Secure payment · Powered by Razorpay
              </p>
            </div>
          )}

          {/* ── PAYING state ──────────────────────────────────────────────── */}
          {status === "paying" && (
            <div className="flex flex-col items-center justify-center p-12 text-center">
              <Loader2 size={36} className="animate-spin text-[#7C5CFF]" />
              <p className="mt-4 font-display text-lg font-semibold text-white">Opening payment…</p>
              <p className="mt-1 text-[13px] text-white/40">Complete the payment in the Razorpay window</p>
            </div>
          )}

          {/* ── SUCCESS state ─────────────────────────────────────────────── */}
          {status === "success" && (
            <div className="p-8 text-center">
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", stiffness: 300, damping: 20 }}
                className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-[#36E0C8] to-[#7C5CFF]"
              >
                <Check size={30} className="text-white" strokeWidth={2.5} />
              </motion.div>

              <h2 className="font-display text-2xl font-bold text-white">Portfolio is live!</h2>
              <p className="mt-1.5 text-[13px] text-white/50">
                Your portfolio is now publicly accessible. Share the link below.
              </p>

              {/* URL box */}
              <div className="mt-6 flex items-center gap-2 rounded-2xl bg-white/[0.05] p-3 text-left">
                <Globe size={14} className="flex-shrink-0 text-[#7C5CFF]" />
                <span className="flex-1 truncate font-mono text-[12px] text-white/70">{publicUrl}</span>
                <button
                  onClick={copyUrl}
                  className="flex-shrink-0 rounded-xl bg-white/10 px-3 py-1.5 text-[11px] font-medium text-white/70 transition hover:bg-white/20 hover:text-white"
                >
                  {copied ? "Copied!" : <Copy size={12} />}
                </button>
              </div>

              <div className="mt-4 flex gap-3">
                <a
                  href={publicUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex flex-1 items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#7C5CFF] to-[#5B3ECC] py-3 font-display text-sm font-semibold text-white shadow-lg shadow-[#7C5CFF]/30 transition hover:shadow-[#7C5CFF]/50"
                >
                  <ExternalLink size={14} />
                  Open portfolio
                </a>
                <button
                  onClick={onClose}
                  className="rounded-2xl bg-white/5 px-5 py-3 text-sm text-white/50 transition hover:bg-white/10 hover:text-white"
                >
                  Done
                </button>
              </div>
            </div>
          )}

          {/* ── ERROR state ───────────────────────────────────────────────── */}
          {status === "error" && (
            <div className="p-8 text-center">
              <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-red-500/10">
                <X size={28} className="text-red-400" />
              </div>
              <h2 className="font-display text-xl font-bold text-white">Something went wrong</h2>
              <p className="mt-2 text-[13px] text-white/50">{errorMsg || "Please try again."}</p>
              <div className="mt-6 flex gap-3">
                <button
                  onClick={() => setStatus("pricing")}
                  className="flex-1 rounded-2xl bg-[#7C5CFF]/20 py-3 text-sm font-semibold text-[#7C5CFF] transition hover:bg-[#7C5CFF]/30"
                >
                  Try again
                </button>
                <button
                  onClick={onClose}
                  className="rounded-2xl bg-white/5 px-5 py-3 text-sm text-white/50 transition hover:bg-white/10 hover:text-white"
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
