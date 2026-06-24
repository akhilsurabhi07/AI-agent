-- ─────────────────────────────────────────────────────────────
-- Admin Jobs Schema Migration
-- Run this in Supabase Dashboard -> SQL Editor -> New Query
-- ─────────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS public.admin_jobs (
  id          uuid primary key default gen_random_uuid(),
  title       text not null,
  company     text not null,
  location    text not null,
  description text not null,
  tech_stack  text not null,
  apply_url   text not null,
  source      text not null, -- 'linkedin', 'naukri', 'other'
  created_at  timestamptz not null default now()
);

-- Enable RLS
ALTER TABLE public.admin_jobs ENABLE ROW LEVEL SECURITY;

-- Allow public read access to jobs (for the live jobs feed and extension status)
CREATE POLICY "admin_jobs_public_select" ON public.admin_jobs
  FOR SELECT USING (true);
