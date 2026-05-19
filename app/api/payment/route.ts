import { NextRequest, NextResponse } from 'next/server';
import { supabase, createAdminClient } from '@/lib/supabase';
import { PLAN_LIMITS } from '@/lib/db';

const PLAN_PRICES: Record<string, number> = { pro: 79, premium: 299 };

export async function POST(req: NextRequest) {
  try {
    const authHeader = req.headers.get('authorization');
    if (!authHeader) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const token = authHeader.replace('Bearer ', '');
    const { data: { user }, error: authError } = await supabase.auth.getUser(token);
    if (authError || !user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await req.json();
    const { plan, utr, credits } = body as { plan: string; utr: string; credits?: number };

    if (!['pro', 'premium', 'topup'].includes(plan)) {
      return NextResponse.json({ error: 'Invalid plan selected.' }, { status: 400 });
    }
    if (plan === 'topup' && (!credits || credits <= 0)) {
      return NextResponse.json({ error: 'Invalid credits amount.' }, { status: 400 });
    }

    const utrClean = (utr ?? '').trim();
    if (!utrClean || utrClean.length < 4) {
      return NextResponse.json({ error: 'Please enter a valid UTR / Transaction ID.' }, { status: 400 });
    }

    const admin = createAdminClient();
    const amount = plan === 'topup' ? (PLAN_PRICES[`topup_${credits}`] ?? 0) : PLAN_PRICES[plan];

    // ── TEST MODE ─────────────────────────────────────────────────────────────
    // UTR starting with "TEST" instantly upgrades the plan / adds credits.
    const isTest = utrClean.toUpperCase().startsWith('TEST');

    if (isTest) {
      if (plan === 'topup') {
        // Add purchased credits on top of the current limit
        const { data: profile } = await admin
          .from('profiles')
          .select('ai_credits_limit')
          .eq('id', user.id)
          .single();
        const newLimit = (profile?.ai_credits_limit ?? 10) + (credits ?? 0);
        await admin.from('profiles').update({ ai_credits_limit: newLimit }).eq('id', user.id);
        return NextResponse.json({
          success: true, testMode: true, upgraded: true,
          message: `Test payment accepted. ${credits} AI credits have been added to your account.`,
        });
      }

      await admin
        .from('profiles')
        .update({ plan, ai_credits_used: 0, ai_credits_limit: PLAN_LIMITS[plan] })
        .eq('id', user.id);

      return NextResponse.json({
        success: true, testMode: true, upgraded: true,
        message: `Test payment accepted. Your account has been upgraded to ${plan.charAt(0).toUpperCase() + plan.slice(1)}. Credits have been reset.`,
      });
    }

    // ── REAL PAYMENT ──────────────────────────────────────────────────────────
    // Save the payment request; admin manually verifies and upgrades plan.
    try {
      await admin.from('payment_requests').insert({
        user_id: user.id,
        plan,
        amount,
        utr: utrClean,
        user_email: user.email ?? '',
        status: 'pending',
        ...(credits ? { credits } : {}),
      });
    } catch (dbErr) {
      console.warn('[Payment] payment_requests table missing — run supabase-schema.sql:', dbErr);
    }

    const pendingMsg = plan === 'topup'
      ? `Payment submitted! ${credits} credits will be added to your account within 24 hours after we verify UTR ${utrClean}.`
      : `Payment submitted! Your ${plan.charAt(0).toUpperCase() + plan.slice(1)} plan will be activated within 24 hours after we verify UTR ${utrClean}.`;

    return NextResponse.json({ success: true, testMode: false, upgraded: false, message: pendingMsg });

  } catch (err) {
    console.error('[Payment API]', err);
    return NextResponse.json(
      { error: 'Payment submission failed. Please try again.' },
      { status: 500 }
    );
  }
}
