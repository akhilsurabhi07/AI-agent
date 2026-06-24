import { NextRequest, NextResponse } from 'next/server';
import { verifyWebhookSignature } from '@/lib/razorpay';
import { createAdminClient } from '@/lib/supabase';
import { PLAN_LIMITS } from '@/lib/db';
import { sendMonthlyRenewalEmail } from '@/lib/email';

// ─────────────────────────────────────────────────────────────────────────────
// POST /api/webhooks/razorpay
// Authoritative source of truth for all Razorpay payment and subscription events.
// Handles one-time payments AND monthly subscription renewals.
//
// Setup in Razorpay Dashboard → Settings → Webhooks:
//   URL:    https://ReshireAI-ivory-beta.vercel.app/api/webhooks/razorpay
//   Events: payment.captured, payment.failed,
//           subscription.charged, subscription.cancelled,
//           subscription.halted,  subscription.completed
//   Secret: RAZORPAY_WEBHOOK_SECRET (must match your Vercel env var exactly)
// ─────────────────────────────────────────────────────────────────────────────

export async function POST(req: NextRequest) {
  // Read raw body BEFORE parsing — Razorpay signs the exact raw bytes
  const rawBody  = await req.text();
  const signature = req.headers.get('x-razorpay-signature') ?? '';

  if (!verifyWebhookSignature(rawBody, signature)) {
    console.warn('[Webhook] Rejected — invalid signature');
    return NextResponse.json({ error: 'Invalid signature' }, { status: 400 });
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  let payload: any;
  try {
    payload = JSON.parse(rawBody);
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 });
  }

  const event: string = payload.event ?? '';
  const admin = createAdminClient();

  // ── payment.captured ──────────────────────────────────────────────────────
  // Fired for ALL one-time payments (pro, premium, topup).
  if (event === 'payment.captured') {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const paymentEntity: any = payload.payload?.payment?.entity ?? {};
    const notes: Record<string, string> = paymentEntity?.notes ?? {};

    const userId  = notes.userId;
    const plan    = notes.plan;
    const credits = notes.credits ? parseInt(notes.credits, 10) : undefined;
    const orderId = paymentEntity.order_id as string | undefined;
    const payId   = paymentEntity.id       as string | undefined;
    const amount  = paymentEntity.amount   as number | undefined;

    if (!userId || !plan) {
      console.warn('[Webhook] payment.captured — missing userId/plan, skipping');
      return NextResponse.json({ ok: true });
    }

    console.log(`[Webhook] payment.captured — user=${userId} plan=${plan} credits=${credits}`);

    // Record payment
    if (orderId && payId) {
      try {
        await admin.from('payments').upsert({
          user_id:             userId,
          razorpay_order_id:   orderId,
          razorpay_payment_id: payId,
          plan,
          amount: amount ?? 0,
          credits: credits ?? null,
          status: 'captured',
        }, { onConflict: 'razorpay_order_id' });
      } catch (e: unknown) {
        console.warn('[Webhook] payments upsert:', e instanceof Error ? e.message : e);
      }
    }

    // Apply topup credits
    if (plan === 'topup' && credits) {
      const { data: profile } = await admin
        .from('profiles')
        .select('ai_credits_limit')
        .eq('id', userId)
        .single();

      try {
        await admin.from('profiles')
          .update({ ai_credits_limit: (profile?.ai_credits_limit ?? 10000) + credits })
          .eq('id', userId);
        console.log(`[Webhook] topup ${credits} tokens added for user=${userId}`);
      } catch (e: unknown) {
        console.error('[Webhook] credits update:', e instanceof Error ? e.message : e);
      }
    }

    // Apply Pro or Premium plan upgrade
    if (plan === 'pro' || plan === 'premium') {
      try {
        await admin.from('profiles').upsert({
          id:               userId,
          plan,
          ai_credits_used:  0,
          ai_credits_limit: PLAN_LIMITS[plan] ?? 100,
        }, { onConflict: 'id' });
        console.log(`[Webhook] plan upgraded to ${plan} for user=${userId}`);
      } catch (e: unknown) {
        console.error('[Webhook] plan upgrade:', e instanceof Error ? e.message : e);
      }
    }
  }

  // ── payment.failed ────────────────────────────────────────────────────────
  if (event === 'payment.failed') {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const paymentEntity: any = payload.payload?.payment?.entity ?? {};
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

  // ── subscription.charged ──────────────────────────────────────────────────
  // Fires every month when Razorpay successfully charges the subscriber.
  // This is the auto-renewal event — keep the user's plan active.
  if (event === 'subscription.charged') {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const subEntity: any     = payload.payload?.subscription?.entity ?? {};
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const paymentEntity: any = payload.payload?.payment?.entity ?? {};

    const subscriptionId = subEntity.id        as string | undefined;
    const paymentId      = paymentEntity.id    as string | undefined;
    const notes: Record<string, string> = subEntity.notes ?? {};
    const userId = notes.userId;
    const plan   = notes.plan;

    if (!userId || !plan) {
      console.warn('[Webhook] subscription.charged — missing userId/plan in notes');
      return NextResponse.json({ ok: true });
    }

    console.log(`[Webhook] subscription.charged — user=${userId} plan=${plan} sub=${subscriptionId}`);

    // Record payment
    if (subscriptionId && paymentId) {
      try {
        await admin.from('payments').upsert({
          user_id:                  userId,
          razorpay_order_id:        subscriptionId,
          razorpay_payment_id:      paymentId,
          razorpay_subscription_id: subscriptionId,
          plan,
          amount:                   paymentEntity.amount ?? 0,
          status:                   'captured',
        }, { onConflict: 'razorpay_order_id' });
      } catch (e: unknown) {
        console.warn('[Webhook] subscription payment record:', e instanceof Error ? e.message : e);
      }
    }

    // Renew: reset monthly credits, ensure plan is active
    try {
      await admin.from('profiles').upsert({
        id:               userId,
        plan,
        ai_credits_used:  0,
        ai_credits_limit: PLAN_LIMITS[plan] ?? 100,
      }, { onConflict: 'id' });
    } catch (e: unknown) {
      console.error('[Webhook] subscription renewal core:', e instanceof Error ? e.message : e);
    }

    try {
      await admin.from('profiles').update({
        subscription_id:     subscriptionId,
        subscription_status: 'active',
      }).eq('id', userId);
    } catch { /* migration columns not present yet */ }

    // Send monthly renewal email (fire-and-forget)
    try {
      const { data: profile } = await admin
        .from('profiles').select('name').eq('id', userId).single();
      // Get user email from Supabase auth
      const { data: { user } } = await admin.auth.admin.getUserById(userId);
      if (user?.email) {
        sendMonthlyRenewalEmail({
          to:   user.email,
          name: profile?.name ?? '',
          plan: plan as 'pro' | 'premium',
        });
      }
    } catch { /* non-critical */ }
  }

  // ── subscription.cancelled ────────────────────────────────────────────────
  // User cancelled their subscription — downgrade to free at period end.
  if (event === 'subscription.cancelled') {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const subEntity: any = payload.payload?.subscription?.entity ?? {};
    const subscriptionId = subEntity.id as string | undefined;
    const notes: Record<string, string> = subEntity.notes ?? {};
    const userId = notes.userId;

    console.log(`[Webhook] subscription.cancelled — user=${userId} sub=${subscriptionId}`);

    if (userId) {
      try {
        await admin.from('profiles').update({
          plan:             'free',
          ai_credits_limit: PLAN_LIMITS['free'],
        }).eq('id', userId);
      } catch (e: unknown) {
        console.error('[Webhook] subscription cancel downgrade:', e instanceof Error ? e.message : e);
      }
      try {
        await admin.from('profiles').update({ subscription_status: 'cancelled' }).eq('id', userId);
      } catch { /* migration columns not present yet */ }
    }
  }

  // ── subscription.halted ───────────────────────────────────────────────────
  // Razorpay tried to charge 3 times and all failed — subscription suspended.
  // Downgrade to free until the user updates their payment method.
  if (event === 'subscription.halted') {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const subEntity: any = payload.payload?.subscription?.entity ?? {};
    const subscriptionId = subEntity.id as string | undefined;
    const notes: Record<string, string> = subEntity.notes ?? {};
    const userId = notes.userId;

    console.log(`[Webhook] subscription.halted — user=${userId} sub=${subscriptionId}`);

    if (userId) {
      try {
        await admin.from('profiles').update({
          plan:             'free',
          ai_credits_limit: PLAN_LIMITS['free'],
        }).eq('id', userId);
      } catch (e: unknown) {
        console.error('[Webhook] subscription halt downgrade:', e instanceof Error ? e.message : e);
      }
      try {
        await admin.from('profiles').update({ subscription_status: 'halted' }).eq('id', userId);
      } catch { /* migration columns not present yet */ }
    }
  }

  // ── subscription.completed ────────────────────────────────────────────────
  // All billing cycles exhausted (won't happen with total_count=1200, but handle gracefully)
  if (event === 'subscription.completed') {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const subEntity: any = payload.payload?.subscription?.entity ?? {};
    const notes: Record<string, string> = subEntity.notes ?? {};
    const userId = notes.userId;

    if (userId) {
      try {
        await admin.from('profiles').update({
          plan:             'free',
          ai_credits_limit: PLAN_LIMITS['free'],
        }).eq('id', userId);
      } catch { /* non-critical */ }
      try {
        await admin.from('profiles').update({ subscription_status: 'completed' }).eq('id', userId);
      } catch { /* migration columns not present yet */ }
    }
  }

  // Always return 200 — any non-2xx causes Razorpay to retry for 24 hours
  return NextResponse.json({ ok: true });
}
