import { NextResponse } from "next/server";
import { groqJSON } from "@/lib/groq";
import { cacheKey, getCache, setCache, cacheAge } from "@/lib/jobCache";

export const runtime = "nodejs";

// ── Source detection ────────────────────────────────────────────────────────

function detectSource(url = "") {
  try {
    const host = new URL(url).hostname.toLowerCase();
    if (host.includes("linkedin.com"))   return "linkedin";
    if (host.includes("naukri.com"))     return "naukri";
    if (host.includes("indeed.com"))     return "indeed";
    if (host.includes("glassdoor.com"))  return "glassdoor";
    if (host.includes("instahyre.com"))  return "instahyre";
    if (host.includes("foundit.in") || host.includes("monster.com")) return "foundit";
    if (host.includes("wellfound.com") || host.includes("angel.co")) return "wellfound";
    if (host.includes("internshala.com")) return "internshala";
    if (host.includes("unstop.com"))     return "unstop";
    if (host.includes("shine.com"))      return "shine";
    if (host.includes("timesjobs.com"))  return "timesjobs";
  } catch {}
  return "direct";
}

// ── SerpAPI Google Jobs ─────────────────────────────────────────────────────
// Docs: https://serpapi.com/google-jobs-api
// Returns structured job listings with multiple apply links per job.

async function fetchViaSerpAPI(query, location) {
  const apiKey = process.env.SERPAPI_KEY;
  if (!apiKey) throw Object.assign(new Error("no key"), { code: "NO_SERPAPI_KEY" });

  const q = encodeURIComponent(`${query} jobs`);
  const loc = encodeURIComponent(location || "India");
  const url =
    `https://serpapi.com/search.json?engine=google_jobs` +
    `&q=${q}&location=${loc}&hl=en&gl=in` +
    `&api_key=${apiKey}`;

  const res = await fetch(url, { next: { revalidate: 0 } });
  if (!res.ok) throw new Error(`SerpAPI ${res.status}: ${await res.text().catch(() => "")}`);
  const data = await res.json();

  if (!Array.isArray(data.jobs_results) || !data.jobs_results.length) {
    throw new Error("SerpAPI returned no results");
  }

  return data.jobs_results.slice(0, 10).map((item, i) => {
    const primaryApply = item.apply_options?.[0]?.link || null;
    const source = primaryApply ? detectSource(primaryApply) : "google";

    // Build all apply options for multi-site apply buttons
    const applyOptions = (item.apply_options || []).slice(0, 4).map((o) => ({
      label: o.title,
      url: o.link,
      source: detectSource(o.link),
    }));

    // Heuristic requirement extraction from description
    const desc = item.description || "";
    const reqPatterns = [
      /(?:[\d]+\+?\s*(?:years?|yrs?))/gi,
      /(?:B\.?Tech|M\.?Tech|MBA|B\.?E\.|MCA)\b/gi,
    ];
    const skills = new Set();
    reqPatterns.forEach((p) => (desc.match(p) || []).forEach((m) => skills.add(m.trim())));
    // Pull single-word tech keywords
    const techWords = ["React","Node","Python","Java","SQL","AWS","TypeScript","Angular","Vue",
      "MongoDB","Redis","Docker","Kubernetes","Flutter","Go","Rust","C++","PHP","Laravel",
      "Django","Spring","Jenkins","Terraform","GraphQL","REST","Kafka","Spark","ML","AI"];
    techWords.forEach((t) => { if (desc.toLowerCase().includes(t.toLowerCase())) skills.add(t); });

    return {
      id: item.job_id || `serp-${i}`,
      title: item.title,
      company: item.company_name,
      location: item.location || location,
      remote: item.detected_extensions?.work_from_home === true,
      summary: desc.slice(0, 220).trim() + (desc.length > 220 ? "…" : ""),
      requirements: [...skills].slice(0, 6),
      applyUrl: primaryApply,
      applyOptions,
      source,
      postedAt: item.detected_extensions?.posted_at || null,
      salary: item.detected_extensions?.salary || null,
      via: item.via || null,
      live: true,
    };
  });
}

// ── Google Custom Search API ────────────────────────────────────────────────
// Needs: GOOGLE_CSE_API_KEY + GOOGLE_CSE_ID (Programmable Search Engine configured
// to search the web; set "Search the entire web" ON at programmablesearchengine.google.com)

