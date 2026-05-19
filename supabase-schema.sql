-- ============================================================
-- ResumeAI — Supabase Database Schema
-- Run this in your Supabase SQL Editor (Dashboard > SQL Editor)
-- ============================================================

-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- ─────────────────────────────────────────────────────────────
-- PROFILES — extends Supabase auth.users
-- ─────────────────────────────────────────────────────────────
create table public.profiles (
  id          uuid references auth.users(id) on delete cascade primary key,
  name        text,
  email       text,
  avatar_url  text,
  plan        text not null default 'free' check (plan in ('free', 'pro', 'premium')),
  stripe_customer_id text,
  ai_credits_used   int not null default 0,
  ai_credits_limit  int not null default 5,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

-- Auto-create profile on signup
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, name, email)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1)),
    new.email
  );
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- ─────────────────────────────────────────────────────────────
-- RESUMES
-- ─────────────────────────────────────────────────────────────
create table public.resumes (
  id          uuid primary key default uuid_generate_v4(),
  user_id     uuid references public.profiles(id) on delete cascade not null,
  title       text not null default 'Untitled Resume',
  template    text not null default 'modern' check (template in ('modern', 'classic', 'minimal', 'executive')),
  status      text not null default 'draft' check (status in ('draft', 'complete')),
  ats_score   int default 0 check (ats_score >= 0 and ats_score <= 100),
  data        jsonb not null default '{}',
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

-- ─────────────────────────────────────────────────────────────
-- ATS ANALYSES — history of ATS scans
-- ─────────────────────────────────────────────────────────────
create table public.ats_analyses (
  id              uuid primary key default uuid_generate_v4(),
  resume_id       uuid references public.resumes(id) on delete cascade not null,
  user_id         uuid references public.profiles(id) on delete cascade not null,
  score           int not null,
  breakdown       jsonb not null default '{}',
  missing_keywords jsonb not null default '[]',
  weak_bullets    jsonb not null default '[]',
  formatting_issues jsonb not null default '[]',
  suggestions     jsonb not null default '[]',
  strengths       jsonb not null default '[]',
  job_description text,
  created_at      timestamptz not null default now()
);

-- ─────────────────────────────────────────────────────────────
-- JOB ANALYSES — history of job description matches
-- ─────────────────────────────────────────────────────────────
create table public.job_analyses (
  id              uuid primary key default uuid_generate_v4(),
  resume_id       uuid references public.resumes(id) on delete set null,
  user_id         uuid references public.profiles(id) on delete cascade not null,
  job_description text not null,
  job_title       text,
  company         text,
  match_percent   int not null,
  matched_skills  jsonb not null default '[]',
  missing_skills  jsonb not null default '[]',
  suggested_edits jsonb not null default '[]',
  created_at      timestamptz not null default now()
);

-- ─────────────────────────────────────────────────────────────
-- CHAT SESSIONS + MESSAGES
-- ─────────────────────────────────────────────────────────────
create table public.chat_sessions (
  id          uuid primary key default uuid_generate_v4(),
  user_id     uuid references public.profiles(id) on delete cascade not null,
  resume_id   uuid references public.resumes(id) on delete set null,
  title       text default 'New Conversation',
  created_at  timestamptz not null default now()
);

create table public.chat_messages (
  id          uuid primary key default uuid_generate_v4(),
  session_id  uuid references public.chat_sessions(id) on delete cascade not null,
  role        text not null check (role in ('user', 'assistant')),
  content     text not null,
  created_at  timestamptz not null default now()
);

-- ─────────────────────────────────────────────────────────────
-- ROW LEVEL SECURITY (RLS)
-- ─────────────────────────────────────────────────────────────
alter table public.profiles        enable row level security;
alter table public.resumes         enable row level security;
alter table public.ats_analyses    enable row level security;
alter table public.job_analyses    enable row level security;
alter table public.chat_sessions   enable row level security;
alter table public.chat_messages   enable row level security;

-- Profiles: users can only see/edit their own
create policy "profiles: own row" on public.profiles
  for all using (auth.uid() = id);

-- Resumes: users can only see/edit their own
create policy "resumes: own rows" on public.resumes
  for all using (auth.uid() = user_id);

-- ATS analyses: own rows
create policy "ats_analyses: own rows" on public.ats_analyses
  for all using (auth.uid() = user_id);

-- Job analyses: own rows
create policy "job_analyses: own rows" on public.job_analyses
  for all using (auth.uid() = user_id);

-- Chat sessions: own rows
create policy "chat_sessions: own rows" on public.chat_sessions
  for all using (auth.uid() = user_id);

-- Chat messages: via session ownership
create policy "chat_messages: own rows" on public.chat_messages
  for all using (
    exists (
      select 1 from public.chat_sessions s
      where s.id = session_id and s.user_id = auth.uid()
    )
  );

-- ─────────────────────────────────────────────────────────────
-- INDEXES for performance
-- ─────────────────────────────────────────────────────────────
create index on public.resumes (user_id, updated_at desc);
create index on public.ats_analyses (resume_id, created_at desc);
create index on public.ats_analyses (user_id, created_at desc);
create index on public.job_analyses (user_id, created_at desc);
create index on public.chat_sessions (user_id, created_at desc);
create index on public.chat_messages (session_id, created_at asc);

-- ─────────────────────────────────────────────────────────────
-- updated_at auto-trigger
-- ─────────────────────────────────────────────────────────────
create or replace function public.set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger set_resumes_updated_at
  before update on public.resumes
  for each row execute procedure public.set_updated_at();

create trigger set_profiles_updated_at
  before update on public.profiles
  for each row execute procedure public.set_updated_at();

-- ─────────────────────────────────────────────────────────────
-- PAYMENTS — Razorpay payment records (source of truth)
-- Run this block in Supabase SQL Editor after initial schema
-- ─────────────────────────────────────────────────────────────
create table if not exists public.payments (
  id                   uuid primary key default uuid_generate_v4(),
  user_id              uuid references public.profiles(id) on delete cascade not null,
  razorpay_order_id    text not null unique,
  razorpay_payment_id  text,
  plan                 text not null,           -- 'pro' | 'premium' | 'topup'
  amount               int  not null,           -- in paise (INR × 100)
  credits              int,                     -- set for 'topup' plan only
  status               text not null default 'created'
                         check (status in ('created', 'captured', 'failed')),
  created_at           timestamptz not null default now(),
  updated_at           timestamptz not null default now()
);

alter table public.payments enable row level security;

-- Users can view their own payment history
create policy "payments: own rows select" on public.payments
  for select using (auth.uid() = user_id);

-- Service role (used by API routes) can insert / update
create policy "payments: service insert" on public.payments
  for insert with check (true);

create policy "payments: service update" on public.payments
  for update using (true);

create index on public.payments (user_id,           created_at desc);
create index on public.payments (razorpay_order_id);

create trigger set_payments_updated_at
  before update on public.payments
  for each row execute procedure public.set_updated_at();

-- ─────────────────────────────────────────────────────────────
-- RESUME TEMPLATES — public template library
-- Run this block in Supabase SQL Editor
-- ─────────────────────────────────────────────────────────────
create table if not exists public.resume_templates (
  id            uuid primary key default uuid_generate_v4(),
  name          text not null,
  description   text,
  category      text not null default 'Modern',
  tags          jsonb not null default '[]',
  preview_url   text,
  thumbnail_url text,
  is_free       boolean not null default true,
  is_published  boolean not null default true,
  sort_order    int not null default 0,
  downloads     int not null default 0,
  template_data jsonb not null default '{}',
  created_at    timestamptz not null default now()
);

-- Public read — no auth needed to browse templates
alter table public.resume_templates enable row level security;
create policy "resume_templates: public read" on public.resume_templates
  for select using (is_published = true);

create index on public.resume_templates (is_published, sort_order asc);

-- ── Seed templates ─────────────────────────────────────────────
insert into public.resume_templates (id, name, description, category, tags, is_free, is_published, sort_order, downloads, template_data)
values
  ('00000000-0000-0000-0000-000000000001', 'Modern Indigo', 'Clean two-column layout with purple accents. Perfect for tech roles.', 'Modern', '["ATS-Friendly","Tech","2-Column"]', true, true, 0, 0, '{"accent_color":"#5b52e8","header_style":"dark"}'),
  ('00000000-0000-0000-0000-000000000002', 'Executive Navy', 'Premium executive layout. Ideal for senior and leadership roles.', 'Executive', '["Senior","Leadership","Classic"]', true, true, 1, 0, '{"accent_color":"#1d4ed8","header_style":"gradient"}'),
  ('00000000-0000-0000-0000-000000000003', 'Minimal Green', 'Ultra-clean single-column design. ATS optimized for maximum compatibility.', 'Minimal', '["ATS-Friendly","Clean","1-Column"]', true, true, 2, 0, '{"accent_color":"#059669","header_style":"minimal"}'),
  ('00000000-0000-0000-0000-000000000004', 'Professional Violet', 'Timeless professional layout with elegant typography and structure.', 'Professional', '["Classic","Professional","Traditional"]', true, true, 3, 0, '{"accent_color":"#7c3aed","header_style":"dark"}')
on conflict (id) do nothing;
