-- Create tables for the portfolio publish store
-- Run this in your Supabase SQL editor: https://app.supabase.com → SQL Editor

-- Table: pending_portfolios (pre-payment, temporary)
CREATE TABLE IF NOT EXISTS pending_portfolios (
  order_id    TEXT        PRIMARY KEY,
  data        JSONB       NOT NULL,
  template_id TEXT        NOT NULL,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Table: published_portfolios (live portfolios)
CREATE TABLE IF NOT EXISTS published_portfolios (
  slug        TEXT        PRIMARY KEY,
  data        JSONB       NOT NULL,
  template_id TEXT        NOT NULL,
  payment_id  TEXT        NOT NULL DEFAULT 'free',
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Index for fast slug lookups
CREATE INDEX IF NOT EXISTS idx_published_portfolios_slug ON published_portfolios (slug);

-- Disable RLS (service role bypasses anyway, but explicit is cleaner)
ALTER TABLE pending_portfolios   DISABLE ROW LEVEL SECURITY;
ALTER TABLE published_portfolios DISABLE ROW LEVEL SECURITY;
