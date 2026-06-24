import { NextResponse } from 'next/server';
import { groqJSON } from '@/lib/groqAgent';

export const runtime = 'nodejs';

// Seeded jobs so the app is fully clickable in demo mode (no Groq key).
const SEED = [
  { id: 'j1', title: 'Senior React Developer', company: 'Flipkart', location: 'Bengaluru', remote: false,
    summary: 'Build customer-facing storefront features at scale.',
    requirements: ['5+ yrs React', 'TypeScript', 'Performance tuning', 'REST/GraphQL'],
    source: 'reshire', applyUrl: null },
  { id: 'j2', title: 'Frontend Engineer', company: 'Razorpay', location: 'Remote', remote: true,
    summary: 'Own dashboard surfaces for the payments platform.',
    requirements: ['3+ yrs React', 'Design systems', 'Testing', 'Accessibility'],
    source: 'reshire', applyUrl: null },
  { id: 'j3', title: 'Full Stack Developer', company: 'Zoho', location: 'Chennai', remote: false,
    summary: 'Ship features across Node services and React clients.',
    requirements: ['Node.js', 'React', 'SQL', '2+ yrs experience'],
    source: 'reshire', applyUrl: null },
  { id: 'j4', title: 'Product Engineer', company: 'Zerodha', location: 'Bengaluru', remote: false,
    summary: 'Work close to the product on trading tools.',
    requirements: ['JavaScript', 'Systems thinking', '4+ yrs experience'],
    source: 'reshire', applyUrl: null },
  { id: 'j5', title: 'Software Engineer II', company: 'PhonePe', location: 'Bengaluru', remote: false,
    summary: 'Build scalable backend services for India\'s largest UPI platform.',
    requirements: ['Java/Go', 'Microservices', 'SQL', '3+ yrs experience'],
    source: 'reshire', applyUrl: null },
  { id: 'j6', title: 'Data Engineer', company: 'Swiggy', location: 'Bengaluru', remote: false,
    summary: 'Design and maintain data pipelines for real-time analytics.',
    requirements: ['Python', 'Spark', 'Kafka', 'SQL'],
    source: 'reshire', applyUrl: null },
];

export async function POST(req: Request) {
  const { query = '', location = '', profile = {} } = await req.json().catch(() => ({}));

  try {
    const jobs = await groqJSON(
      `You generate realistic Indian job listings as JSON. Return:
{"jobs":[{"id":"<slug>","title":"<title>","company":"<company>","location":"<city>","remote":false,"summary":"<1-2 sentences>","requirements":["<skill1>","<skill2>","<skill3>"],"source":"reshire","applyUrl":null}]}
Return 6 listings. Be realistic, varied across companies and seniority. No extra keys.`,
      `Role/keywords: ${query || 'software developer'}
Preferred location: ${(location || (profile as Record<string, string>).location || 'India')}
Candidate headline: ${(profile as Record<string, string>).headline || 'developer'}`
    );
    if (Array.isArray((jobs as { jobs?: unknown[] }).jobs) && (jobs as { jobs: unknown[] }).jobs.length) {
      return NextResponse.json({ jobs: (jobs as { jobs: unknown[] }).jobs, source: 'groq' });
    }
    return NextResponse.json({ jobs: SEED, source: 'seed' });
  } catch (e: unknown) {
    const err = e as { code?: string };
    return NextResponse.json({ jobs: SEED, source: err.code === 'NO_GROQ_KEY' ? 'demo' : 'fallback' });
  }
}
