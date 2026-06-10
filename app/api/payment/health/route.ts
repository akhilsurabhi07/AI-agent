import { NextResponse } from 'next/server';

export async function GET() {
  return NextResponse.json({
    hasKeyId: !!process.env.RAZORPAY_KEY_ID,
    hasKeySecret: !!process.env.RAZORPAY_KEY_SECRET,
    hasWebhookSecret: !!process.env.RAZORPAY_WEBHOOK_SECRET,
    hasPublicKeyId: !!process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
  });
}
