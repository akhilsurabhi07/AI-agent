import { NextRequest, NextResponse } from 'next/server';
import { verifyPaymentSignature } from '@/lib/razorpay';
import { supabase, createAdminClient } from '@/lib/supabase';
import { PLAN_LIMITS } from '@/lib/db';
import { sendPaymentSuccessEmail } from '@/lib/email';

// ─────────────────────────────────────────────────────────────────────────────
// POST /api/payment/verify
// Called by client after Razorpay one-time checkout (topup or plan).
// 1. Verifies HMAC-SHA256 signature — prevents fake payment injection.
// 2. Idempotency check — prevents double-apply if called twice.
// 3. Upgrades plan OR adds topup credits.
// 4. Sends confirmation email.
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
    const { razorpay_payment_id, razorpay_order_id, razorpay_signature, plan, credits, amount } = body;

    if (!razorpay_payment_id || !razorpay_order_id || !razorpay_signature || !plan) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    // ── Signature verification ────────────────────────────────────────────────
    const valid = verifyPaymentSignature(razorpay_order_id, razorpay_payment_id, razorpay_signature);
    if (!valid) {
      console.error('[Verify] Invalid signature', { razorpay_order_id, razorpay_payment_id });
      return NextResponse.json({ error: 'Invalid payment signature — payment rejected' }, { status: 400 });
    }

    const admin = createAdminClient();

    // ── Idempotency check — don't apply twice ─────────────────────────────────
    const { data: existing } = await admin
      .from('payments')
      .select('id, status')
      .eq('razorpay_order_id', razorpay_order_id)
      .eq('status', 'captured')
      .single();

    if (existing) {
      // Already processed — return success but don't re-apply
      console.log('[Verify] Already processed order:', razorpay_order_id);
      const planLabel = plan === 'topup'
        ? `${credits} credits already applied`
        : `${plan.charAt(0).toUpperCase() + plan.slice(1)} plan already active`;
      return NextResponse.json({ success: true, message: planLabel });
    }

    // ── Persist payment record ────────────────────────────────────────────────
    try {
      await admin.from('payments').upsert({
        user_id:             user.id,
        razorpay_order_id,
        razorpay_payment_id,
        plan,
        amount,           // paise (correct value from Razorpay)
        credits:          credits ?? null,
        status:           'captured',
      }, { onConflict: 'razorpay_order_id' });
    } catch (e: unknown) {
      console.warn('[Verify] payments upsert:', e instanceof Error ? e.message : e);
    }

    // ── Apply entitlement ─────────────────────────────────────────────────────
    if (plan === 'topup') {
      const { data: profile } = await admin
        .from('profiles')
        .select('ai_credits_limit')
        .eq('id', user.id)
        .single();

      const newLimit = (profile?.ai_credits_limit ?? 10000) + (credits ?? 0);
      await admin.from('profiles')
        .update({ ai_credits_limit: newLimit })
        .eq('id', user.id);

      return NextResponse.json({
        success: true,
        message: `✅ ${credits?.toLocaleString()} AI credits added to your account!`,
      });
    }

    // Subscription plan — reset credits to fresh monthly allocation
    const { error: upgradeErr } = await admin.from('profiles')
      .update({
        plan,
        ai_credits_used:  0,
        ai_credits_limit: PLAN_LIMITS[plan] ?? 100,
      })
      .eq('id', user.id);

    if (upgradeErr) {
      console.error('[Verify] plan upgrade failed:', upgradeErr);
      return NextResponse.json({ error: 'Payment verified but plan upgrade failed — contact support' }, { status: 500 });
    }

    // ── Send confirmation email (fire-and-forget) ─────────────────────────────
    try {
      const { data: profile } = await admin
        .from('profiles').select('name').eq('id', user.id).single();
      const amountINR = plan === 'premium' ? 299 : 149;
      sendPaymentSuccessEmail({
        to:     user.email ?? '',
        name:   profile?.name ?? '',
        plan:   plan as 'pro' | 'premium',
        amount: amountINR,
      });
    } catch { /* non-critical */ }

    const planLabel = plan === 'premium' ? 'Gold' : 'Pro';
    return NextResponse.json({
      success: true,
      message: `🎉 ${planLabel} plan activated! You now have ${PLAN_LIMITS[plan]?.toLocaleString()} AI credits.`,
    });

  } catch (err) {
    console.error('[Verify]', err);
    return NextResponse.json({ error: 'Payment verification failed' }, { status: 500 });
  }
}
