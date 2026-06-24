import { NextResponse } from 'next/server';
import { groqJSON } from '@/lib/groqAgent';
import { cacheKey, getCache, setCache, cacheAge } from '@/lib/jobCache';
import { createAdminClient } from '@/lib/supabase';

export const runtime = 'nodejs';

// ── Plan tier resolution ─────────────────────────────────────────────────────

type UserPlan = 'free' | 'pro' | 'gold' | 'premium';

async function getUserPlan(authHeader: string | null): Promise<UserPlan> {
  if (!authHeader) return 'free';
  const token = authHeader.replace('Bearer ', '').trim();
  if (!token) return 'free';

  try {
    const admin = createAdminClient();
    // Validate the JWT and get user
    const { data: { user }, error } = await admin.auth.getUser(token);
    if (error || !user) return 'free';

    // Look up the user plan in profiles table
    const { data: profile } = await admin
      .from('profiles')
      .select('plan')
      .eq('id', user.id)
      .single();

    const plan = (profile?.plan ?? 'free') as UserPlan;
    return plan;
  } catch {
    return 'free';
  }
}

// Normalize plan: 'premium' maps to 'gold'
function normalizePlan(plan: UserPlan): 'free' | 'pro' | 'gold' {
  if (plan === 'premium') return 'gold';
  if (plan === 'pro') return 'pro';
  if (plan === 'gold') return 'gold';
  return 'free';
}

// ── Source detection ────────────────────────────────────────────────────────

function detectSource(url = '') {
  try {
    const host = new URL(url).hostname.toLowerCase();
    if (host.includes('linkedin.com'))   return 'linkedin';
    if (host.includes('naukri.com'))     return 'naukri';
    if (host.includes('indeed.com'))     return 'indeed';
    if (host.includes('glassdoor.com'))  return 'glassdoor';
    if (host.includes('instahyre.com'))  return 'instahyre';
    if (host.includes('foundit.in') || host.includes('monster.com')) return 'foundit';
    if (host.includes('wellfound.com') || host.includes('angel.co')) return 'wellfound';
    if (host.includes('internshala.com')) return 'internshala';
    if (host.includes('unstop.com'))     return 'unstop';
    if (host.includes('shine.com'))      return 'shine';
    if (host.includes('timesjobs.com'))  return 'timesjobs';
  } catch {}
  return 'direct';
}

// ── SerpAPI Google Jobs ─────────────────────────────────────────────────────

async function fetchViaSerpAPI(query: string, location: string) {
  const apiKey = process.env.SERPAPI_KEY;
  if (!apiKey) throw Object.assign(new Error('no key'), { code: 'NO_SERPAPI_KEY' });

  const q = encodeURIComponent(`${query} jobs`);
  const loc = encodeURIComponent(location || 'India');
  const url =
    `https://serpapi.com/search.json?engine=google_jobs` +
    `&q=${q}&location=${loc}&hl=en&gl=in` +
    `&api_key=${apiKey}`;

  const res = await fetch(url, { cache: 'no-store' });
  if (!res.ok) throw new Error(`SerpAPI ${res.status}: ${await res.text().catch(() => '')}`);
  const data = await res.json() as { jobs_results?: unknown[] };

  if (!Array.isArray(data.jobs_results) || !data.jobs_results.length) {
    throw new Error('SerpAPI returned no results');
  }

  return (data.jobs_results as Record<string, unknown>[]).slice(0, 10).map((item, i) => {
    const applyOptions = (item.apply_options as { title: string; link: string }[] || []);
    const primaryApply = applyOptions[0]?.link || null;
    const source = primaryApply ? detectSource(primaryApply) : 'google';

    const applyOptionsFormatted = applyOptions.slice(0, 4).map((o) => ({
      label: o.title,
      url: o.link,
      source: detectSource(o.link),
    }));

    const desc = (item.description as string) || '';
    const skills = new Set<string>();
    const techWords = ['React','Node','Python','Java','SQL','AWS','TypeScript','Angular','Vue',
      'MongoDB','Redis','Docker','Kubernetes','Flutter','Go','Rust','C++','PHP','Laravel',
      'Django','Spring','Jenkins','Terraform','GraphQL','REST','Kafka','Spark','ML','AI'];
    techWords.forEach((t) => { if (desc.toLowerCase().includes(t.toLowerCase())) skills.add(t); });

    const ext = (item.detected_extensions as Record<string, unknown>) || {};

    return {
      id: (item.job_id as string) || `serp-${i}`,
      title: item.title as string,
      company: item.company_name as string,
      location: (item.location as string) || location,
      remote: ext.work_from_home === true,
      summary: desc.slice(0, 220).trim() + (desc.length > 220 ? '…' : ''),
      requirements: [...skills].slice(0, 6),
      applyUrl: primaryApply,
      applyOptions: applyOptionsFormatted,
      source,
      postedAt: ext.posted_at || null,
      salary: ext.salary || null,
      via: item.via || null,
      live: true,
    };
  });
}

