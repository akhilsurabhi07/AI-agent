"use client";
import { useEffect, useState, useCallback, useRef } from "react";
import { useApp } from "@/lib/store";
import ApplyAnimation from "./ApplyAnimation";

// ── helpers ──────────────────────────────────────────────────────────────────

function band(score) {
  if (score >= 75) return "s-good";
  if (score >= 55) return "s-mid";
  return "s-low";
}

const SOURCE_META = {
  linkedin:    { label: "LinkedIn",    bg: "#e8f4fd", color: "#0077b5", border: "#b3d9f2" },
  naukri:      { label: "Naukri",      bg: "#fff3ef", color: "#e05a2b", border: "#f5c2b0" },
  indeed:      { label: "Indeed",      bg: "#eef2ff", color: "#2164f3", border: "#b8c8f8" },
  glassdoor:   { label: "Glassdoor",   bg: "#eefbf3", color: "#0caa41", border: "#a3e8be" },
  instahyre:   { label: "Instahyre",   bg: "#f0f0ff", color: "#5c4dbd", border: "#c5c0f0" },
  foundit:     { label: "Foundit",     bg: "#fff8e6", color: "#c47c00", border: "#f0d9a0" },
  wellfound:   { label: "Wellfound",   bg: "#fce8f3", color: "#b5006e", border: "#f0b0d8" },
  internshala: { label: "Internshala", bg: "#e8f8f0", color: "#009262", border: "#a0e0c4" },
  unstop:      { label: "Unstop",      bg: "#fff0f0", color: "#d0021b", border: "#f0b0b8" },
  shine:       { label: "Shine",       bg: "#f0f8ff", color: "#0070cc", border: "#b0d8f8" },
  timesjobs:   { label: "TimesJobs",   bg: "#fff4e8", color: "#d4620a", border: "#f5c88a" },
  google:      { label: "Google",      bg: "#fef6e4", color: "#f5a623", border: "#f5d98a" },
  direct:      { label: "Direct",      bg: "#f4f4f4", color: "#555",    border: "#d0d0d0" },
  reshire:     { label: "Reshire",     bg: "#f5f0ff", color: "#7c3aed", border: "#d4c4f8" },
  "groq-demo": { label: "Demo",        bg: "#f5f0ff", color: "#7c3aed", border: "#d4c4f8" },
};

function SourceBadge({ source }) {
  const m = SOURCE_META[source] || SOURCE_META.direct;
  return (
    <span style={{
      fontSize: 10, fontWeight: 700, letterSpacing: 0.3,
      background: m.bg, color: m.color, border: `1px solid ${m.border}`,
      padding: "2px 7px", borderRadius: 4, whiteSpace: "nowrap",
    }}>
      {m.label}
    </span>
  );
}

function LiveDot() {
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 4, fontSize: 11, fontWeight: 600, color: "#16a34a" }}>
      <span style={{ width: 7, height: 7, borderRadius: "50%", background: "#16a34a", display: "inline-block", animation: "pulse 2s infinite" }} />
      LIVE
    </span>
  );
}

function fmtAge(ms) {
  if (!ms) return "";
  const mins = Math.floor(ms / 60000);
  if (mins < 2)  return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24)  return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

function buildLinkedInUrl(query, location) {
  const q = encodeURIComponent(query || "software developer");
  const l = encodeURIComponent(location || "India");
  return `https://www.linkedin.com/jobs/search/?keywords=${q}&location=${l}&f_TPR=r86400`;
}

function buildNaukriUrl(query, location) {
  const q = (query || "software developer").toLowerCase().trim().replace(/\s+/g, "-");
  const l = (location || "india").toLowerCase().trim().replace(/\s+/g, "-");
  return `https://www.naukri.com/${q}-jobs-in-${l}`;
}

// ── component ─────────────────────────────────────────────────────────────────

