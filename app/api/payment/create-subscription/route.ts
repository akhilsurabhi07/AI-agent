import { NextRequest, NextResponse } from 'next/server';
import { razorpay, getPlanPrice, toPaise } from '@/lib/razorpay';
import { supabase } from '@/lib/supabase';

// ─────────────────────────────────────────────────────────────────────────────
// POST /api/payment/create-subscription
// NOTE: Razorpay Subscriptions require a separate approval process.
// We use one-time orders for Pro/Premium instead — simpler and more reliable.
// This route now creates a standard Razorpay ORDER (not subscription) for
// Pro and Premium plans. The webhook handles plan activation.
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
      return NextResponse.json({ error: 'Invalid plan' }, { status: 400 });
    }

    // ── Determine amount ──────────────────────────────────────────────────────
    const amountINR = getPlanPrice(plan);
    if (!amountINR) {
      return NextResponse.json({ error: 'Could not determine price' }, { status: 400 });
    }

    // ── Create standard Razorpay Order ────────────────────────────────────────
    // Notes are forwarded in every webhook event — the webhook uses them
    // to apply the plan upgrade even if the browser closes before verify runs.
    const order = await razorpay.orders.create({
      amount:   toPaise(amountINR),
      currency: 'INR',
      receipt:  `plan_${plan}_${user.id.slice(0, 8)}_${Date.now()}`,
      notes: {
        userId:    user.id,
        userEmail: user.email ?? '',
        plan,
        credits:   '',
      },
    });

    return NextResponse.json({
      orderId:  order.id,
      amount:   order.amount,   // paise — returned as-is to the client
      currency: order.currency,
      keyId:    process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
    });

  } catch (err: unknown) {
    console.error('[CreateSubscription/Order]', err);
    const message = err instanceof Error ? err.message : 'Unknown error';
    return NextResponse.json(
      { error: `Failed to create payment: ${message}` },
      { status: 500 }
    );
  }
}
