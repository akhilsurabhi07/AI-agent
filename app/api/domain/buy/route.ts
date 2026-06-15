import { NextRequest, NextResponse } from 'next/server';
import { razorpay, toPaise } from '@/lib/razorpay';
import { supabase } from '@/lib/supabase';

const TLD_PRICES: Record<string, number> = {
  com: 899,
  in: 499,
  net: 799,
};

export async function POST(req: NextRequest) {
  try {
    // ── Auth ──────────────────────────────────────────────────────────────────
    const token = (req.headers.get('authorization') ?? '').replace('Bearer ', '');
    if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const { data: { user }, error: authErr } = await supabase.auth.getUser(token);
    if (authErr || !user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    // ── Input validation ──────────────────────────────────────────────────────
    const { domainName, portfolioId } = await req.json();

    if (!domainName || !portfolioId) {
      return NextResponse.json({ error: 'domainName and portfolioId are required' }, { status: 400 });
    }

    const tld = domainName.split('.').pop()?.toLowerCase();
    if (!tld || !TLD_PRICES[tld]) {
      return NextResponse.json({ error: `Unsupported TLD extension: .${tld || ''}` }, { status: 400 });
    }

    const amountINR = TLD_PRICES[tld];

    // ── Create Razorpay order ─────────────────────────────────────────────────
    const order = await razorpay.orders.create({
      amount: toPaise(amountINR),
      currency: 'INR',
      receipt: `rcpt_dom_${portfolioId.slice(0, 8)}_${Date.now()}`,
      notes: {
        userId: user.id,
        userEmail: user.email ?? '',
        portfolioId,
        domainName: domainName.toLowerCase().trim(),
        type: 'domain_purchase',
      },
    });

    return NextResponse.json({
      orderId: order.id,
      amount: order.amount, // paise
      currency: order.currency,
      keyId: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
    });
  } catch (err: any) {
    console.error('[Buy Domain Order Error]:', err);
    return NextResponse.json({ error: 'Failed to create buy order' }, { status: 500 });
  }
}
