// ─── Publish pricing config ───────────────────────────────────────────────────
// All values are driven by environment variables so this module can be dropped
// into your main website and configured independently.
//
// Required env vars (add to .env.local):
//   RAZORPAY_KEY_ID          – from Razorpay dashboard
//   RAZORPAY_KEY_SECRET      – from Razorpay dashboard
//   RAZORPAY_WEBHOOK_SECRET  – from Razorpay dashboard → Webhooks
//   NEXT_PUBLIC_RAZORPAY_KEY_ID  – same as KEY_ID (needs to be public for client)
//
// Optional env vars (defaults shown):
//   PUBLISH_PRICE_PAISE      – price in paise  (default: 99900 = ₹999)
//   PUBLISH_CURRENCY         – currency code   (default: INR)
//   PUBLISH_PRICE_DISPLAY    – display string  (default: ₹999)
//   PUBLISH_PRICE_LABEL      – billing label   (default: one-time)
//   PUBLISH_PRODUCT_NAME     – product name    (default: Portfolio Publish)
//   NEXT_PUBLIC_APP_URL      – your site URL   (default: http://localhost:3000)

export const PUBLISH_CONFIG = {
  price: {
    amountPaise: parseInt(process.env.PUBLISH_PRICE_PAISE ?? "99900"),
    currency:    process.env.PUBLISH_CURRENCY         ?? "INR",
    display:     process.env.PUBLISH_PRICE_DISPLAY    ?? "₹999",
    label:       process.env.PUBLISH_PRICE_LABEL      ?? "one-time",
  },
  productName:  process.env.PUBLISH_PRODUCT_NAME ?? "Portfolio Publish",
  description:  "Get a permanent public link for your portfolio",
  features: [
    "Permanent shareable URL",
    "All 4 premium templates",
    "Mobile-responsive design",
    "No expiry · no subscription",
    "Instant activation",
  ],
  appUrl: process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000",
} as const;
