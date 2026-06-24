import { NextResponse } from "next/server";
import Razorpay from "razorpay";
import { PUBLISH_CONFIG } from "@/lib/publish-config";
import { savePending } from "@/lib/portfolio-store";
import type { ResumeData, TemplateId } from "@/lib/types";

let razorpayInstance: Razorpay | null = null;
function getRazorpay() {
  if (!razorpayInstance) {
    razorpayInstance = new Razorpay({
      key_id:     process.env.RAZORPAY_KEY_ID || "mock_key",
      key_secret: process.env.RAZORPAY_KEY_SECRET || "mock_secret",
    });
  }
  return razorpayInstance;
}

export async function POST(req: Request) {
  try {
    const body = await req.json() as { data: ResumeData; templateId: TemplateId };
    if (!body.data || !body.templateId) {
      return NextResponse.json({ error: "Missing portfolio data" }, { status: 400 });
    }

    const order = await getRazorpay().orders.create({
      amount:   PUBLISH_CONFIG.price.amountPaise,
      currency: PUBLISH_CONFIG.price.currency,
      receipt:  `pf_${Date.now()}`,
    });

    await savePending({
      orderId:    order.id,
      data:       body.data,
      templateId: body.templateId,
      createdAt:  Date.now(),
    });

    return NextResponse.json({
      orderId:   order.id,
      amount:    order.amount,
      currency:  order.currency,
      keyId:     process.env.RAZORPAY_KEY_ID,
    });
  } catch (err) {
    console.error("[publish/order]", err);
    return NextResponse.json({ error: "Failed to create order" }, { status: 500 });
  }
}
