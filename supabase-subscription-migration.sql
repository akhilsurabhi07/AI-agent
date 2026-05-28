-- ─────────────────────────────────────────────────────────────────────────────
-- Subscription migration
-- Run in: Supabase Dashboard → SQL Editor → New Query
-- ─────────────────────────────────────────────────────────────────────────────

-- 1. Add subscription tracking columns to profiles
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS subscription_id     TEXT,
  ADD COLUMN IF NOT EXISTS subscription_status TEXT DEFAULT 'none';

-- 2. Add subscription_id column to payments (for recurring payments)
ALTER TABLE public.payments
  ADD COLUMN IF NOT EXISTS razorpay_subscription_id TEXT;

-- 3. Settings table to cache Razorpay plan IDs (created once, reused per subscriber)
CREATE TABLE IF NOT EXISTS public.razorpay_settings (
  key        TEXT PRIMARY KEY,
  value      TEXT NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.razorpay_settings ENABLE ROW LEVEL SECURITY;

-- Only server-side service role can read/write this table
CREATE POLICY IF NOT EXISTS "razorpay_settings_service_only"
  ON public.razorpay_settings FOR ALL
  USING (false);

-- 4. Index for quick subscription_id lookups
CREATE INDEX IF NOT EXISTS profiles_subscription_id_idx
  ON public.profiles(subscription_id);
