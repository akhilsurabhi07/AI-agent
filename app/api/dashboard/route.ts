import { NextRequest, NextResponse } from 'next/server';
import { supabase, createAdminClient } from '@/lib/supabase';
import { PLAN_LIMITS } from '@/lib/db';

// GET /api/dashboard
// Single endpoint returning profile + credits + recent resumes in one round trip.
// Also auto-syncs plan if a paid user is still showing as 'free' (handles payment
// verification failures without any user intervention).
export async function GET(req: NextRequest) {
  try {
    const token = (req.headers.get('authorization') ?? '').replace('Bearer ', '');
    if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const { data: { user }, error: authErr } = await supabase.auth.getUser(token);
    if (authErr || !user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const admin = createAdminClient();

    // Fire both queries in parallel — saves ~50–100 ms vs sequential
    const [profileRes, resumesRes] = await Promise.all([
      admin
        .from('profiles')
        .select('name, plan, ai_credits_used, ai_credits_limit, subscription_status')
        .eq('id', user.id)
        .single(),
      admin
        .from('resumes')
        .select('id, title, template, ats_score, updated_at')
        .eq('user_id', user.id)
        .order('updated_at', { ascending: false })
        .limit(3),
    ]);

    const profile = profileRes.data;
    const resumes = resumesRes.data ?? [];

    let plan: string = (profile as any)?.plan ?? 'free';

    // ── Auto-sync: heal plan mismatches on every dashboard load ───────────────
    // If the profile says 'free' but the payments table has a captured subscription
    // payment, upgrade immediately. This auto-fixes cases where verify-subscription
    // or the webhook failed (no user action needed — not even a button click).
    if (plan === 'free') {
      try {
        // Don't re-upgrade users who explicitly cancelled their subscription.
        const subStatus: string | null = (profile as any)?.subscription_status ?? null;
        const isCancelled = ['cancelled', 'cancel_scheduled', 'halted', 'completed']
          .includes(subStatus ?? '');

        if (!isCancelled) {
          // Look for a captured subscription payment within the last 35 days
          // (covers the current billing cycle; avoids re-upgrading stale/lapsed subs).
          const since = new Date(Date.now() - 35 * 24 * 60 * 60 * 1000).toISOString();
          const { data: pay } = await admin
            .from('payments')
            .select('plan')
            .eq('user_id', user.id)
            .eq('status', 'captured')
            .in('plan', ['pro', 'premium'])
            .gte('created_at', since)
            .order('created_at', { ascending: false })
            .limit(1)
            .single();

          if (pay?.plan) {
            const syncPlan = pay.plan as 'pro' | 'premium';
            await admin.from('profiles').upsert({
              id:               user.id,
              plan:             syncPlan,
              ai_credits_used:  0,
              ai_credits_limit: PLAN_LIMITS[syncPlan] ?? 100,
            }, { onConflict: 'id' });
            plan = syncPlan;
            // Update in-memory values so this response is already correct
            if (profile) {
              (profile as any).ai_credits_used  = 0;
              (profile as any).ai_credits_limit = PLAN_LIMITS[syncPlan] ?? 100;
            }
            console.log(`[Dashboard] Auto-synced plan=${syncPlan} for user=${user.id}`);
          }
        }
      } catch {
        // Never block the dashboard load over a sync issue
      }
    }

    // Resolve credits — same logic as /api/credits
    const planLimit = PLAN_LIMITS[plan] ?? 10;
    const storedLimit = (profile as any)?.ai_credits_limit ?? planLimit;
    const creditsLimit = plan === 'free' ? planLimit : Math.max(planLimit, storedLimit);

    const res = NextResponse.json({
      name:         (profile as any)?.name ?? null,
      plan,
      creditsUsed:  (profile as any)?.ai_credits_used ?? 0,
      creditsLimit,
      resumes,
    });

    res.headers.set('Cache-Control', 'private, max-age=15, stale-while-revalidate=30');
    return res;
  } catch (err) {
    console.error('[Dashboard API]', err);
    return NextResponse.json({ error: 'Failed to load dashboard' }, { status: 500 });
  }
}
