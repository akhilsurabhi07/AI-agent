import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

const ADMIN_EMAIL = 'harshavarun872@gmail.com';

// GET /api/admin/diagnostics — checks all Razorpay config is correct
export async function GET(req: NextRequest) {
  const token = (req.headers.get('authorization') ?? '').replace('Bearer ', '');
  if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { data: { user }, error } = await supabase.auth.getUser(token);
  if (error || !user || user.email !== ADMIN_EMAIL) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const keyId     = process.env.RAZORPAY_KEY_ID ?? '';
  const keySecret = process.env.RAZORPAY_KEY_SECRET ?? '';
  const pubKeyId  = process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID ?? '';
  const wSecret   = process.env.RAZORPAY_WEBHOOK_SECRET ?? '';
  const appUrl    = process.env.NEXT_PUBLIC_APP_URL ?? '';

  const isLive    = keyId.startsWith('rzp_live_');
  const keysMatch = keyId === pubKeyId;

  // Test Razorpay API connectivity
  let razorpayLive = false;
  let razorpayError = '';
  try {
    const resp = await fetch('https://api.razorpay.com/v1/orders?count=1', {
      headers: {
        Authorization: `Basic ${Buffer.from(`${keyId}:${keySecret}`).toString('base64')}`,
      },
    });
    razorpayLive = resp.ok || resp.status === 200;
    if (!resp.ok) {
      const body = await resp.json();
      razorpayError = body?.error?.description ?? `HTTP ${resp.status}`;
    }
  } catch (e: any) {
    razorpayError = e.message;
  }

  const webhookUrl = `${appUrl}/api/webhooks/razorpay`;

  return NextResponse.json({
    razorpayKeyId:     keyId ? keyId.slice(0, 20) + '...' : '❌ MISSING',
    razorpayKeySecret: keySecret ? '✅ Set (' + keySecret.length + ' chars)' : '❌ MISSING',
    publicKeyId:       pubKeyId ? pubKeyId.slice(0, 20) + '...' : '❌ MISSING',
    webhookSecret:     wSecret ? '✅ Set (' + wSecret.length + ' chars)' : '❌ MISSING',
    appUrl:            appUrl || '❌ MISSING',
    webhookUrl,
    isLiveMode:        isLive,
    keysMatch,
    razorpayReachable: razorpayLive,
    razorpayError:     razorpayError || null,
    checks: {
      'Key ID set':            !!keyId,
      'Key Secret set':        !!keySecret,
      'Public Key set':        !!pubKeyId,
      'Webhook Secret set':    !!wSecret,
      'App URL set':           !!appUrl,
      'Using LIVE keys':       isLive,
      'Key IDs match':         keysMatch,
      'Razorpay API reachable': razorpayLive,
    },
  });
}
