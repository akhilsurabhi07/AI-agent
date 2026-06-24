import { NextResponse } from "next/server";
import { groqJSON } from "@/lib/groq";

export const runtime = "nodejs";

// Deterministic demo scorer: keyword overlap between resume text and the
// job's requirements. Good enough to make the UI real without a key.
function demoScore(resume = "", job = {}) {
  const text = (resume || "").toLowerCase();
  const reqs = (job.requirements || []);
  const hits = reqs.filter((r) => {
    const token = String(r).toLowerCase().split(/[^a-z0-9+.#]+/).filter(Boolean)[0] || r;
    return text.includes(String(token).toLowerCase());
  });
  const score = reqs.length ? Math.round((hits.length / reqs.length) * 100) : 60;
  const clamped = Math.max(35, Math.min(98, score || 60));
  const missing = reqs.filter((r) => !hits.includes(r));
  return {
    score: clamped,
    reasons: hits.slice(0, 3).map((h) => `Matches requirement: ${h}`),
    missing: missing.slice(0, 3),
  };
}

export async function POST(req) {
  const { resume = "", profile = {}, job = {} } = await req.json().catch(() => ({}));

  try {
    const out = await groqJSON(
      `You are an ATS-style fit scorer. Compare a candidate to a job and return JSON:
{"score": 0-100, "reasons": ["short, specific, max 3"], "missing": ["gaps, max 3"]}
Score honestly. "reasons" cite real overlaps; "missing" names true gaps. No fabrication.`,
      `CANDIDATE RESUME:
${resume.slice(0, 6000)}

PROFILE: ${JSON.stringify(profile)}

JOB: ${JSON.stringify(job)}`,
      { temperature: 0.2 }
    );
    const score = Math.max(0, Math.min(100, Math.round(out.score ?? 60)));
    return NextResponse.json({
      score,
      reasons: Array.isArray(out.reasons) ? out.reasons.slice(0, 3) : [],
      missing: Array.isArray(out.missing) ? out.missing.slice(0, 3) : [],
      source: "groq",
    });
  } catch (e) {
    return NextResponse.json({ ...demoScore(resume, job), source: e.code === "NO_GROQ_KEY" ? "demo" : "fallback" });
  }
}
