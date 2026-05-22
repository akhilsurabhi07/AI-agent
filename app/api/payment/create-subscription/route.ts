import { NextRequest, NextResponse } from 'next/server';
import { razorpay, getOrCreatePlanId } from '@/lib/razorpay';
import { supabase, createAdminClient } from '@/lib/supabase';

// ─────────────────────────────────────────────────────────────────────────────
// POST /api/payment/create-subscription
// Creates a Razorpay Subscription for Pro or Premium plans.
// Subscriptions auto-renew monthly — Razorpay charges the user's payment
// method on the same day each month without any action from the user.
// ─────────────────────────────────────────────────────────────────────────────
export async function POST(req: NextRequest) {
  try {
    // ── Auth ──────────────────────────────────────────────────────────────────
    const token = (req.headers.get('authorization') ?? '').replace('Bearer ', '');
    if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const { data: { user }, error: authErr } = await supabase.auth.getUser(token);
    if (authErr || !user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    // ── Validate ──────────────────────────────────────────────────────────────
    const body = await req.json() as { plan: string };
    const { plan } = body;

    if (!['pro', 'premium'].includes(plan)) {
      return NextResponse.json({ error: 'Subscriptions are only for pro or premium plans' }, { status: 400 });
    }

    const admin = createAdminClient();

    // ── Get or create Razorpay Plan ───────────────────────────────────────────
    // Plans are reused across all subscribers — only created once per plan tier.
    const planId = await getOrCreatePlanId(plan as 'pro' | 'premium', admin);

    // ── Create Subscription ───────────────────────────────────────────────────
    // total_count = 1200 (100 years) makes it effectively indefinite.
    // The user can cancel anytime from Razorpay or from our settings page.
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const subscription = await (razorpay as any).subscriptions.create({
      plan_id:         planId,
      total_count:     120,   // 10 years — max Razorpay allows without exceeding end_time limit
      quantity:        1,
      customer_notify: 1,
      notes: {
        userId:    user.id,
        userEmail: user.email ?? '',
        plan,
      },
    });

    return NextResponse.json({
      subscriptionId: subscription.id,
      keyId:          process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
    });
  } catch (err) {
    console.error('[CreateSubscription]', err);
    return NextResponse.json({ error: 'Failed to create subscription' }, { status: 500 });
  }
}
