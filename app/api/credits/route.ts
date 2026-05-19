import { NextRequest, NextResponse } from 'next/server';
import { supabase, createAdminClient } from '@/lib/supabase';
import { PLAN_LIMITS } from '@/lib/db';

export async function GET(req: NextRequest) {
  try {
    const authHeader = req.headers.get('authorization');
    if (!authHeader) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const token = authHeader.replace('Bearer ', '');
    const { data: { user }, error } = await supabase.auth.getUser(token);
    if (error || !user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const admin = createAdminClient();

    let { data: profile } = await admin
      .from('profiles')
      .select('ai_credits_used, ai_credits_limit, plan')
      .eq('id', user.id)
      .single();

    if (!profile) {
      await admin.from('profiles').insert({
        id: user.id,
        ai_credits_used: 0,
        ai_credits_limit: 10,
        plan: 'free',
      });
      profile = { ai_credits_used: 0, ai_credits_limit: 10, plan: 'free' };
    }

    const plan = profile.plan ?? 'free';
    const planLimit = PLAN_LIMITS[plan] ?? 10;
    const storedLimit = profile.ai_credits_limit ?? planLimit;
    // Free users: always enforce plan limit (ignore stale old-schema values like 1000)
    // Paid users: allow stored limit if higher (top-up credits)
    const limit = plan === 'free' ? planLimit : Math.max(planLimit, storedLimit);

    return NextResponse.json({
      success: true,
      used: profile.ai_credits_used,
      limit,
      plan,
    });
  } catch (err) {
    console.error('[Credits API]', err);
    return NextResponse.json({ success: false, used: 0, limit: 10, plan: 'free' });
  }
}
