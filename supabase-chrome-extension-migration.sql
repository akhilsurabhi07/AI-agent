-- ─────────────────────────────────────────────────────────────
-- Chrome Extension / Tiered Jobs Migration
-- Run this in Supabase Dashboard -> SQL Editor -> New Query
-- ─────────────────────────────────────────────────────────────

-- Add plan_required column to admin_jobs table
-- Allows admin to specify if a job is visible to 'pro' (Pro+Gold) or 'gold' (Gold only)
ALTER TABLE public.admin_jobs 
ADD COLUMN IF NOT EXISTS plan_required text NOT NULL DEFAULT 'pro' 
CHECK (plan_required IN ('pro', 'gold'));

-- Comment for documentation
COMMENT ON COLUMN public.admin_jobs.plan_required IS 
  'Minimum plan required to see this job: ''pro'' = Pro & Gold users, ''gold'' = Gold users only';

-- The existing public SELECT policy already allows all reads from the table.
-- The plan_required filtering will be done at the API level, not RLS level,
-- since the API verifies the user''s plan from the profiles/subscriptions table.

-- Verify the column was added
SELECT column_name, data_type, column_default 
FROM information_schema.columns 
WHERE table_schema = 'public' 
  AND table_name = 'admin_jobs' 
  AND column_name = 'plan_required';
