import { NextResponse } from "next/server";
import { PLANS } from "@/lib/plans";

export const runtime = "nodejs";

// HOW TO CONNECT THIS TO YOUR WEBSITE
// -----------------------------------
// Your main site (reshire.in) already knows who is signed in and what they pay
// for. The flow:
//   1. User signs in on reshire.in. Your site mints a short-lived signed token
//      (JWT) containing { userId, plan: "free" | "pro" | "gold", exp }.
//   2. The web app / extension sends that token here.
//   3. This route verifies the signature with RESHIRE_PLAN_SECRET and returns
//      the trusted plan. The browser's claimed plan is never trusted directly.
//
// Below is a deliberately simple stub so the app runs today. Replace verifyToken
// with real JWT verification (e.g. `jose`) against your shared secret.

function verifyToken(token) {
  // TODO: replace with real signature verification against RESHIRE_PLAN_SECRET.
  // Stub: accept "demo:free" | "demo:pro" | "demo:gold".
  if (typeof token === "string" && token.startsWith("demo:")) {
    const plan = token.split(":")[1];
    if (PLANS[plan]) return { userId: "demo-user", plan };
  }
  return null;
}

export async function POST(req) {
  const { token } = await req.json().catch(() => ({}));
  const claims = verifyToken(token);
  if (!claims) {
    return NextResponse.json({ plan: "free", verified: false });
  }
  return NextResponse.json({ plan: claims.plan, userId: claims.userId, verified: true });
}
