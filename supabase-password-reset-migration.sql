-- ─────────────────────────────────────────────────────────────
-- Password Reset OTP Schema Migration
-- Run this in Supabase Dashboard -> SQL Editor -> New Query
-- ─────────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS public.password_reset_otps (
  email      text primary key,
  otp        text not null,
  expires_at timestamptz not null,
  created_at timestamptz not null default now()
);

-- Enable RLS
ALTER TABLE public.password_reset_otps ENABLE ROW LEVEL SECURITY;

-- Bypassed/locked policies: NO public select, insert, update or delete.
-- Only the service_role (Admin Client) can read and write to this table.
