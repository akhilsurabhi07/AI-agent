import { NextRequest, NextResponse } from 'next/server';
import { razorpay } from '@/lib/razorpay';
import { supabase, createAdminClient } from '@/lib/supabase';

// POST /api/payment/cancel-subscription
// Cancels the user's Razorpay subscription at the end of the current billing cycle.
// The user keeps access until the period ends; the webhook handles the final downgrade.
export async function POST(req: NextRequest) {
  try {
    const token = (req.headers.get('authorization') ?? '').replace('Bearer ', '');
    if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const { data: { user }, error: authErr } = await supabase.auth.getUser(token);
    if (authErr || !user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const admin = createAdminClient();

    // Try to find subscription_id — first from profiles, then from payments table
    let subscriptionId: string | null = null;

    try {
      const { data: profile } = await admin
        .from('profiles')
        .select('subscription_id')
        .eq('id', user.id)
        .single();
      subscriptionId = profile?.subscription_id ?? null;
    } catch { /* column may not exist */ }

    if (!subscriptionId) {
      const { data: payment } = await admin
        .from('payments')
        .select('razorpay_order_id')
        .eq('user_id', user.id)
        .in('plan', ['pro', 'premium'])
        .eq('status', 'captured')
        .order('created_at', { ascending: false })
        .limit(1)
        .single();
      subscriptionId = payment?.razorpay_order_id ?? null;
    }

    if (!subscriptionId) {
      return NextResponse.json({
        error: 'No active subscription found. If you believe this is wrong, contact harshavarun872@gmail.com.',
      }, { status: 404 });
    }

    // Cancel at end of current billing cycle (cancel_at_cycle_end = 1)
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    await (razorpay as any).subscriptions.cancel(subscriptionId, { cancel_at_cycle_end: 1 });

    // Mark as cancel_scheduled — actual downgrade happens via webhook on subscription.cancelled
    try {
      await admin.from('profiles').update({ subscription_status: 'cancel_scheduled' }).eq('id', user.id);
    } catch { /* column may not exist yet */ }

    return NextResponse.json({
      success: true,
      message: 'Subscription cancelled. You keep full access until your current billing period ends.',
    });
  } catch (err) {
    console.error('[CancelSubscription]', err);
    return NextResponse.json({ error: 'Failed to cancel subscription. Please try again or contact support.' }, { status: 500 });
  }
}
