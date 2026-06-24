// Cron endpoint — called by Vercel Cron (vercel.json) every 5 hours.
// It force-refreshes the most recently cached queries so users always
// get pre-warmed results instead of waiting for the first fetch.
//
// You can also call it manually:
//   curl -X POST https://your-app.vercel.app/api/jobs/refresh \
//        -H "Authorization: Bearer $CRON_SECRET"

import { NextResponse } from "next/server";
import { allKeys, cacheKey } from "@/lib/jobCache";

export const runtime = "nodejs";

// Default queries to warm if cache is empty (cold start / Vercel Cron wakeup)
const WARM_QUERIES = [
  { query: "software developer", location: "India" },
  { query: "frontend developer",  location: "Bengaluru" },
  { query: "full stack developer", location: "Remote" },
  { query: "backend developer",   location: "Mumbai" },
  { query: "data scientist",      location: "Hyderabad" },
];

export async function POST(req) {
  // Simple bearer-token guard so only authorised callers can trigger refreshes
  const secret = process.env.CRON_SECRET;
  if (secret) {
    const auth = req.headers.get("authorization") || "";
    if (auth !== `Bearer ${secret}`) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
  }

  const base = process.env.RESHIRE_SITE_URL ||
    (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : "http://localhost:3000");

  // Re-fetch every currently-cached key + the defaults
  const cachedKeys = allKeys();
  const keysToWarm = new Map(); // deduplicate

  WARM_QUERIES.forEach(({ query, location }) => {
    keysToWarm.set(cacheKey(query, location), { query, location });
  });
  cachedKeys.forEach((k) => {
    const [query = "", location = ""] = k.split("::");
    keysToWarm.set(k, { query, location });
  });

  const results = await Promise.allSettled(
    [...keysToWarm.values()].map(({ query, location }) =>
      fetch(`${base}/api/jobs/live`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query, location, forceRefresh: true }),
      }).then((r) => r.json())
    )
  );

  const summary = results.map((r, i) => {
    const key = [...keysToWarm.keys()][i];
    if (r.status === "fulfilled") return { key, source: r.value.source, ok: true };
    return { key, error: r.reason?.message, ok: false };
  });

  return NextResponse.json({ refreshed: summary.length, summary });
}

// Vercel Cron also hits GET
export async function GET(req) {
  return POST(req);
}
