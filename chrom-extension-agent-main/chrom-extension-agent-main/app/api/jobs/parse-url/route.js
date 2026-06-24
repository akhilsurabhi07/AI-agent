import { NextResponse } from "next/server";
import { groqJSON } from "@/lib/groq";

export const runtime = "nodejs";

function detectSource(url) {
  try {
    const host = new URL(url).hostname.toLowerCase();
    if (host.includes("linkedin.com")) return "linkedin";
    if (host.includes("naukri.com")) return "naukri";
    if (host.includes("indeed.com")) return "indeed";
    if (host.includes("glassdoor.com")) return "glassdoor";
    if (host.includes("instahyre.com")) return "instahyre";
    if (host.includes("foundit.in") || host.includes("monster.com")) return "foundit";
    if (host.includes("wellfound.com") || host.includes("angel.co")) return "wellfound";
    if (host.includes("internshala.com")) return "internshala";
    if (host.includes("unstop.com")) return "unstop";
  } catch {}
  return "direct";
}

async function fetchPageText(url) {
  const controller = new AbortController();
  const tid = setTimeout(() => controller.abort(), 8000);
  try {
    const res = await fetch(url, {
      signal: controller.signal,
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36",
        Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
        "Accept-Language": "en-US,en;q=0.5",
      },
    });
    clearTimeout(tid);
    if (!res.ok) return "";
    const html = await res.text();
    return html
      .replace(/<script[\s\S]*?<\/script>/gi, " ")
      .replace(/<style[\s\S]*?<\/style>/gi, " ")
      .replace(/<[^>]*>/g, " ")
      .replace(/\s+/g, " ")
      .trim()
      .slice(0, 7000);
  } catch {
    clearTimeout(tid);
    return "";
  }
}

function makeId() {
  return "ext-" + Math.random().toString(36).slice(2, 9);
}

export async function POST(req) {
  const { url } = await req.json().catch(() => ({}));

  if (!url || !/^https?:\/\//i.test(url)) {
    return NextResponse.json({ error: "Please enter a valid job URL starting with http/https." }, { status: 400 });
  }

  const source = detectSource(url);
  let hostname = "";
  try { hostname = new URL(url).hostname.replace(/^www\./, ""); } catch {}

  // Attempt to fetch page HTML and parse with Groq
  const pageText = await fetchPageText(url);

  if (pageText.length > 300) {
    try {
      const job = await groqJSON(
        `You are a job detail extractor. Given a job posting page, extract structured info and return ONLY valid JSON:
{"id":"<short-slug>","title":"<job title>","company":"<company name>","location":"<city or Remote>","remote":<true/false>,"summary":"<1-2 sentence job summary>","requirements":["<req1>","<req2>","<req3>"],"applyUrl":"${url}","source":"${source}"}
Rules: id = short unique slug (e.g. "sde-razorpay-1"). If a field cannot be determined, use a sensible default. requirements = top 3-5 key skills. No extra keys.`,
        `Job URL: ${url}\n\nPage text:\n${pageText}`
      );
      if (job && job.title && job.company) {
        job.id = job.id || makeId();
        job.applyUrl = url;
        job.source = source;
        return NextResponse.json({ job, parsed: true });
      }
    } catch {}
  }

  // Fallback: minimal card from URL only (no Groq or page fetch failed)
  const sourceLabels = {
    linkedin: "LinkedIn Job",
    naukri: "Naukri Job",
    indeed: "Indeed Job",
    glassdoor: "Glassdoor Job",
    instahyre: "Instahyre Job",
    foundit: "Foundit Job",
    wellfound: "Wellfound Job",
    internshala: "Internshala Job",
    unstop: "Unstop Job",
    direct: "Job Posting",
  };

  const fallbackJob = {
    id: makeId(),
    title: sourceLabels[source] || "Job Posting",
    company: hostname || "See posting",
    location: "See job posting",
    remote: false,
    summary: `View the full job description and apply at ${hostname}.`,
    requirements: [],
    applyUrl: url,
    source,
  };
  return NextResponse.json({ job: fallbackJob, parsed: false });
}
