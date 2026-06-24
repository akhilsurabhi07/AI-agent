// ─── Portfolio Store ───────────────────────────────────────────────────────────
// Uses Supabase (service role) for persistent storage so published portfolios
// survive across serverless cold starts and deployments.
//
// Table: published_portfolios
//   slug        TEXT PRIMARY KEY
//   data        JSONB
//   template_id TEXT
//   created_at  TIMESTAMPTZ DEFAULT now()
//   payment_id  TEXT
//
// Table: pending_portfolios
//   order_id   TEXT PRIMARY KEY
//   data       JSONB
//   template_id TEXT
//   created_at  TIMESTAMPTZ DEFAULT now()

import type { ResumeData, TemplateId } from "./types";
import { createAdminClient } from "./supabase";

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

// ── Helpers ────────────────────────────────────────────────────────────────────

function db() {
  return createAdminClient();
}

// ── Pending (pre-payment) ──────────────────────────────────────────────────────

export async function savePending(record: PendingPortfolio): Promise<void> {
  await db()
    .from("pending_portfolios")
    .upsert({
      order_id:    record.orderId,
      data:        record.data,
      template_id: record.templateId,
      created_at:  new Date(record.createdAt).toISOString(),
    }, { onConflict: "order_id" });
}

export async function getPending(orderId: string): Promise<PendingPortfolio | null> {
  const { data } = await db()
    .from("pending_portfolios")
    .select("*")
    .eq("order_id", orderId)
    .single();

  if (!data) return null;
  return {
    orderId:    data.order_id,
    data:       data.data as ResumeData,
    templateId: data.template_id as TemplateId,
    createdAt:  new Date(data.created_at).getTime(),
  };
}

// ── Published (post-payment or free) ──────────────────────────────────────────

export async function activatePortfolio(
  orderId: string,
  paymentId: string,
  slug: string
): Promise<PublishedPortfolio | null> {
  const pending = await getPending(orderId);
  if (!pending) return null;

  const published: PublishedPortfolio = {
    slug,
    data:       pending.data,
    templateId: pending.templateId,
    createdAt:  Date.now(),
    paymentId,
  };

  const { error } = await db()
    .from("published_portfolios")
    .upsert({
      slug,
      data:        published.data,
      template_id: published.templateId,
      created_at:  new Date(published.createdAt).toISOString(),
      payment_id:  paymentId,
    }, { onConflict: "slug" });

  if (error) {
    console.error("[portfolio-store] Supabase upsert error in activate:", error);
    throw new Error(`Database error: ${error.message}`);
  }

  // Clean up pending record
  await db().from("pending_portfolios").delete().eq("order_id", orderId);

  return published;
}

export async function getPortfolio(slug: string): Promise<PublishedPortfolio | null> {
  const { data } = await db()
    .from("published_portfolios")
    .select("*")
    .eq("slug", slug)
    .single();

  if (!data) return null;
  return {
    slug:       data.slug,
    data:       data.data as ResumeData,
    templateId: data.template_id as TemplateId,
    createdAt:  new Date(data.created_at).getTime(),
    paymentId:  data.payment_id,
  };
}

// ── Free publish (no payment required) ────────────────────────────────────────

export async function publishFree(
  data: ResumeData,
  templateId: TemplateId,
  name: string
): Promise<PublishedPortfolio> {
  let slug = generateNameSlug(name);

  // Check if slug is taken — add random suffix if so
  const { data: existing } = await db()
    .from("published_portfolios")
    .select("slug")
    .eq("slug", slug)
    .maybeSingle();

  if (existing) {
    const suffix = crypto.randomUUID().replace(/-/g, "").slice(0, 4);
    slug = generateNameSlug(name, suffix);
  }

  const published: PublishedPortfolio = {
    slug,
    data,
    templateId,
    createdAt: Date.now(),
    paymentId: "free",
  };

  const { error } = await db()
    .from("published_portfolios")
    .upsert({
      slug,
      data,
      template_id: templateId,
      created_at:  new Date(published.createdAt).toISOString(),
      payment_id:  "free",
    }, { onConflict: "slug" });

  if (error) {
    console.error("[portfolio-store] Supabase upsert error:", error);
    throw new Error(`Database error: ${error.message}`);
  }

  return published;
}

// ── Slug generation ────────────────────────────────────────────────────────────

export function generateSlug(): string {
  return crypto.randomUUID().replace(/-/g, "").slice(0, 8);
}

export function generateNameSlug(name: string, suffix?: string): string {
  const base = "reshire-" + name
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .slice(0, 30);
  return suffix ? `${base}-${suffix}` : base;
}
