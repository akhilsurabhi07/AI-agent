-- ─────────────────────────────────────────────────────────────
-- Admin migration: page_views table for real visitor tracking
-- Run this in: Supabase Dashboard → SQL Editor → New Query
-- ─────────────────────────────────────────────────────────────

-- 1. Create page_views table
CREATE TABLE IF NOT EXISTS public.page_views (
  id              uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  path            text NOT NULL,
  user_id         uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  user_agent      text,
  referer         text,
  ip              text,
  country         text,
  city            text,
  country_region  text,
  device          text,
  browser         text,
  created_at      timestamptz DEFAULT now()
);

-- In case the table was created previously without tracking columns, add them now
ALTER TABLE public.page_views ADD COLUMN IF NOT EXISTS ip text;
ALTER TABLE public.page_views ADD COLUMN IF NOT EXISTS country text;
ALTER TABLE public.page_views ADD COLUMN IF NOT EXISTS city text;
ALTER TABLE public.page_views ADD COLUMN IF NOT EXISTS country_region text;
ALTER TABLE public.page_views ADD COLUMN IF NOT EXISTS device text;
ALTER TABLE public.page_views ADD COLUMN IF NOT EXISTS browser text;

-- 2. Indexes for fast admin queries
CREATE INDEX IF NOT EXISTS page_views_created_at_idx ON public.page_views(created_at DESC);
CREATE INDEX IF NOT EXISTS page_views_path_idx       ON public.page_views(path);
CREATE INDEX IF NOT EXISTS page_views_user_id_idx    ON public.page_views(user_id);

-- 3. RLS: only service role can read/insert (admin API uses service role key)
ALTER TABLE public.page_views ENABLE ROW LEVEL SECURITY;

-- Block all public access — only server-side service role bypasses RLS
CREATE POLICY "No public access to page_views"
  ON public.page_views FOR ALL
  USING (false);
