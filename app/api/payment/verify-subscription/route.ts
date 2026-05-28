import { NextRequest, NextResponse } from 'next/server';
import { verifySubscriptionSignature } from '@/lib/razorpay';
import { supabase, createAdminClient } from '@/lib/supabase';
import { PLAN_LIMITS } from '@/lib/db';
import { sendPaymentSuccessEmail } from '@/lib/email';

// ─────────────────────────────────────────────────────────────────────────────
// POST /api/payment/verify-subscription
// Called by the client immediately after the first subscription payment.
// 1. Verifies the HMAC-SHA256 signature.
// 2. Upgrades the user's plan and stores the subscription_id.
// 3. Persists the payment record.
//
// For subsequent monthly renewals, the webhook at /api/webhooks/razorpay
// handles the subscription.charged event automatically.
// ─────────────────────────────────────────────────────────────────────────────

interface VerifySubBody {
  razorpay_payment_id:      string;
  razorpay_subscription_id: string;
  razorpay_signature:       string;
  plan: 'pro' | 'premium';
}

export async function POST(req: NextRequest) {
  try {
    // ── Auth ──────────────────────────────────────────────────────────────────
    const token = (req.headers.get('authorization') ?? '').replace('Bearer ', '');
    if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const { data: { user }, error: authErr } = await supabase.auth.getUser(token);
    if (authErr || !user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await req.json() as VerifySubBody;
    const {
      razorpay_payment_id,
      razorpay_subscription_id,
      razorpay_signature,
      plan,
    } = body;

    if (!razorpay_payment_id || !razorpay_subscription_id || !razorpay_signature || !plan) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    // ── Signature verification ────────────────────────────────────────────────
    // Razorpay subscription signature: HMAC-SHA256(paymentId + "|" + subscriptionId, keySecret)
    const valid = verifySubscriptionSignature(
      razorpay_payment_id,
      razorpay_subscription_id,
      razorpay_signature,
    );

    if (!valid) {
      console.error('[VerifySub] Invalid signature', { razorpay_subscription_id, razorpay_payment_id });
      return NextResponse.json({ error: 'Invalid payment signature' }, { status: 400 });
    }

    const admin = createAdminClient();

    // ── Persist payment record ────────────────────────────────────────────────
    // Store actual amount in paise (Razorpay standard)
    const planAmountPaise = plan === 'premium' ? 29900 : 7900; // ₹299 or ₹79 → paise
    try {
      await admin.from('payments').upsert({
        user_id:                  user.id,
        razorpay_order_id:        razorpay_subscription_id,
        razorpay_payment_id,
        razorpay_subscription_id,
        plan,
        amount:                   planAmountPaise,
        status:                   'captured',
      }, { onConflict: 'razorpay_order_id' });
    } catch (e: unknown) {
      console.warn('[VerifySub] payments upsert:', e instanceof Error ? e.message : e);
    }

    // ── Upgrade user plan ─────────────────────────────────────────────────────
    // Use upsert so this works even if the profile row doesn't exist yet.
    const { error: upgradeErr } = await admin.from('profiles').upsert({
      id:               user.id,
      plan,
      ai_credits_used:  0,
      ai_credits_limit: PLAN_LIMITS[plan] ?? 100,
    }, { onConflict: 'id' });

    if (upgradeErr) {
      console.error('[VerifySub] Plan upgrade failed:', upgradeErr);
      return NextResponse.json({ error: 'Subscription verification failed' }, { status: 500 });
    }

    // Step 2: Store subscription tracking columns — skip silently if migration hasn't run yet.
    try {
      await admin.from('profiles').update({
        subscription_id:     razorpay_subscription_id,
        subscription_status: 'active',
      }).eq('id', user.id);
    } catch { /* columns not present yet — plan already upgraded above */ }

    // Step 3: Send confirmation email (fire-and-forget, non-blocking)
    const { data: profile } = await admin.from('profiles').select('name').eq('id', user.id).single();
    const amount = plan === 'premium' ? 299 : 79;
    sendPaymentSuccessEmail({
      to:     user.email ?? '',
      name:   profile?.name ?? '',
      plan,
      amount,
    });

    const planName = plan.charAt(0).toUpperCase() + plan.slice(1);
    return NextResponse.json({
      success: true,
      message: `${planName} plan activated! A confirmation email has been sent to ${user.email}.`,
    });
  } catch (err) {
    console.error('[VerifySub]', err);
    return NextResponse.json({ error: 'Subscription verification failed' }, { status: 500 });
  }
}
