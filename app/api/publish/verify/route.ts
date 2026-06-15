import { NextResponse } from "next/server";
import crypto from "crypto";
import { activatePortfolio, generateSlug } from "@/lib/portfolio-store";
import { PUBLISH_CONFIG } from "@/lib/publish-config";

export async function POST(req: Request) {
  try {
    const body = await req.json() as {
      razorpay_order_id:   string;
      razorpay_payment_id: string;
      razorpay_signature:  string;
    };

    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = body;
    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return NextResponse.json({ error: "Missing payment fields" }, { status: 400 });
    }

    // Verify Razorpay signature
    const expected = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET!)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest("hex");

    if (expected !== razorpay_signature) {
      return NextResponse.json({ error: "Invalid payment signature" }, { status: 403 });
    }

    const slug = generateSlug();
    const portfolio = await activatePortfolio(razorpay_order_id, razorpay_payment_id, slug);

    if (!portfolio) {
      return NextResponse.json({ error: "Portfolio data not found — payment recorded" }, { status: 404 });
    }

    const publicUrl = `${PUBLISH_CONFIG.appUrl}/p/${slug}`;
    return NextResponse.json({ slug, publicUrl });
  } catch (err) {
    console.error("[publish/verify]", err);
    return NextResponse.json({ error: "Verification failed" }, { status: 500 });
  }
}