async function fetchViaGoogleCSE(query, location) {
  const apiKey = process.env.GOOGLE_CSE_API_KEY;
  const cx    = process.env.GOOGLE_CSE_ID;
  if (!apiKey || !cx) throw Object.assign(new Error("no key"), { code: "NO_CSE_KEY" });

  const q = encodeURIComponent(
    `${query} jobs in ${location || "India"} site:linkedin.com OR site:naukri.com OR site:indeed.co.in apply`
  );
  const url = `https://www.googleapis.com/customsearch/v1?key=${apiKey}&cx=${cx}&q=${q}&num=10`;

  const res = await fetch(url, { next: { revalidate: 0 } });
  if (!res.ok) throw new Error(`Google CSE ${res.status}`);
  const data = await res.json();

  const items = (data.items || []).filter(
    (it) => it.link && (it.link.includes("linkedin.com/jobs") || it.link.includes("naukri.com") || it.link.includes("indeed"))
  );
  if (!items.length) throw new Error("Google CSE: no job links found");

  // Use Groq to structure the raw search results into job cards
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

  return (structured.jobs || []).map((j, i) => ({
    ...j,
    id: j.id || `cse-${i}`,
    applyOptions: [{ label: `Apply on ${j.source || "site"}`, url: j.applyUrl, source: j.source }],
    live: true,
  }));
}

// ── Groq-only demo (no external API) ───────────────────────────────────────
// Generates realistic current-looking jobs. Used when no search API key is set.

async function fetchViaGroq(query, location) {
  const jobs = await groqJSON(
    `You generate realistic, currently-open Indian job listings with real company names and apply URLs.
Return JSON:
{"jobs":[{"id":"<slug>","title":"<title>","company":"<real company>","location":"<city>","remote":false,"summary":"<2 sentences>","requirements":["<skill1>","<skill2>","<skill3>"],"applyUrl":"<real careers page URL — e.g. https://careers.flipkart.com or https://jobs.lever.co/razorpay>","applyOptions":[{"label":"Apply on company site","url":"<same url>","source":"direct"}],"source":"direct","live":true,"postedAt":"2 days ago"}]}
Return 8 realistic listings. Vary seniority and companies. No extra keys.`,
    `Role: ${query || "software developer"}\nLocation: ${location || "India"}`
  );
  if (!Array.isArray(jobs?.jobs) || !jobs.jobs.length) throw new Error("Groq returned no jobs");
  return jobs.jobs.map((j, i) => ({ ...j, id: j.id || `gq-${i}`, live: true }));
}

// ── Main handler ────────────────────────────────────────────────────────────

export async function POST(req) {
  const { query = "", location = "", forceRefresh = false } = await req.json().catch(() => ({}));

  const key = cacheKey(query, location);

  // Return cached result if fresh and not forcing refresh
  if (!forceRefresh) {
    const cached = getCache(key);
    if (cached) {
      const age = cacheAge(key);
      return NextResponse.json({
        jobs: cached.jobs,
        source: cached.source,
        cached: true,
        fetchedAt: cached.ts,
        nextRefreshAt: age?.nextRefreshAt,
      });
    }
  }

  // Fetch fresh jobs — try each strategy in order
  let jobs = [];
  let source = "demo";

  const strategies = [
    { fn: fetchViaSerpAPI,    name: "serpapi",  skip: !process.env.SERPAPI_KEY },
    { fn: fetchViaGoogleCSE,  name: "google-cse", skip: !process.env.GOOGLE_CSE_API_KEY || !process.env.GOOGLE_CSE_ID },
    { fn: fetchViaGroq,       name: "groq-demo", skip: false },
  ];

  for (const { fn, name, skip } of strategies) {
    if (skip) continue;
    try {
      jobs = await fn(query, location);
      source = name;
      break;
    } catch (err) {
      // Try next strategy
      console.warn(`[live-jobs] ${name} failed:`, err.message);
    }
  }

  if (!jobs.length) {
    return NextResponse.json({ jobs: [], source: "error", cached: false, fetchedAt: Date.now() });
  }

  const now = Date.now();
  setCache(key, jobs, source);

  return NextResponse.json({
    jobs,
    source,
    cached: false,
    fetchedAt: now,
    nextRefreshAt: now + 5 * 60 * 60 * 1000,
  });
}
