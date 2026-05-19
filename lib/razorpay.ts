import Razorpay from 'razorpay';
import crypto from 'crypto';

// ─────────────────────────────────────────────────────────────────────────────
// Razorpay server-side instance (Node.js only — never imported in browser code)
// RAZORPAY_KEY_ID / RAZORPAY_KEY_SECRET must be set in .env.local
// ─────────────────────────────────────────────────────────────────────────────
export const razorpay = new Razorpay({
  key_id:     process.env.RAZORPAY_KEY_ID!,
  key_secret: process.env.RAZORPAY_KEY_SECRET!,
});

// ─────────────────────────────────────────────────────────────────────────────
// Plan prices in INR (Razorpay amounts are always in paise = INR × 100)
// ─────────────────────────────────────────────────────────────────────────────
export const PLAN_PRICES_INR: Record<string, number> = {
  pro:        79,
  premium:   299,
  topup_50:   29,
  topup_150:  79,
  topup_500: 199,
};

/** Return INR price for a plan. For topup, pass the credits count as second arg. */
export function getPlanPrice(plan: string, credits?: number): number {
  if (plan === 'topup' && credits) {
    return PLAN_PRICES_INR[`topup_${credits}`] ?? 0;
  }
  return PLAN_PRICES_INR[plan] ?? 0;
}

/** Convert INR → paise (Razorpay always expects paise). */
export function toPaise(inr: number): number {
  return Math.round(inr * 100);
}

// ─────────────────────────────────────────────────────────────────────────────
// Payment Signature Verification
// After a successful Razorpay checkout, the client receives three values:
//   razorpay_order_id, razorpay_payment_id, razorpay_signature
// Razorpay signs: HMAC-SHA256(orderId + "|" + paymentId, keySecret)
// We recompute the expected signature and compare with timing-safe equality
// to prevent timing attacks.
// ─────────────────────────────────────────────────────────────────────────────
export function verifyPaymentSignature(
  orderId:   string,
  paymentId: string,
  signature: string,
): boolean {
  try {
    const body = `${orderId}|${paymentId}`;
    const expected = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET!)
      .update(body)
      .digest('hex');

    const expectedBuf = Buffer.from(expected,   'hex');
    const receivedBuf = Buffer.from(signature,  'hex');

    // timingSafeEqual requires same-length buffers
    if (expectedBuf.length !== receivedBuf.length) return false;
    return crypto.timingSafeEqual(expectedBuf, receivedBuf);
  } catch {
    return false;
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// Webhook Signature Verification
// Razorpay sends X-Razorpay-Signature = HMAC-SHA256(rawBody, webhookSecret)
// IMPORTANT: verify against the raw request body bytes — never parse JSON first.
// ─────────────────────────────────────────────────────────────────────────────
export function verifyWebhookSignature(
  rawBody:   string,
  signature: string,
): boolean {
  try {
    const expected = crypto
      .createHmac('sha256', process.env.RAZORPAY_WEBHOOK_SECRET!)
      .update(rawBody)
      .digest('hex');

    const expectedBuf = Buffer.from(expected,  'hex');
    const receivedBuf = Buffer.from(signature, 'hex');

    if (expectedBuf.length !== receivedBuf.length) return false;
    return crypto.timingSafeEqual(expectedBuf, receivedBuf);
  } catch {
    return false;
  }
}
