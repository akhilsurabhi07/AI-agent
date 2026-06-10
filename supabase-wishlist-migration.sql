-- ─────────────────────────────────────────────────────────────
-- Wishlist Schema Migration
-- Run this in Supabase Dashboard -> SQL Editor -> New Query
-- ─────────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS public.wishlist (
  id         uuid primary key default gen_random_uuid(),
  email      text not null,
  feature    text not null,
  created_at timestamptz not null default now()
);

-- Enable RLS
ALTER TABLE public.wishlist ENABLE ROW LEVEL SECURITY;

-- Allow anyone to insert into the wishlist (authenticated or unauthenticated)
CREATE POLICY "wishlist_public_insert" ON public.wishlist
  FOR INSERT WITH CHECK (true);

-- Allow authenticated users to view their own entries if matched by email (optional, for safety we keep it locked)
CREATE POLICY "wishlist_service_select" ON public.wishlist
  FOR SELECT USING (false);
