import { NextRequest, NextResponse } from 'next/server';
import { supabase, createAdminClient } from '@/lib/supabase';
import { PLAN_LIMITS } from '@/lib/db';

// POST /api/payment/restore-plan
// Self-service recovery: finds the user's most recent captured subscription
// payment and re-applies the plan + credits. Called when a user paid but
// the plan wasn't updated (token expiry, network blip, etc.).
// No manual SQL needed ever.
export async function POST(req: NextRequest) {
  try {
    const token = (req.headers.get('authorization') ?? '').replace('Bearer ', '');
    if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const { data: { user }, error: authErr } = await supabase.auth.getUser(token);
    if (authErr || !user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const admin = createAdminClient();

    // Find the most recent successful subscription payment for this user
    const { data: payment } = await admin
      .from('payments')
      .select('plan, razorpay_order_id, created_at')
      .eq('user_id', user.id)
      .eq('status', 'captured')
      .in('plan', ['pro', 'premium'])
      .order('created_at', { ascending: false })
      .limit(1)
      .single();

    if (!payment) {
      return NextResponse.json({
        error: 'No successful subscription payment found for this account. If you just paid, wait a moment and try again.',
      }, { status: 404 });
    }

    const plan = payment.plan as 'pro' | 'premium';
    const creditsLimit = PLAN_LIMITS[plan] ?? 100;

    // Force-apply the plan — upsert so it works even if profile row is missing
    const { error: upsertErr } = await admin.from('profiles').upsert({
      id:               user.id,
      plan,
      ai_credits_used:  0,
      ai_credits_limit: creditsLimit,
    }, { onConflict: 'id' });

    if (upsertErr) {
      console.error('[RestorePlan] upsert failed:', upsertErr);
      return NextResponse.json({ error: 'Failed to restore plan. Please contact support.' }, { status: 500 });
    }

    const planName = plan.charAt(0).toUpperCase() + plan.slice(1);
    console.log(`[RestorePlan] Restored ${plan} for user ${user.id}`);

    return NextResponse.json({
      success: true,
      plan,
      message: `${planName} plan restored! You now have ${creditsLimit} AI credits.`,
    });
  } catch (err) {
    console.error('[RestorePlan]', err);
    return NextResponse.json({ error: 'Failed to restore plan' }, { status: 500 });
  }
}
