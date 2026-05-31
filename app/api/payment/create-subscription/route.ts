import { NextRequest, NextResponse } from 'next/server';
import { razorpay, getPlanPrice, toPaise } from '@/lib/razorpay';
import { supabase } from '@/lib/supabase';

// ─────────────────────────────────────────────────────────────────────────────
// POST /api/payment/create-subscription
// Creates a Razorpay Order for Pro or Premium plans.
// (Standard orders — no subscription feature required)
// ─────────────────────────────────────────────────────────────────────────────

function extractError(err: unknown): string {
  if (err instanceof Error) return err.message;
  // Razorpay SDK throws plain objects like { error: { description: '...' } }
  if (err && typeof err === 'object') {
    const e = err as Record<string, unknown>;
    // Razorpay error format
    if (e.error && typeof e.error === 'object') {
      const re = e.error as Record<string, unknown>;
      return (re.description as string) || (re.reason as string) || JSON.stringify(e.error);
    }
    if (e.description) return e.description as string;
    if (e.message)     return e.message as string;
    return JSON.stringify(err);
  }
  return String(err);
}

export async function POST(req: NextRequest) {
  try {
    // ── Auth ──────────────────────────────────────────────────────────────────
    const token = (req.headers.get('authorization') ?? '').replace('Bearer ', '');
    if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const { data: { user }, error: authErr } = await supabase.auth.getUser(token);
    if (authErr || !user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    // ── Validate ──────────────────────────────────────────────────────────────
    let body: { plan: string };
    try {
      body = await req.json();
    } catch {
      return NextResponse.json({ error: 'Invalid request body' }, { status: 400 });
    }

    const { plan } = body;
    if (!['pro', 'premium'].includes(plan)) {
      return NextResponse.json({ error: 'Invalid plan — must be pro or premium' }, { status: 400 });
    }

    // ── Determine amount ──────────────────────────────────────────────────────
    const amountINR = getPlanPrice(plan);
    if (!amountINR || amountINR <= 0) {
      return NextResponse.json({ error: `Price not found for plan: ${plan}` }, { status: 400 });
    }

    const amountPaise = toPaise(amountINR);
    console.log(`[CreateOrder] plan=${plan} amount=${amountINR} INR (${amountPaise} paise) user=${user.id}`);

    // ── Create Razorpay Order ─────────────────────────────────────────────────
    const order = await razorpay.orders.create({
      amount:   amountPaise,
      currency: 'INR',
      receipt:  `plan_${plan}_${user.id.slice(0, 8)}_${Date.now()}`,
      notes: {
        userId:    user.id,
        userEmail: user.email ?? '',
        plan,
        credits:   '',
      },
    });

    console.log(`[CreateOrder] created orderId=${order.id}`);

    return NextResponse.json({
      orderId:  order.id,
      amount:   order.amount,
      currency: order.currency,
      keyId:    process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
    });

  } catch (err: unknown) {
    const msg = extractError(err);
    console.error('[CreateOrder] Razorpay error:', msg, err);
    return NextResponse.json(
      { error: msg || 'Failed to create payment order' },
      { status: 500 }
    );
  }
}
