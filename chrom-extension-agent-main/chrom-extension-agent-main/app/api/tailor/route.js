import { NextResponse } from "next/server";
import { groqJSON } from "@/lib/groq";
import { planAllows } from "@/lib/plans";

export const runtime = "nodejs";

export async function POST(req) {
  const { resume = "", job = {}, plan = "free" } = await req.json().catch(() => ({}));

  // Server-side gate: tailoring is a Pro+ feature.
  if (!planAllows(plan, "tailor")) {
    return NextResponse.json({ error: "UPGRADE_REQUIRED", feature: "tailor" }, { status: 402 });
  }

  try {
    const out = await groqJSON(
      `You tailor a resume to a specific job. STRICT RULES:
- Never invent skills, employers, titles, dates, or achievements.
- Only reorder, reword, and re-emphasise what the candidate already has.
- If the job needs something the candidate lacks, do NOT add it. List it under "gaps".
Return JSON: {"tailored": "full tailored resume text", "changes": ["what you changed, max 4"], "gaps": ["honest gaps, max 3"]}`,
      `JOB: ${JSON.stringify(job)}

ORIGINAL RESUME:
${resume.slice(0, 8000)}`,
      { temperature: 0.4 }
    );
    return NextResponse.json({
      tailored: out.tailored || resume,
      changes: Array.isArray(out.changes) ? out.changes.slice(0, 4) : [],
      gaps: Array.isArray(out.gaps) ? out.gaps.slice(0, 3) : [],
      source: "groq",
    });
  } catch (e) {
    if (e.code === "NO_GROQ_KEY") {
      return NextResponse.json({
        tailored: resume,
        changes: ["Demo mode: connect a Groq key to generate a real tailored resume."],
        gaps: [],
        source: "demo",
      });
    }
    return NextResponse.json({ error: "TAILOR_FAILED", detail: String(e).slice(0, 200) }, { status: 500 });
  }
}
