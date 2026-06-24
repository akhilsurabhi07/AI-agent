// Server-side in-memory job cache. Survives across requests; resets on cold start.
// Key = normalised "query::location". Value = { jobs, source, ts }.

const FIVE_HOURS_MS = 5 * 60 * 60 * 1000;
const _store = new Map<string, { jobs: unknown[]; source: string; ts: number }>();

export function cacheKey(query = '', location = '') {
  return `${query.toLowerCase().trim()}::${location.toLowerCase().trim()}`;
}

export function getCache(key: string) {
  const entry = _store.get(key);
  if (!entry) return null;
  if (Date.now() - entry.ts > FIVE_HOURS_MS) { _store.delete(key); return null; }
  return entry;
}

export function setCache(key: string, jobs: unknown[], source: string) {
  _store.set(key, { jobs, source, ts: Date.now() });
}

export function cacheAge(key: string) {
  const entry = _store.get(key);
  if (!entry) return null;
  return {
    ts: entry.ts,
    ageMs: Date.now() - entry.ts,
    nextRefreshAt: entry.ts + FIVE_HOURS_MS,
    stale: Date.now() - entry.ts > FIVE_HOURS_MS,
  };
}

// Pre-warm: returns all cached keys (for the refresh endpoint)
export function allKeys() {
  return [..._store.keys()];
}
