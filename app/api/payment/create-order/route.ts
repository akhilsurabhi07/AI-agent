import { NextRequest, NextResponse } from 'next/server';
import { razorpay, getPlanPrice, toPaise } from '@/lib/razorpay';
import { supabase } from '@/lib/supabase';

// ─────────────────────────────────────────────────────────────────────────────
// POST /api/payment/create-order
// Creates a Razorpay order so the client can open the checkout modal.
// The order stores userId, plan, and credits in `notes` so the webhook
// can process the payment even if the client verify call never arrives.
// ─────────────────────────────────────────────────────────────────────────────
export async function POST(req: NextRequest) {
  try {
    // ── Auth ──────────────────────────────────────────────────────────────────
    const token = (req.headers.get('authorization') ?? '').replace('Bearer ', '');
    if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const { data: { user }, error: authErr } = await supabase.auth.getUser(token);
    if (authErr || !user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    // ── Validate input ────────────────────────────────────────────────────────
    const body = await req.json() as { plan: string; credits?: number };
    const { plan, credits } = body;

    if (!['pro', 'premium', 'topup'].includes(plan)) {
      return NextResponse.json({ error: 'Invalid plan' }, { status: 400 });
    }

    if (plan === 'topup') {
      if (!credits || ![50, 150, 500].includes(credits)) {
        return NextResponse.json({ error: 'Credits must be 50, 150, or 500' }, { status: 400 });
      }
    }

    // ── Determine amount ──────────────────────────────────────────────────────
    const amountINR = getPlanPrice(plan, credits);
    if (!amountINR) {
      return NextResponse.json({ error: 'Could not determine price' }, { status: 400 });
    }

    // ── Create Razorpay order ─────────────────────────────────────────────────
    // Amount MUST be in paise (INR × 100).
    // `notes` are stored on the order and forwarded in every webhook event,
    // making the webhook self-contained and not reliant on any session data.
    const order = await razorpay.orders.create({
      amount:   toPaise(amountINR),
      currency: 'INR',
      receipt:  `rcpt_${user.id.slice(0, 8)}_${Date.now()}`,
      notes: {
        userId:    user.id,
        userEmail: user.email ?? '',
        plan,
        credits:   credits?.toString() ?? '',
      },
    });

    return NextResponse.json({
      orderId:  order.id,
      amount:   order.amount,   // paise
      currency: order.currency,
      keyId:    process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
    });
  } catch (err) {
    console.error('[CreateOrder]', err);
    return NextResponse.json({ error: 'Failed to create order' }, { status: 500 });
  }
}
