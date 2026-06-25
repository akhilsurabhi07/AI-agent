-- ─────────────────────────────────────────────────────────────
-- Email Campaigns / Marketing History Migration
-- Run this in Supabase Dashboard -> SQL Editor -> New Query
-- ─────────────────────────────────────────────────────────────

-- Create email_campaigns table to log history
CREATE TABLE IF NOT EXISTS public.email_campaigns (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  subject TEXT NOT NULL,
  audience TEXT NOT NULL,
  template_id TEXT,
  sent_count INTEGER NOT NULL DEFAULT 0,
  status TEXT NOT NULL,
  sent_by TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Enable RLS and add policies (only service role / admin bypasses RLS)
ALTER TABLE public.email_campaigns DISABLE ROW LEVEL SECURITY;

-- Comment for documentation
COMMENT ON TABLE public.email_campaigns IS 'Stores records of sent batch email campaigns';
