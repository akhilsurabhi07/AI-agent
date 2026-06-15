// ─── Portfolio Store ───────────────────────────────────────────────────────────
// In-memory implementation for development.
// For production, replace the four functions below with your database calls
// (Vercel KV, Supabase, MongoDB, etc.) — the interface stays the same.

import type { ResumeData, TemplateId } from "./types";

export interface PendingPortfolio {
  orderId: string;
  data: ResumeData;
  templateId: TemplateId;
  createdAt: number;
}

export interface PublishedPortfolio {
  slug: string;
  data: ResumeData;
  templateId: TemplateId;
  createdAt: number;
  paymentId: string;
}

// ── Storage (swap these out for a real database in production) ─────────────────
const pendingStore = new Map<string, PendingPortfolio>();  // keyed by Razorpay orderId
const publishedStore = new Map<string, PublishedPortfolio>(); // keyed by slug

export async function savePending(record: PendingPortfolio): Promise<void> {
  pendingStore.set(record.orderId, record);
}

export async function getPending(orderId: string): Promise<PendingPortfolio | null> {
  return pendingStore.get(orderId) ?? null;
}

export async function activatePortfolio(
  orderId: string,
  paymentId: string,
  slug: string
): Promise<PublishedPortfolio | null> {
  const pending = pendingStore.get(orderId);
  if (!pending) return null;
  const published: PublishedPortfolio = {
    slug,
    data: pending.data,
    templateId: pending.templateId,
    createdAt: Date.now(),
    paymentId,
  };
  publishedStore.set(slug, published);
  pendingStore.delete(orderId);
  return published;
}

export async function getPortfolio(slug: string): Promise<PublishedPortfolio | null> {
  return publishedStore.get(slug) ?? null;
}

// ── Slug generation ────────────────────────────────────────────────────────────
export function generateSlug(): string {
  // 8-char hex slug from randomUUID — ~4B possibilities, no dependency needed
  return crypto.randomUUID().replace(/-/g, "").slice(0, 8);
}
