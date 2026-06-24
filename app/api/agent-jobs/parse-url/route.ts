import { NextResponse } from 'next/server';
import { groqJSON } from '@/lib/groqAgent';

export const runtime = 'nodejs';

export async function POST(req: Request) {
  const { url = '' } = await req.json().catch(() => ({}));

  if (!url || !/^https?:\/\//i.test(url)) {
    return NextResponse.json({ error: 'Invalid URL' }, { status: 400 });
  }

  // Try to detect source from URL
  function detectSource(u: string) {
    try {
      const host = new URL(u).hostname.toLowerCase();
      if (host.includes('linkedin.com'))   return 'linkedin';
      if (host.includes('naukri.com'))     return 'naukri';
      if (host.includes('indeed.com'))     return 'indeed';
      if (host.includes('glassdoor.com'))  return 'glassdoor';
      if (host.includes('wellfound.com'))  return 'wellfound';
      if (host.includes('instahyre.com'))  return 'instahyre';
      if (host.includes('foundit.in'))     return 'foundit';
      if (host.includes('internshala.com')) return 'internshala';
    } catch {}
    return 'direct';
  }

  const source = detectSource(url);

  // Try to fetch page content
  let pageText = '';
  let parsed = false;
  try {
    const pageRes = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; ReshireBot/1.0)',
        'Accept': 'text/html',
      },
      signal: AbortSignal.timeout(8000),
    });
    if (pageRes.ok) {
      const html = await pageRes.text();
      // Strip HTML tags to get plain text
      pageText = html
        .replace(/<script[\s\S]*?<\/script>/gi, '')
        .replace(/<style[\s\S]*?<\/style>/gi, '')
        .replace(/<[^>]+>/g, ' ')
        .replace(/\s+/g, ' ')
        .slice(0, 6000);
      parsed = true;
    }
  } catch {
    // Fall through to Groq extraction with just URL
  }

  // Use Groq to extract job details
  try {
    const out = await groqJSON(
      `Extract job listing details from the following content. Return JSON:
{"title":"<job title>","company":"<company>","location":"<city or Remote>","remote":false,"summary":"<1-2 sentence description>","requirements":["<skill1>","<skill2>","<skill3>"]}
If you cannot determine a field, use a reasonable default. No extra keys.`,
      parsed
        ? `URL: ${url}\nSource: ${source}\n\nPage content:\n${pageText}`
        : `URL: ${url}\nSource: ${source}\n\nExtract job details from this URL. Use the URL structure to infer company and role if possible.`
    );

    const id = `url-${Date.now()}`;
    const job = {
      id,
      title: (out.title as string) || 'Software Engineer',
      company: (out.company as string) || 'Company',
      location: (out.location as string) || 'India',
      remote: out.remote || false,
      summary: (out.summary as string) || 'Job details extracted from URL.',
      requirements: Array.isArray(out.requirements) ? (out.requirements as string[]).slice(0, 6) : [],
      applyUrl: url,
      applyOptions: [{ label: `Apply on ${source}`, url, source }],
      source,
      live: true,
    };

    return NextResponse.json({ job, parsed });
  } catch {
    // Return a minimal job card with just the URL
    const id = `url-${Date.now()}`;
    return NextResponse.json({
      job: {
        id,
        title: 'Job from URL',
        company: new URL(url).hostname.replace('www.', ''),
        location: 'India',
        remote: false,
        summary: 'Job details could not be extracted. Click Apply to view the original listing.',
        requirements: [],
        applyUrl: url,
        applyOptions: [{ label: `Apply on ${source}`, url, source }],
        source,
        live: true,
      },
      parsed: false,
    });
  }
}
