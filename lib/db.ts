import { supabase, createAdminClient } from './supabase';
import type { ResumeData } from '@/types';

// ─────────────────────────────────────────────────────────────
// PROFILE
// ─────────────────────────────────────────────────────────────
export async function getProfile(userId: string) {
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .single();
  if (error) throw error;
  return data;
}

export async function updateProfile(userId: string, updates: { name?: string; avatar_url?: string }) {
  const { data, error } = await supabase
    .from('profiles')
    .update(updates)
    .eq('id', userId)
    .select()
    .single();
  if (error) throw error;
  return data;
}

// ─────────────────────────────────────────────────────────────
// RESUMES
// ─────────────────────────────────────────────────────────────
export async function getResumes(userId: string) {
  const { data, error } = await supabase
    .from('resumes')
    .select('id, title, template, status, ats_score, updated_at, data')
    .eq('user_id', userId)
    .order('updated_at', { ascending: false });
  if (error) throw error;
  return data ?? [];
}

export async function getResume(id: string) {
  const { data, error } = await supabase
    .from('resumes')
    .select('*')
    .eq('id', id)
    .single();
  if (error) throw error;
  return data;
}

export async function createResume(userId: string, title: string, template: string = 'modern') {
  const { data, error } = await supabase
    .from('resumes')
    .insert({
      user_id: userId,
      title,
      template,
      status: 'draft',
      data: {
        personalInfo: { name: '', email: '', phone: '', location: '' },
        summary: '',
        experience: [],
        education: [],
        skills: [],
      },
    })
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function updateResume(id: string, updates: {
  title?: string;
  template?: string;
  status?: string;
  ats_score?: number;
  data?: ResumeData;
}) {
  const { data, error } = await supabase
    .from('resumes')
    .update(updates)
    .eq('id', id)
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function deleteResume(id: string) {
  const { error } = await supabase
    .from('resumes')
    .delete()
    .eq('id', id);
  if (error) throw error;
}

// ─────────────────────────────────────────────────────────────
// ATS ANALYSES
// ─────────────────────────────────────────────────────────────
export async function saveATSAnalysis(
  resumeId: string,
  userId: string,
  analysis: {
    score: number;
    breakdown: Record<string, number>;
    missingKeywords: string[];
    weakBullets: string[];
    formattingIssues: string[];
    suggestions: string[];
    strengths: string[];
    jobDescription?: string;
  }
) {
  // Save to ats_analyses table
  const { data: analysisRow, error } = await supabase
    .from('ats_analyses')
    .insert({
      resume_id: resumeId,
      user_id: userId,
      score: analysis.score,
      breakdown: analysis.breakdown,
      missing_keywords: analysis.missingKeywords,
      weak_bullets: analysis.weakBullets,
      formatting_issues: analysis.formattingIssues,
      suggestions: analysis.suggestions,
      strengths: analysis.strengths,
      job_description: analysis.jobDescription,
    })
    .select()
    .single();
  if (error) throw error;

  // Also update the resume's ats_score field
  await supabase
    .from('resumes')
    .update({ ats_score: analysis.score })
    .eq('id', resumeId);

  return analysisRow;
}

export async function getLatestATSAnalysis(resumeId: string) {
  const { data, error } = await supabase
    .from('ats_analyses')
    .select('*')
    .eq('resume_id', resumeId)
    .order('created_at', { ascending: false })
    .limit(1)
    .single();
  if (error && error.code !== 'PGRST116') throw error; // PGRST116 = no rows
  return data ?? null;
}

// ─────────────────────────────────────────────────────────────
// JOB ANALYSES
// ─────────────────────────────────────────────────────────────
export async function saveJobAnalysis(
  userId: string,
  analysis: {
    resumeId?: string;
    jobDescription: string;
    jobTitle: string;
    company: string;
    matchPercent: number;
    matchedSkills: string[];
    missingSkills: string[];
    suggestedEdits: string[];
  }
) {
  const { data, error } = await supabase
    .from('job_analyses')
    .insert({
      user_id: userId,
      resume_id: analysis.resumeId,
      job_description: analysis.jobDescription,
      job_title: analysis.jobTitle,
      company: analysis.company,
      match_percent: analysis.matchPercent,
      matched_skills: analysis.matchedSkills,
      missing_skills: analysis.missingSkills,
      suggested_edits: analysis.suggestedEdits,
    })
    .select()
    .single();
  if (error) throw error;
  return data;
}

// ─────────────────────────────────────────────────────────────
// CHAT SESSIONS + MESSAGES
// ─────────────────────────────────────────────────────────────
export async function createChatSession(userId: string, resumeId?: string, title?: string) {
  const { data, error } = await supabase
    .from('chat_sessions')
    .insert({ user_id: userId, resume_id: resumeId, title: title ?? 'New Conversation' })
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function getChatSessions(userId: string) {
  const { data, error } = await supabase
    .from('chat_sessions')
    .select('id, title, resume_id, created_at')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .limit(20);
  if (error) throw error;
  return data ?? [];
}

export async function getChatMessages(sessionId: string) {
  const { data, error } = await supabase
    .from('chat_messages')
    .select('*')
    .eq('session_id', sessionId)
    .order('created_at', { ascending: true });
  if (error) throw error;
  return data ?? [];
}

export async function saveChatMessage(sessionId: string, role: 'user' | 'assistant', content: string) {
  const { data, error } = await supabase
    .from('chat_messages')
    .insert({ session_id: sessionId, role, content })
    .select()
    .single();
  if (error) throw error;
  return data;
}

// ─────────────────────────────────────────────────────────────
// AI CREDITS — enforce usage limits by plan
// ─────────────────────────────────────────────────────────────
export const PLAN_LIMITS: Record<string, number> = { free: 10000, pro: 100000, premium: 500000 };

// cost = how many tokens this operation consumes (ATS=5000, Agent=10000, default=1000)
export async function checkAndIncrementCredits(
  userId: string,
  cost = 1000,
): Promise<{ allowed: boolean; used: number; limit: number }> {
  try {
    const admin = createAdminClient();

    let { data: profile, error } = await admin
      .from('profiles')
      .select('ai_credits_used, ai_credits_limit, plan')
      .eq('id', userId)
      .single();

    if (error || !profile) {
      const { error: createError } = await admin
        .from('profiles')
        .insert({ id: userId, ai_credits_used: cost, ai_credits_limit: 10000, plan: 'free' })
        .select()
        .single();
      if (createError) console.error('[Credits] Auto-create failed:', createError.message);
      return { allowed: cost <= 10000, used: cost, limit: 10000 };
    }

    const plan = profile.plan ?? 'free';
    // Always derive limit from plan — never trust stale DB limit values from old schema
    const planLimit = PLAN_LIMITS[plan] ?? 10000;
    // Allow stored limit ONLY if it's higher than plan default (top-up credits purchased)
    // Guard: old free accounts had limit=1000 by mistake, so cap free plan at plan default
    const storedLimit = profile.ai_credits_limit ?? planLimit;
    const activeLimit = plan === 'free'
      ? planLimit                                    // free: always enforce plan limit
      : Math.max(planLimit, storedLimit);            // paid: allow top-ups above plan default

    if (profile.ai_credits_used + cost > activeLimit) {
      return { allowed: false, used: profile.ai_credits_used, limit: activeLimit };
    }

    await admin.from('profiles')
      .update({ ai_credits_used: profile.ai_credits_used + cost })
      .eq('id', userId);

    return { allowed: true, used: profile.ai_credits_used + cost, limit: activeLimit };
  } catch (err) {
    console.error('[Credits] Unexpected error, denying request for safety:', err);
    return { allowed: false, used: 0, limit: 10000 };
  }
}
