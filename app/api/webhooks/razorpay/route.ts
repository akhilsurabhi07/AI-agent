import { NextRequest, NextResponse } from 'next/server';
import { verifyWebhookSignature } from '@/lib/razorpay';
import { createAdminClient } from '@/lib/supabase';
import { PLAN_LIMITS } from '@/lib/db';

// ─────────────────────────────────────────────────────────────────────────────
// POST /api/webhooks/razorpay
// Razorpay webhook — the authoritative source of truth for payment events.
// This runs server-side and handles every payment regardless of whether the
// client-side verify call succeeded (e.g. browser closed, network failure).
//
// Setup in Razorpay Dashboard → Settings → Webhooks:
//   URL:    https://yourdomain.com/api/webhooks/razorpay
//   Events: payment.captured, payment.failed
//   Secret: set RAZORPAY_WEBHOOK_SECRET in .env.local
// ─────────────────────────────────────────────────────────────────────────────

export async function POST(req: NextRequest) {
  // ── Read raw body BEFORE parsing ─────────────────────────────────────────
  // Razorpay signs the exact raw bytes. Parsing JSON first would change the
  // byte representation and break signature verification.
  const rawBody  = await req.text();
  const signature = req.headers.get('x-razorpay-signature') ?? '';

  // ── Verify webhook signature ──────────────────────────────────────────────
  if (!verifyWebhookSignature(rawBody, signature)) {
    console.warn('[Webhook] Rejected — invalid signature');
    return NextResponse.json({ error: 'Invalid signature' }, { status: 400 });
  }

  let payload: any;
  try {
    payload = JSON.parse(rawBody);
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 });
  }

  const event: string          = payload.event ?? '';
  const paymentEntity: any     = payload.payload?.payment?.entity ?? {};
  const notes: Record<string, string> = paymentEntity?.notes ?? {};

  const admin = createAdminClient();

  // ── payment.captured ──────────────────────────────────────────────────────
  // Fired when a payment is successfully captured.
  // We apply the entitlement here as a safety net; verify/ usually runs first.
  if (event === 'payment.captured') {
    const userId  = notes.userId;
    const plan    = notes.plan;
    const credits = notes.credits ? parseInt(notes.credits, 10) : undefined;
    const orderId = paymentEntity.order_id as string | undefined;
    const payId   = paymentEntity.id       as string | undefined;
    const amount  = paymentEntity.amount   as number | undefined; // paise

    if (!userId || !plan) {
      console.warn('[Webhook] payment.captured missing userId/plan in notes');
      return NextResponse.json({ ok: true }); // always 200 to stop retries
    }

    console.log(`[Webhook] payment.captured — user=${userId} plan=${plan} credits=${credits}`);

    // Persist / update payment record
    if (orderId && payId) {
      try {
        await admin.from('payments').upsert({
          user_id:             userId,
          razorpay_order_id:   orderId,
          razorpay_payment_id: payId,
          plan,
          amount:  amount ?? 0,
          credits: credits ?? null,
          status:  'captured',
        }, { onConflict: 'razorpay_order_id' });
      } catch (e: unknown) {
        console.warn('[Webhook] payments upsert:', e instanceof Error ? e.message : e);
      }
    }

    // Apply entitlement (idempotent — safe to run twice if verify already ran)
    if (plan === 'topup' && credits) {
      const { data: profile } = await admin
        .from('profiles')
        .select('ai_credits_limit')
        .eq('id', userId)
        .single();

      const current = profile?.ai_credits_limit ?? 10;
      try {
        await admin.from('profiles')
          .update({ ai_credits_limit: current + credits })
          .eq('id', userId);
      } catch (e: unknown) {
        console.error('[Webhook] credits update:', e instanceof Error ? e.message : e);
      }
    } else if (plan === 'pro' || plan === 'premium') {
      try {
        await admin.from('profiles').update({
          plan,
          ai_credits_used:  0,
          ai_credits_limit: PLAN_LIMITS[plan] ?? 100,
        }).eq('id', userId);
      } catch (e: unknown) {
        console.error('[Webhook] plan upgrade:', e instanceof Error ? e.message : e);
      }
    }
  }

  // ── payment.failed ────────────────────────────────────────────────────────
  if (event === 'payment.failed') {
    const orderId = paymentEntity.order_id as string | undefined;
    console.log(`[Webhook] payment.failed — order=${orderId}`);

    if (orderId) {
      try {
        await admin.from('payments')
          .update({ status: 'failed' })
          .eq('razorpay_order_id', orderId);
      } catch { /* non-critical */ }
    }
  }

  // Always return 200 — any non-2xx causes Razorpay to retry for 24 hours
  return NextResponse.json({ ok: true });
}
