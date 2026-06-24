import { NextResponse } from "next/server";
import { groqJSON } from "@/lib/groq";

export const runtime = "nodejs";

// Seeded jobs so the app is fully clickable in demo mode (no Groq key).
// Replace this with an adapter to your real listings feed (see README).
const SEED = [
  { id: "j1", title: "Senior React Developer", company: "Flipkart", location: "Bengaluru", remote: false,
    summary: "Build customer-facing storefront features at scale.",
    requirements: ["5+ yrs React", "TypeScript", "Performance tuning", "REST/GraphQL"],
    source: "reshire", applyUrl: null },
  { id: "j2", title: "Frontend Engineer", company: "Razorpay", location: "Remote", remote: true,
    summary: "Own dashboard surfaces for the payments platform.",
    requirements: ["3+ yrs React", "Design systems", "Testing", "Accessibility"],
    source: "reshire", applyUrl: null },
  { id: "j3", title: "Full Stack Developer", company: "Zoho", location: "Chennai", remote: false,
    summary: "Ship features across Node services and React clients.",
    requirements: ["Node.js", "React", "SQL", "2+ yrs experience"],
    source: "reshire", applyUrl: null },
  { id: "j4", title: "Product Engineer", company: "Zerodha", location: "Bengaluru", remote: false,
    summary: "Work close to the product on trading tools.",
    requirements: ["JavaScript", "Systems thinking", "4+ yrs experience"],
    source: "reshire", applyUrl: null },
];

export async function POST(req) {
  const { query = "", location = "", profile = {} } = await req.json().catch(() => ({}));

  try {
    const jobs = await groqJSON(
      `You generate realistic Indian job listings as JSON. Return:
{"jobs":[{"id","title","company","location","remote":bool,"summary","requirements":[..],"source":"reshire","applyUrl":null}]}
Return 6 listings. Be realistic, varied across companies and seniority. No extra keys.`,
      `Role/keywords: ${query || "software developer"}
Preferred location: ${location || profile.location || "India"}
Candidate headline: ${profile.headline || "developer"}`
    );
    if (Array.isArray(jobs.jobs) && jobs.jobs.length) {
      return NextResponse.json({ jobs: jobs.jobs, source: "groq" });
    }
    return NextResponse.json({ jobs: SEED, source: "seed" });
  } catch (e) {
    // No key or upstream error -> demo data, app stays usable.
    return NextResponse.json({ jobs: SEED, source: e.code === "NO_GROQ_KEY" ? "demo" : "fallback" });
  }
}
