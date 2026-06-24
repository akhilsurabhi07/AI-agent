import { NextResponse } from 'next/server';
import { groqJSON } from '@/lib/groqAgent';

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

// Deterministic demo scorer: keyword overlap between resume text and job requirements.
function demoScore(resume = '', job: { requirements?: string[] } = {}) {
  const text = (resume || '').toLowerCase();
  const reqs = job.requirements || [];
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

export async function POST(req: Request) {
  const { resume = '', profile = {}, job = {} } = await req.json().catch(() => ({}));

  try {
    const out = await groqJSON(
      `You are an ATS-style fit scorer. Compare a candidate to a job and return JSON:
{"score": 0-100, "reasons": ["short, specific, max 3"], "missing": ["gaps, max 3"]}
Score honestly. "reasons" cite real overlaps; "missing" names true gaps. No fabrication.`,
      `CANDIDATE RESUME:
${(resume as string).slice(0, 6000)}

PROFILE: ${JSON.stringify(profile)}

JOB: ${JSON.stringify(job)}`,
      { temperature: 0.2 }
    );
    const score = Math.max(0, Math.min(100, Math.round((out.score as number) ?? 60)));
    const origin = req.headers.get('origin');
    return addCorsHeaders(NextResponse.json({
      score,
      reasons: Array.isArray(out.reasons) ? (out.reasons as string[]).slice(0, 3) : [],
      missing: Array.isArray(out.missing) ? (out.missing as string[]).slice(0, 3) : [],
      source: 'groq',
    }), origin);
  } catch (e: unknown) {
    const origin = req.headers.get('origin');
    const err = e as { code?: string };
    return addCorsHeaders(NextResponse.json({ ...demoScore(resume as string, job as { requirements?: string[] }), source: err.code === 'NO_GROQ_KEY' ? 'demo' : 'fallback' }), origin);
  }
}
