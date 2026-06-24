import Razorpay from 'razorpay';
import crypto from 'crypto';

// ─────────────────────────────────────────────────────────────────────────────
// Razorpay server-side lazy singleton
// Instantiated only on first use (not at module load / build time)
// so the build doesn't crash when env vars are absent during static generation.
// ─────────────────────────────────────────────────────────────────────────────
let _razorpay: Razorpay | null = null;

export function getRazorpay(): Razorpay {
  if (!_razorpay) {
    const keyId     = process.env.RAZORPAY_KEY_ID;
    const keySecret = process.env.RAZORPAY_KEY_SECRET;
    if (!keyId || !keySecret) {
      throw new Error('RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET must be set');
    }
    _razorpay = new Razorpay({ key_id: keyId, key_secret: keySecret });
  }
  return _razorpay;
}

// Backwards-compatible proxy so existing `razorpay.orders.create(...)` calls
// still work without changing every import site.
export const razorpay = new Proxy({} as Razorpay, {
  get(_target, prop) {
    return (getRazorpay() as unknown as Record<string | symbol, unknown>)[prop];
  },
});

// ─────────────────────────────────────────────────────────────────────────────
// Plan prices in INR (Razorpay amounts are always in paise = INR × 100)
// ─────────────────────────────────────────────────────────────────────────────
export const PLAN_PRICES_INR: Record<string, number> = {
  pro:       149,
  premium:   299,
  topup_50:   29,
  topup_150:  79,
  topup_500: 199,
};

export const SUBSCRIPTION_PLAN_NAMES: Record<string, string> = {
  pro:     'ReshireAI Pro',
  premium: 'ReshireAI Premium',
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
// Razorpay Plan Management
// Plans are created once and cached in the razorpay_settings table.
// If the table doesn't exist yet, we create a new plan each time (safe — plans
// are never charged directly; subscriptions are charged).
// ─────────────────────────────────────────────────────────────────────────────
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function getOrCreatePlanId(plan: 'pro' | 'premium', admin: any): Promise<string> {
  const cacheKey = `rzp_plan_id_${plan}`;

  // 1. Try to read cached plan ID from Supabase
  try {
    const { data } = await admin
      .from('razorpay_settings')
      .select('value')
      .eq('key', cacheKey)
      .single();
    if (data?.value) return data.value as string;
  } catch {
    // Table may not exist yet — fall through to create
  }

  // 2. Create a new Razorpay plan
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const rzpPlan = await (razorpay as any).plans.create({
    period:   'monthly',
    interval: 1,
    item: {
      name:        SUBSCRIPTION_PLAN_NAMES[plan],
      amount:      toPaise(PLAN_PRICES_INR[plan]),
      currency:    'INR',
      description: `${SUBSCRIPTION_PLAN_NAMES[plan]} — Monthly Subscription`,
    },
  });

  // 3. Cache the plan ID (silently fail if table doesn't exist)
  try {
    await admin
      .from('razorpay_settings')
      .upsert({ key: cacheKey, value: rzpPlan.id, updated_at: new Date().toISOString() });
  } catch { /* non-critical */ }

  return rzpPlan.id as string;
}

// ─────────────────────────────────────────────────────────────────────────────
// Subscription Payment Signature Verification
// After a successful Razorpay Subscription checkout:
//   razorpay_payment_id, razorpay_subscription_id, razorpay_signature
// Razorpay signs: HMAC-SHA256(paymentId + "|" + subscriptionId, keySecret)
// NOTE: order is payment_id first, then subscription_id (opposite of one-time orders)
// ─────────────────────────────────────────────────────────────────────────────
export function verifySubscriptionSignature(
  paymentId:      string,
  subscriptionId: string,
  signature:      string,
): boolean {
  try {
    const body = `${paymentId}|${subscriptionId}`;
    const expected = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET!)
      .update(body)
      .digest('hex');

    const expectedBuf = Buffer.from(expected,  'hex');
    const receivedBuf = Buffer.from(signature, 'hex');

    if (expectedBuf.length !== receivedBuf.length) return false;
    return crypto.timingSafeEqual(expectedBuf, receivedBuf);
  } catch {
    return false;
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// One-time Payment Signature Verification
// After a successful Razorpay checkout, the client receives three values:
//   razorpay_order_id, razorpay_payment_id, razorpay_signature
// Razorpay signs: HMAC-SHA256(orderId + "|" + paymentId, keySecret)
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
