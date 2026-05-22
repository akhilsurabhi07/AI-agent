import { NextRequest, NextResponse } from 'next/server';
import { supabase, createAdminClient } from '@/lib/supabase';
import { PLAN_LIMITS } from '@/lib/db';

interface CreditProfile {
  ai_credits_used: number;
  ai_credits_limit: number;
  plan: string;
}

export async function GET(req: NextRequest) {
  try {
    const authHeader = req.headers.get('authorization');
    if (!authHeader) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const token = authHeader.replace('Bearer ', '');
    const { data: { user }, error } = await supabase.auth.getUser(token);
    if (error || !user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const admin = createAdminClient();

    const { data: raw } = await admin
      .from('profiles')
      .select('ai_credits_used, ai_credits_limit, plan, subscription_status')
      .eq('id', user.id)
      .single();

    let profile: CreditProfile;

    if (!raw) {
      await admin.from('profiles').upsert({
        id: user.id,
        ai_credits_used: 0,
        ai_credits_limit: 10,
        plan: 'free',
      });
      profile = { ai_credits_used: 0, ai_credits_limit: 10, plan: 'free' };
    } else {
      profile = raw as CreditProfile;
    }

    let plan = profile.plan ?? 'free';

    // Auto-sync: if profile says 'free' but a captured payment exists, apply it now
    if (plan === 'free') {
      try {
        const subStatus: string | null = (raw as any)?.subscription_status ?? null;
        const isCancelled = ['cancelled', 'cancel_scheduled', 'halted', 'completed']
          .includes(subStatus ?? '');
        if (!isCancelled) {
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
              id: user.id, plan: syncPlan,
              ai_credits_used: 0, ai_credits_limit: PLAN_LIMITS[syncPlan] ?? 100,
            }, { onConflict: 'id' });
            plan = syncPlan;
            profile.ai_credits_used = 0;
            profile.ai_credits_limit = PLAN_LIMITS[syncPlan] ?? 100;
          }
        }
      } catch { /* non-critical */ }
    }

    const planLimit = PLAN_LIMITS[plan] ?? 10;
    const storedLimit = profile.ai_credits_limit ?? planLimit;
    const limit = plan === 'free' ? planLimit : Math.max(planLimit, storedLimit);

    const response = NextResponse.json({
      success: true,
      used: profile.ai_credits_used,
      limit,
      plan,
    });
    response.headers.set('Cache-Control', 'private, max-age=15, stale-while-revalidate=30');
    return response;
  } catch (err) {
    console.error('[Credits API]', err);
    return NextResponse.json({ success: false, used: 0, limit: 10, plan: 'free' });
  }
}
