import { NextRequest, NextResponse } from 'next/server';
import { verifyPaymentSignature } from '@/lib/razorpay';
import { supabase, createAdminClient } from '@/lib/supabase';
import { PLAN_LIMITS } from '@/lib/db';

// ─────────────────────────────────────────────────────────────────────────────
// POST /api/payment/verify
// Called by the client immediately after a successful Razorpay checkout.
// 1. Verifies the HMAC-SHA256 signature (prevents fake payment injection).
// 2. Upgrades the user's plan OR adds top-up credits.
// 3. Persists the payment record to the `payments` table.
//
// The webhook at /api/webhooks/razorpay is the source of truth for edge cases
// where the browser is closed before this endpoint is called.
// ─────────────────────────────────────────────────────────────────────────────

interface VerifyBody {
  razorpay_payment_id: string;
  razorpay_order_id:   string;
  razorpay_signature:  string;
  plan:    'pro' | 'premium' | 'topup';
  credits?: number;
  amount:  number; // paise
}

export async function POST(req: NextRequest) {
  try {
    // ── Auth ──────────────────────────────────────────────────────────────────
    const token = (req.headers.get('authorization') ?? '').replace('Bearer ', '');
    if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const { data: { user }, error: authErr } = await supabase.auth.getUser(token);
    if (authErr || !user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await req.json() as VerifyBody;
    const {
      razorpay_payment_id,
      razorpay_order_id,
      razorpay_signature,
      plan,
      credits,
      amount,
    } = body;

    // ── Signature verification ────────────────────────────────────────────────
    // Razorpay signs: HMAC-SHA256(orderId + "|" + paymentId, keySecret)
    // A tampered or fabricated signature will fail here — no fake payment possible.
    const valid = verifyPaymentSignature(
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
    );

    if (!valid) {
      console.error('[Verify] Invalid signature', { razorpay_order_id, razorpay_payment_id });
      return NextResponse.json({ error: 'Invalid payment signature' }, { status: 400 });
    }

    const admin = createAdminClient();

    // ── Persist payment record ────────────────────────────────────────────────
    try {
      await admin.from('payments').upsert({
        user_id:             user.id,
        razorpay_order_id,
        razorpay_payment_id,
        plan,
        amount,            // paise
        credits:           credits ?? null,
        status:            'captured',
      }, { onConflict: 'razorpay_order_id' });
    } catch (e: unknown) {
      console.warn('[Verify] payments table:', e instanceof Error ? e.message : e);
    }

    // ── Apply entitlement ─────────────────────────────────────────────────────
    if (plan === 'topup') {
      // Add purchased credits on top of the user's current limit
      const { data: profile } = await admin
        .from('profiles')
        .select('ai_credits_limit')
        .eq('id', user.id)
        .single();

      const newLimit = (profile?.ai_credits_limit ?? 10) + (credits ?? 0);
      await admin.from('profiles')
        .update({ ai_credits_limit: newLimit })
        .eq('id', user.id);

      return NextResponse.json({
        success: true,
        message: `${credits} AI credits have been added to your account!`,
      });
    }

    // Upgrade subscription — reset credits to give a fresh monthly allocation
    await admin.from('profiles').update({
      plan,
      ai_credits_used:  0,
      ai_credits_limit: PLAN_LIMITS[plan] ?? 100,
    }).eq('id', user.id);

    return NextResponse.json({
      success: true,
      message: `Your ${plan.charAt(0).toUpperCase() + plan.slice(1)} plan is now active! Enjoy your new credits.`,
    });
  } catch (err) {
    console.error('[Verify]', err);
    return NextResponse.json({ error: 'Payment verification failed' }, { status: 500 });
  }
}
