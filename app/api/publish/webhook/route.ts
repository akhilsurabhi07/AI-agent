// Razorpay webhook — backup payment confirmation
// Configure the webhook URL in Razorpay Dashboard → Settings → Webhooks
// Set secret = RAZORPAY_WEBHOOK_SECRET
// Events to subscribe: payment.captured

import { NextResponse } from "next/server";
import crypto from "crypto";
import { activatePortfolio, generateSlug } from "@/lib/portfolio-store";
import { PUBLISH_CONFIG } from "@/lib/publish-config";

export async function POST(req: Request) {
  const rawBody = await req.text();
  const signature = req.headers.get("x-razorpay-signature") ?? "";

  const expected = crypto
    .createHmac("sha256", process.env.RAZORPAY_WEBHOOK_SECRET!)
    .update(rawBody)
    .digest("hex");

  if (expected !== signature) {
    return NextResponse.json({ error: "Invalid webhook signature" }, { status: 401 });
  }

  const event = JSON.parse(rawBody);
  if (event.event === "payment.captured") {
    const payment = event.payload.payment.entity;
    const orderId   = payment.order_id as string;
    const paymentId = payment.id as string;

    const slug = generateSlug();
    await activatePortfolio(orderId, paymentId, slug);

    const publicUrl = `${PUBLISH_CONFIG.appUrl}/p/${slug}`;
    console.log("[webhook] Portfolio published:", publicUrl);
  }

  return NextResponse.json({ received: true });
}