export default function JobFeed({ onUpgrade }) {
  const { profile, plan, planObj, threshold, matchesUsed, update, addApplication } = useApp();

  const [query, setQuery]     = useState("");
  const [jobs, setJobs]       = useState([]);
  const [scores, setScores]   = useState({});
  const [loading, setLoading] = useState(false);
  const [applying, setApplying] = useState(null);
  const [tailored, setTailored] = useState(null);

  // URL-paste
  const [urlInput, setUrlInput]     = useState("");
  const [urlLoading, setUrlLoading] = useState(false);
  const [urlError, setUrlError]     = useState("");
  const [urlSuccess, setUrlSuccess] = useState("");

  // Live jobs
  const [liveJobs, setLiveJobs]       = useState([]);
  const [liveLoading, setLiveLoading] = useState(false);
  const [liveInfo, setLiveInfo]       = useState(null); // { fetchedAt, nextRefreshAt, source }
  const [liveError, setLiveError]     = useState("");
  const [ageDisplay, setAgeDisplay]   = useState("");
  const refreshTimerRef               = useRef(null);

  const limitReached = matchesUsed >= planObj.matchLimit;

  // ── Reshire generated jobs ──

  const search = useCallback(async () => {
    setLoading(true);
    try {
      const r = await fetch("/api/jobs", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query, profile }),
      });
      const d = await r.json();
      setJobs(d.jobs || []);
      setScores({});
    } finally { setLoading(false); }
  }, [query, profile]);

  useEffect(() => { search(); }, []); // eslint-disable-line

  // ── Live Google jobs ──

  const fetchLive = useCallback(async (forceRefresh = false) => {
    setLiveLoading(true);
    setLiveError("");
    try {
      const r = await fetch("/api/jobs/live", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query, location: profile.location, forceRefresh }),
      });
      const d = await r.json();
      if (d.jobs?.length) {
        setLiveJobs(d.jobs);
        setLiveInfo({ fetchedAt: d.fetchedAt, nextRefreshAt: d.nextRefreshAt, source: d.source, cached: d.cached });
      } else {
        setLiveError("No live jobs found for this search. Try a different role or location.");
      }
    } catch {
      setLiveError("Could not load live jobs — check your connection.");
    } finally { setLiveLoading(false); }
  }, [query, profile.location]);

  // Fetch live jobs on mount
  useEffect(() => { fetchLive(); }, []); // eslint-disable-line

  // Age display ticker — updates every minute
  useEffect(() => {
    if (!liveInfo?.fetchedAt) return;
    const tick = () => setAgeDisplay(fmtAge(Date.now() - liveInfo.fetchedAt));
    tick();
    const id = setInterval(tick, 60000);
    return () => clearInterval(id);
  }, [liveInfo?.fetchedAt]);

  // Auto-refresh when cache expires (every 5h) — checks every 5 minutes
  useEffect(() => {
    if (refreshTimerRef.current) clearInterval(refreshTimerRef.current);
    refreshTimerRef.current = setInterval(() => {
      if (liveInfo?.nextRefreshAt && Date.now() >= liveInfo.nextRefreshAt) {
        fetchLive(true);
      }
    }, 5 * 60 * 1000);
    return () => clearInterval(refreshTimerRef.current);
  }, [liveInfo?.nextRefreshAt, fetchLive]);

  // ── Paste a job URL ──

  async function addFromUrl() {
    const trimmed = urlInput.trim();
    if (!trimmed) return;
    if (!/^https?:\/\//i.test(trimmed)) { setUrlError("URL must start with http:// or https://"); return; }
    setUrlLoading(true); setUrlError(""); setUrlSuccess("");
    try {
      const r = await fetch("/api/jobs/parse-url", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: trimmed }),
      });
      const d = await r.json();
      if (d.error) { setUrlError(d.error); return; }
      setLiveJobs((prev) => [d.job, ...prev.filter((j) => j.id !== d.job.id)]);
      setUrlInput("");
      setUrlSuccess(d.parsed
        ? `Added "${d.job.title}" at ${d.job.company}.`
        : "Job added — some details couldn't be extracted, but you can still apply via the link.");
      setTimeout(() => setUrlSuccess(""), 5000);
    } catch {
      setUrlError("Network error. Please try again.");
    } finally { setUrlLoading(false); }
  }

  // ── Match / tailor ──

  async function scoreJob(job) {
    if (limitReached) { onUpgrade?.("match"); return; }
    const r = await fetch("/api/match", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ resume: profile.resume, profile, job }),
    });
    const d = await r.json();
    setScores((s) => ({ ...s, [job.id]: d }));
    update({ matchesUsed: matchesUsed + 1 });
  }

  async function tailorFor(job) {
    if (!planObj.features.tailor) { onUpgrade?.("tailor"); return; }
    const r = await fetch("/api/tailor", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ resume: profile.resume, job, plan }),
    });
    if (r.status === 402) { onUpgrade?.("tailor"); return; }
    const d = await r.json();
    setTailored({ job, ...d });
  }

  function apply(job) {
    if (job.applyUrl) {
      // External job — open URL directly (free for all plans)
      window.open(job.applyUrl, "_blank", "noopener,noreferrer");
      addApplication(job, "applied");
      return;
    }
    if (!planObj.features.autoApply) { onUpgrade?.("autoApply"); return; }
    setApplying(job);
  }

  // ── Render helpers ──

  function renderApplyButtons(job) {
    const sc = scores[job.id];
    const belowThreshold = sc && sc.score < threshold;

    if (belowThreshold) {
      return (
        <span className="muted" style={{ fontSize: 12, alignSelf: "center" }}>
          Below your {threshold}% threshold — skipped
        </span>
      );
    }

    // If job has multiple apply options show them all
    if (job.applyOptions?.length > 1) {
      return (
        <div className="row gap8" style={{ flexWrap: "wrap" }}>
          {job.applyOptions.slice(0, 3).map((opt, i) => {
            const sm = SOURCE_META[opt.source] || SOURCE_META.direct;
            return (
              <button
                key={i}
                className="btn sm"
                style={{ background: sm.bg, color: sm.color, border: `1px solid ${sm.border}`, fontWeight: 600 }}
                onClick={() => { window.open(opt.url, "_blank", "noopener,noreferrer"); addApplication(job, "applied"); }}
              >
                {opt.label} ↗
              </button>
            );
          })}
        </div>
      );
    }

    if (job.applyUrl) {
      const sm = SOURCE_META[job.source] || SOURCE_META.direct;
      return (
        <button
          className="btn sm gold"
          style={{ background: sm.bg, color: sm.color, border: `1px solid ${sm.border}`, fontWeight: 600 }}
          onClick={() => apply(job)}
        >
          Apply on {sm.label} ↗
        </button>
      );
    }

    // Internal Reshire job
    return (
      <button className="btn sm gold" onClick={() => apply(job)}>
        Apply {!planObj.features.autoApply && "·🔒"}
      </button>
    );
  }

  function JobCard({ job }) {
    const sc = scores[job.id];
    return (
      <div className="card" style={{ padding: 14 }}>
        <div className="row gap12" style={{ alignItems: "flex-start" }}>
          {sc ? (
            <div className={`score-chip ${band(sc.score)}`}>{sc.score}%</div>
          ) : (
            <button className="score-chip s-low" onClick={() => scoreJob(job)} title="Get match score"
              style={{ cursor: "pointer", border: "1px dashed var(--line-strong)" }}>
              score
            </button>
          )}
          <div style={{ flex: 1, minWidth: 0 }}>
            <div className="row between" style={{ gap: 8, flexWrap: "wrap", alignItems: "flex-start" }}>
              <strong style={{ fontSize: 15 }}>{job.title}</strong>
              <div className="row gap6" style={{ alignItems: "center", flexWrap: "wrap" }}>
                {job.live && <LiveDot />}
                {job.source && job.source !== "reshire" && <SourceBadge source={job.source} />}
                {job.postedAt && (
                  <span className="muted" style={{ fontSize: 11 }}>{job.postedAt}</span>
                )}
                <span className="muted" style={{ fontSize: 13 }}>{job.remote ? "Remote" : job.location}</span>
              </div>
            </div>

            <div className="muted" style={{ fontSize: 13 }}>
              {job.company} · {job.location}
              {job.salary && <span style={{ marginLeft: 8, color: "var(--good)", fontWeight: 600 }}>{job.salary}</span>}
            </div>
            <p style={{ fontSize: 13, margin: "6px 0 0", color: "var(--ink-2)" }}>{job.summary}</p>

            {job.requirements?.length > 0 && (
              <div style={{ display: "flex", flexWrap: "wrap", gap: 4, marginTop: 8 }}>
                {job.requirements.slice(0, 6).map((r, i) => (
                  <span key={i} style={{ fontSize: 11, background: "var(--surface-2,#f4f4f8)", color: "var(--ink-2)", padding: "2px 8px", borderRadius: 12, border: "1px solid var(--line,#e4e4e8)" }}>
                    {r}
                  </span>
                ))}
              </div>
            )}

            {sc?.reasons?.length > 0 && (
              <p style={{ fontSize: 12, margin: "8px 0 0", color: "var(--good)" }}>{sc.reasons.join(" · ")}</p>
            )}
            {sc?.missing?.length > 0 && (
              <p style={{ fontSize: 12, margin: "2px 0 0", color: "var(--muted)" }}>Missing: {sc.missing.join(", ")}</p>
            )}

            {/* Direct URL always shown for external jobs so anyone can apply */}
            {job.applyUrl && (
              <p style={{ fontSize: 11, margin: "4px 0 0", color: "var(--muted)", wordBreak: "break-all" }}>
                🔗 <a href={job.applyUrl} target="_blank" rel="noopener noreferrer"
                  style={{ color: "inherit", textDecoration: "underline" }}>
                  {job.applyUrl.length > 80 ? job.applyUrl.slice(0, 80) + "…" : job.applyUrl}
                </a>
              </p>
            )}

            <div className="row gap8" style={{ marginTop: 12, flexWrap: "wrap" }}>
              <button className="btn sm" onClick={() => tailorFor(job)}>
                Tailor resume {!planObj.features.tailor && "·🔒"}
              </button>
              {renderApplyButtons(job)}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ── JSX ──────────────────────────────────────────────────────────────────

  return (
    <div>
      {/* pulse animation */}
      <style>{`@keyframes pulse{0%,100%{opacity:1}50%{opacity:.4}}`}</style>

      {/* Search bar */}
      <div className="row gap8" style={{ marginBottom: 8 }}>
        <input className="input" placeholder="Search roles — e.g. React developer"
          value={query} onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && search()} />
        <button className="btn primary" onClick={search} disabled={loading}>
          {loading ? "Searching…" : "Search"}
        </button>
      </div>

      {/* Search-on platform shortcuts */}
      <div className="row gap8" style={{ marginBottom: 14, flexWrap: "wrap" }}>
        <span className="muted" style={{ fontSize: 12, alignSelf: "center" }}>Also search on:</span>
        <button className="btn sm"
          style={{ background: "#e8f4fd", color: "#0077b5", border: "1px solid #b3d9f2" }}
          onClick={() => window.open(buildLinkedInUrl(query, profile.location), "_blank", "noopener,noreferrer")}>
          LinkedIn ↗
        </button>
        <button className="btn sm"
          style={{ background: "#fff3ef", color: "#e05a2b", border: "1px solid #f5c2b0" }}
          onClick={() => window.open(buildNaukriUrl(query, profile.location), "_blank", "noopener,noreferrer")}>
          Naukri ↗
        </button>
      </div>

      {/* Paste a job URL */}
      <div className="card" style={{ padding: 14, marginBottom: 14 }}>
        <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 6 }}>Paste a job URL to add it here</div>
        <div style={{ fontSize: 12, color: "var(--muted)", marginBottom: 10 }}>
          Paste any LinkedIn, Naukri, Indeed, or company career page URL. Job details are extracted automatically and an apply button is added.
        </div>
        <div className="row gap8">
          <input className="input"
            placeholder="https://www.linkedin.com/jobs/view/… or https://www.naukri.com/job-listings-…"
            value={urlInput} onChange={(e) => { setUrlInput(e.target.value); setUrlError(""); }}
            onKeyDown={(e) => e.key === "Enter" && addFromUrl()}
            style={{ flex: 1 }} />
          <button className="btn primary" onClick={addFromUrl} disabled={urlLoading || !urlInput.trim()}>
            {urlLoading ? "Adding…" : "Add Job"}
          </button>
        </div>
        {urlError   && <p style={{ fontSize: 12, color: "var(--bad)",  marginTop: 6 }}>{urlError}</p>}
        {urlSuccess && <p style={{ fontSize: 12, color: "var(--good)", marginTop: 6 }}>{urlSuccess}</p>}
      </div>

      {/* Match limit warning */}
      {limitReached && (
        <div className="card" style={{ padding: 12, marginBottom: 12, fontSize: 13, background: "var(--signal-soft)", borderColor: "var(--signal)" }}>
          You've used all {planObj.matchLimit} free match checks this month.{" "}
          <button className="btn sm gold" onClick={() => onUpgrade?.("match")}>Upgrade</button>
        </div>
      )}

      {/* Apply animation (internal jobs only) */}
      {applying && (
        <div style={{ marginBottom: 14 }}>
          <ApplyAnimation job={applying} onClose={() => setApplying(null)}
            onDone={() => { addApplication(applying, "applied"); setApplying(null); }} />
        </div>
      )}

      {/* Tailored resume panel */}
      {tailored && (
        <div className="card" style={{ padding: 16, marginBottom: 14 }}>
          <div className="row between" style={{ marginBottom: 8 }}>
            <strong>Tailored for {tailored.job.title}</strong>
            <button className="btn sm" onClick={() => setTailored(null)}>Close</button>
          </div>
          {tailored.changes?.length > 0 && (
            <ul style={{ margin: "4px 0", paddingLeft: 18, fontSize: 13 }}>
              {tailored.changes.map((c, i) => <li key={i}>{c}</li>)}
            </ul>
          )}
          {tailored.gaps?.length > 0 && (
            <p style={{ fontSize: 13, color: "var(--bad)" }}>Honest gaps: {tailored.gaps.join(", ")}</p>
          )}
          <textarea className="input" style={{ marginTop: 8, minHeight: 140 }} readOnly value={tailored.tailored} />
        </div>
      )}

      {/* ── LIVE JOBS FROM GOOGLE ── */}
      <div style={{ marginBottom: 8 }}>
        <div className="row between" style={{ marginBottom: 8, flexWrap: "wrap", gap: 8 }}>
          <div className="row gap8" style={{ alignItems: "center" }}>
            <strong style={{ fontSize: 14 }}>Live Jobs from Google</strong>
            {liveInfo && <LiveDot />}
          </div>
          <div className="row gap8" style={{ alignItems: "center" }}>
            {liveInfo && ageDisplay && (
              <span className="muted" style={{ fontSize: 11 }}>
                Updated {ageDisplay} · refreshes every 5h
              </span>
            )}
            <button className="btn sm" onClick={() => fetchLive(true)} disabled={liveLoading}
              style={{ fontSize: 12 }}>
              {liveLoading ? "Fetching…" : "↻ Refresh"}
            </button>
          </div>
        </div>

        {liveLoading && !liveJobs.length && (
          <div className="card" style={{ padding: 16, textAlign: "center", color: "var(--muted)", fontSize: 13 }}>
            Fetching live jobs from Google…
          </div>
        )}

        {liveError && !liveJobs.length && (
          <div className="card" style={{ padding: 12, fontSize: 13, color: "var(--bad)" }}>
            {liveError}
            <span className="muted"> — Add a <strong>SERPAPI_KEY</strong> or <strong>GOOGLE_CSE_API_KEY</strong> in .env for real Google results.</span>
          </div>
        )}

        {liveJobs.length > 0 && (
          <div style={{ display: "flex", flexDirection: "column", gap: 12, marginBottom: 20 }}>
            {liveJobs.map((job) => <JobCard key={job.id} job={job} />)}
          </div>
        )}
      </div>

      {/* ── RESHIRE GENERATED JOBS ── */}
      {jobs.length > 0 && (
        <>
          <div style={{ fontSize: 13, fontWeight: 600, color: "var(--muted)", marginBottom: 8 }}>
            Reshire Suggested
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {jobs.map((job) => <JobCard key={job.id} job={job} />)}
          </div>
        </>
      )}
    </div>
  );
}