// ── Google Custom Search API ────────────────────────────────────────────────

async function fetchViaGoogleCSE(query: string, location: string) {
  const apiKey = process.env.GOOGLE_CSE_API_KEY;
  const cx    = process.env.GOOGLE_CSE_ID;
  if (!apiKey || !cx) throw Object.assign(new Error('no key'), { code: 'NO_CSE_KEY' });

  const q = encodeURIComponent(
    `${query} jobs in ${location || 'India'} site:linkedin.com OR site:naukri.com OR site:indeed.co.in apply`
  );
  const url = `https://www.googleapis.com/customsearch/v1?key=${apiKey}&cx=${cx}&q=${q}&num=10`;

  const res = await fetch(url, { cache: 'no-store' });
  if (!res.ok) throw new Error(`Google CSE ${res.status}`);
  const data = await res.json() as { items?: { link: string; title: string; snippet: string }[] };

  const items = (data.items || []).filter(
    (it) => it.link && (it.link.includes('linkedin.com/jobs') || it.link.includes('naukri.com') || it.link.includes('indeed'))
  );
  if (!items.length) throw new Error('Google CSE: no job links found');

  const structured = await groqJSON(
    `Convert these Google search result snippets about job listings into structured job cards. Return:
{"jobs":[{"id":"<short-slug>","title":"<job title>","company":"<company name>","location":"<city or Remote>","remote":false,"summary":"<1-2 sentences from snippet>","requirements":["<skill1>","<skill2>","<skill3>"],"applyUrl":"<link>","source":"<linkedin|naukri|indeed|glassdoor|direct>","live":true}]}
Only include items that are clearly job postings. Use the link field as applyUrl. No extra keys.`,
    JSON.stringify(items.slice(0, 10).map((it) => ({
      title: it.title,
      link: it.link,
      snippet: it.snippet,
    })))
  );

  return ((structured.jobs || []) as Record<string, unknown>[]).map((j, i) => ({
    ...j,
    id: (j.id as string) || `cse-${i}`,
    applyOptions: [{ label: `Apply on ${j.source || 'site'}`, url: j.applyUrl, source: j.source }],
    live: true,
  }));
}

// ── Groq-only demo (no external API) ───────────────────────────────────────

async function fetchViaGroq(query: string, location: string) {
  const jobs = await groqJSON(
    `You generate realistic, currently-open Indian job listings with real company names and apply URLs.
Return JSON:
{"jobs":[{"id":"<slug>","title":"<title>","company":"<real company>","location":"<city>","remote":false,"summary":"<2 sentences>","requirements":["<skill1>","<skill2>","<skill3>"],"applyUrl":"<real careers page URL — e.g. https://careers.flipkart.com or https://jobs.lever.co/razorpay>","applyOptions":[{"label":"Apply on company site","url":"<same url>","source":"direct"}],"source":"direct","live":true,"postedAt":"2 days ago"}]}
Return 8 realistic listings. Vary seniority and companies. No extra keys.`,
    `Role: ${query || 'software developer'}\nLocation: ${location || 'India'}`
  );
  const jobsArr = (jobs.jobs || []) as Record<string, unknown>[];
  if (!Array.isArray(jobsArr) || !jobsArr.length) throw new Error('Groq returned no jobs');
  return jobsArr.map((j, i) => ({ ...j, id: (j.id as string) || `gq-${i}`, live: true }));
}

// ── Main handler ────────────────────────────────────────────────────────────

