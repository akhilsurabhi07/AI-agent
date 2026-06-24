import { NextResponse } from 'next/server';
import { groqJSON } from '@/lib/groqAgent';
import { planAllows } from '@/lib/plans';

export const runtime = 'nodejs';

function addCorsHeaders(res: NextResponse, origin: string | null) {
  const isExt = origin?.startsWith('chrome-extension://');
  res.headers.set('Access-Control-Allow-Origin', isExt && origin ? origin : '*');
  res.headers.set('Access-Control-Allow-Credentials', 'true');
  return res;
}

export async function OPTIONS(req: Request) {
  const origin = req.headers.get('origin');
  const isExt = origin?.startsWith('chrome-extension://');
  return new NextResponse(null, {
    status: 204,
    headers: {
      'Access-Control-Allow-Origin': isExt && origin ? origin : '*',
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization',
      'Access-Control-Allow-Credentials': 'true',
    },
  });
}

export async function POST(req: Request) {
  const origin = req.headers.get('origin');
  const { resume = '', job = {}, plan = 'free' } = await req.json().catch(() => ({}));

  // Server-side gate: tailoring is a Pro+ feature.
  if (!planAllows(plan as string, 'tailor')) {
    return addCorsHeaders(NextResponse.json({ error: 'UPGRADE_REQUIRED', feature: 'tailor' }, { status: 402 }), origin);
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
${(resume as string).slice(0, 8000)}`,
      { temperature: 0.4 }
    );
    return addCorsHeaders(NextResponse.json({
      tailored: out.tailored || resume,
      changes: Array.isArray(out.changes) ? (out.changes as string[]).slice(0, 4) : [],
      gaps: Array.isArray(out.gaps) ? (out.gaps as string[]).slice(0, 3) : [],
      source: 'groq',
    }), origin);
  } catch (e: unknown) {
    const err = e as { code?: string };
    if (err.code === 'NO_GROQ_KEY') {
      return addCorsHeaders(NextResponse.json({
        tailored: resume,
        changes: ['Demo mode: connect a Groq key to generate a real tailored resume.'],
        gaps: [],
        source: 'demo',
      }), origin);
    }
    return addCorsHeaders(NextResponse.json({ error: 'TAILOR_FAILED', detail: String(e).slice(0, 200) }, { status: 500 }), origin);
  }
}