export async function POST(req: Request) {
  const { query = '', location = '', forceRefresh = false } = await req.json().catch(() => ({}));

  // ── Plan check ─────────────────────────────────────────────────────────────
  const authHeader = req.headers.get('authorization');
  const rawPlan = await getUserPlan(authHeader);
  const plan = normalizePlan(rawPlan);

  // Free users: return tier blocked — no jobs shown
  if (plan === 'free') {
    return NextResponse.json({
      jobs: [],
      tierBlocked: true,
      plan: 'free',
      message: 'Please upgrade to a Pro or Gold plan to access job listings.',
    });
  }

  // ── 1. Fetch admin jobs dynamically ─────────────────────────────────────────
  let adminJobs: any[] = [];
  try {
    const adminClient = createAdminClient();
    const { data, error } = await adminClient
      .from('admin_jobs')
      .select('*');
    if (!error && data) {
      adminJobs = data;
    }
  } catch (err) {
    console.error('[Live jobs API] admin_jobs error:', err);
  }

  // Filter admin jobs by plan_required — pro users cannot see gold-only jobs
  adminJobs = adminJobs.filter(j => {
    const required = j.plan_required || 'pro';
    if (required === 'gold') return plan === 'gold';
    return true; // 'pro' jobs visible to both pro and gold
  });

  // Filter admin jobs if query is provided
  if (query) {
    const q = query.toLowerCase();
    adminJobs = adminJobs.filter(j => 
      (j.title || '').toLowerCase().includes(q) ||
      (j.company || '').toLowerCase().includes(q) ||
      (j.tech_stack || '').toLowerCase().includes(q) ||
      (j.description || '').toLowerCase().includes(q)
    );
  }

  const formattedAdminJobs = adminJobs.map(j => ({
    id: j.id,
    title: j.title,
    company: j.company,
    location: j.location,
    remote: j.location ? j.location.toLowerCase().includes('remote') : false,
    summary: j.description,
    requirements: j.tech_stack ? j.tech_stack.split(',').map((s: string) => s.trim()).filter(Boolean) : [],
    applyUrl: j.apply_url,
    applyOptions: [{ label: `Apply Direct ↗`, url: j.apply_url, source: j.source }],
    source: j.source,
    postedAt: 'Posted by Admin',
    via: j.source,
    live: true,
    planRequired: j.plan_required || 'pro',
    isAdminJob: true,
  }));

  // ── 2. Load external jobs (utilising caching) ───────────────────────────────
  let externalJobs: any[] = [];
  let source = 'demo';
  let cached = false;
  let fetchedAt = Date.now();
  let nextRefreshAt = fetchedAt + 5 * 60 * 60 * 1000;

  const key = cacheKey(query, location);
  const cachedData = forceRefresh ? null : getCache(key);

  if (cachedData) {
    externalJobs = cachedData.jobs as any[];
    source = cachedData.source;
    cached = true;
    fetchedAt = cachedData.ts;
    const age = cacheAge(key);
    if (age?.nextRefreshAt) nextRefreshAt = age.nextRefreshAt;
  } else {
    // Strategy search
    let jobs: unknown[] = [];
    const strategies = [
      { fn: fetchViaSerpAPI,   name: 'serpapi',    skip: !process.env.SERPAPI_KEY },
      { fn: fetchViaGoogleCSE, name: 'google-cse', skip: !process.env.GOOGLE_CSE_API_KEY || !process.env.GOOGLE_CSE_ID },
      { fn: fetchViaGroq,      name: 'groq-demo',  skip: false },
    ];

    for (const { fn, name, skip } of strategies) {
      if (skip) continue;
      try {
        jobs = await fn(query, location);
        source = name;
        break;
      } catch (err: unknown) {
        console.warn(`[live-jobs] ${name} failed:`, (err as Error).message);
      }
    }

    if (jobs.length) {
      setCache(key, jobs, source);
      externalJobs = jobs as any[];
    }
  }

  // ── 3. Combine admin jobs and external jobs, avoiding duplicates ─────────────
  const combined: any[] = [...formattedAdminJobs];
  const urls = new Set(combined.map(j => (j.applyUrl || '').toLowerCase().trim()));

  externalJobs.forEach(j => {
    // Normalise source of external job
    let src = j.source;
    if (src === 'linkedin' || src === 'naukri') {
      // Keep as-is
    } else {
      src = 'other';
    }

    const item = {
      ...j,
      source: src,
    };

    const url = (item.applyUrl || '').toLowerCase().trim();
    if (url && !urls.has(url)) {
      urls.add(url);
      combined.push(item);
    }
  });

  return NextResponse.json({
    jobs: combined,
    source,
    cached,
    fetchedAt,
    nextRefreshAt,
    plan,
    tierBlocked: false,
  });
}
