"use client";
import { useEffect, useState, useCallback } from "react";
import { supabase } from "@/lib/supabase";

interface AdminJob {
  id: string;
  title: string;
  company: string;
  location: string;
  description: string;
  tech_stack: string;
  apply_url: string;
  source: "linkedin" | "naukri" | "other";
  plan_required: "pro" | "gold";
  created_at: string;
}

const SOURCE_META = {
  linkedin: { color: "#0077b5", bg: "rgba(0,119,181,0.1)", label: "LinkedIn" },
  naukri:   { color: "#e05a2b", bg: "rgba(224,90,43,0.1)",  label: "Naukri" },
  other:    { color: "#5b52e8", bg: "rgba(91,82,232,0.1)",  label: "Other Portal" },
};

const PLAN_META = {
  pro:  { color: "#5b52e8", bg: "rgba(91,82,232,0.08)",  border: "rgba(91,82,232,0.2)",  label: "Pro & Gold" },
  gold: { color: "#d97706", bg: "rgba(217,119,6,0.08)",  border: "rgba(217,119,6,0.25)", label: "👑 Gold Only" },
};

export default function AdminJobsPage() {
  const [jobs, setJobs] = useState<AdminJob[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [token, setToken] = useState("");

  // Form State
  const [title, setTitle] = useState("");
  const [company, setCompany] = useState("");
  const [location, setLocation] = useState("");
  const [description, setDescription] = useState("");
  const [techStack, setTechStack] = useState("");
  const [applyUrl, setApplyUrl] = useState("");
  const [source, setSource] = useState<"linkedin" | "naukri" | "other">("linkedin");
  const [planRequired, setPlanRequired] = useState<"pro" | "gold">("pro");
  const [formError, setFormError] = useState("");
  const [formSuccess, setFormSuccess] = useState("");

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session) setToken(session.access_token);
    });
  }, []);

  const fetchJobs = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    try {
      const res = await fetch("/api/admin/jobs", {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      setJobs(data.jobs ?? []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    if (token) fetchJobs();
  }, [token, fetchJobs]);

  const handleAddJob = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");
    setFormSuccess("");

    if (!title.trim() || !company.trim() || !location.trim() || !description.trim() || !techStack.trim() || !applyUrl.trim()) {
      setFormError("All fields are required.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/admin/jobs", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          title, company, location, description,
          tech_stack: techStack, apply_url: applyUrl,
          source, plan_required: planRequired
        })
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to add job.");

      setFormSuccess(`Job published successfully! Visible to: ${PLAN_META[planRequired].label} users.`);
      setTitle(""); setCompany(""); setLocation("");
      setDescription(""); setTechStack(""); setApplyUrl("");
      setSource("linkedin"); setPlanRequired("pro");
      fetchJobs();
    } catch (err: any) {
      setFormError(err.message || "Something went wrong.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteJob = async (id: string) => {
    if (!confirm("Are you sure you want to delete this job?")) return;
    try {
      const res = await fetch(`/api/admin/jobs?id=${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` }
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to delete job.");
      }
      setJobs(prev => prev.filter(job => job.id !== id));
    } catch (err: any) {
      alert(err.message || "Something went wrong.");
    }
  };

  return (
    <div style={{ background: "#f0ede8", minHeight: "100vh", fontFamily: "DM Sans, sans-serif" }}>
      <style>{`
        *, *::before, *::after { box-sizing: border-box; }
        .admin-form-group { display: flex; flex-direction: column; gap: 4px; margin-bottom: 12px; }
        .admin-label { font-size: 12px; font-weight: 600; color: #57534e; display: block; }
        .admin-input { padding: 9px 12px; border: 1px solid #e5e1da; border-radius: 9px; font-size: 13px; font-family: DM Sans,sans-serif; background: #fff; outline: none; width: 100%; transition: border-color 0.15s; }
        .admin-input:focus { border-color: #5b52e8; }
        .admin-btn { padding: 10px 18px; border-radius: 9px; font-size: 13px; font-weight: 700; border: none; cursor: pointer; transition: opacity 0.15s; }
        .row-hover:hover { background: #f9f7f4 !important; }
        .plan-toggle { display: flex; gap: 0; border: 1px solid #e5e1da; border-radius: 9px; overflow: hidden; }
        .plan-toggle-btn { flex: 1; padding: 9px 12px; font-size: 12px; font-weight: 700; border: none; cursor: pointer; font-family: DM Sans,sans-serif; transition: all 0.15s; }
      `}</style>

      {/* Header */}
      <div style={{ padding: "32px 36px 0", display: "flex", alignItems: "flex-start", justifyContent: "space-between", flexWrap: "wrap", gap: 12 }}>
        <div>
          <h1 style={{ fontFamily: "Syne, sans-serif", fontSize: 28, fontWeight: 800, color: "#1c1917", margin: 0 }}>
            🤖 Chrome Agent Jobs
          </h1>
          <p style={{ fontSize: 13, color: "#78716c", margin: "4px 0 0" }}>
            Publish job listings that appear directly in the Chrome Agent for Pro & Gold users.
          </p>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <div style={{ padding: "6px 14px", borderRadius: 99, background: "rgba(91,82,232,0.08)", border: "1px solid rgba(91,82,232,0.2)", fontSize: 11, fontWeight: 700, color: "#5b52e8" }}>
            ⚡ Pro: {jobs.filter(j => j.plan_required === "pro").length} jobs
          </div>
          <div style={{ padding: "6px 14px", borderRadius: 99, background: "rgba(217,119,6,0.08)", border: "1px solid rgba(217,119,6,0.25)", fontSize: 11, fontWeight: 700, color: "#d97706" }}>
            👑 Gold: {jobs.filter(j => j.plan_required === "gold").length} exclusive
          </div>
        </div>
      </div>

      <div style={{ padding: "20px 36px", display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24, alignItems: "start" }}>

        {/* Left Side: Form */}
        <div style={{ background: "#fff", border: "1px solid #e5e1da", borderRadius: 16, padding: 24 }}>
          <h2 style={{ fontFamily: "Syne, sans-serif", fontSize: 18, fontWeight: 700, color: "#1c1917", margin: "0 0 16px" }}>
            Publish New Job Listing
          </h2>

          <form onSubmit={handleAddJob}>
            {formError && (
              <div style={{ padding: "10px 14px", background: "#fef2f2", border: "1px solid #fee2e2", borderRadius: 9, fontSize: 12, color: "#991b1b", marginBottom: 14 }}>
                ⚠️ {formError}
              </div>
            )}
            {formSuccess && (
              <div style={{ padding: "10px 14px", background: "#f0fdf4", border: "1px solid #dcfce7", borderRadius: 9, fontSize: 12, color: "#166534", marginBottom: 14 }}>
                ✓ {formSuccess}
              </div>
            )}

            <div className="admin-form-group">
              <label className="admin-label">Role Title</label>
              <input type="text" className="admin-input" value={title} onChange={e => setTitle(e.target.value)} placeholder="e.g. Senior Frontend Engineer" />
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
              <div className="admin-form-group">
                <label className="admin-label">Company Name</label>
                <input type="text" className="admin-input" value={company} onChange={e => setCompany(e.target.value)} placeholder="e.g. Stripe" />
              </div>
              <div className="admin-form-group">
                <label className="admin-label">Location</label>
                <input type="text" className="admin-input" value={location} onChange={e => setLocation(e.target.value)} placeholder="e.g. Bengaluru (Hybrid)" />
              </div>
            </div>

            <div className="admin-form-group">
              <label className="admin-label">Tech Stack (comma separated)</label>
              <input type="text" className="admin-input" value={techStack} onChange={e => setTechStack(e.target.value)} placeholder="e.g. React, TypeScript, Next.js" />
            </div>

            <div className="admin-form-group">
              <label className="admin-label">Job Apply URL</label>
              <input type="url" className="admin-input" value={applyUrl} onChange={e => setApplyUrl(e.target.value)} placeholder="e.g. https://www.linkedin.com/jobs/view/..." />
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
              <div className="admin-form-group">
                <label className="admin-label">Job Portal Source</label>
                <select className="admin-input" value={source} onChange={e => setSource(e.target.value as any)}>
                  <option value="linkedin">LinkedIn</option>
                  <option value="naukri">Naukri</option>
                  <option value="other">Other Portal</option>
                </select>
              </div>

              <div className="admin-form-group">
                <label className="admin-label">Visible To (Plan)</label>
                <div className="plan-toggle">
                  <button type="button" className="plan-toggle-btn"
                    style={{ background: planRequired === "pro" ? "#5b52e8" : "#f5f5f5", color: planRequired === "pro" ? "white" : "#57534e" }}
                    onClick={() => setPlanRequired("pro")}>
                    ⚡ Pro & Gold
                  </button>
                  <button type="button" className="plan-toggle-btn"
                    style={{ background: planRequired === "gold" ? "#d97706" : "#f5f5f5", color: planRequired === "gold" ? "white" : "#57534e" }}
                    onClick={() => setPlanRequired("gold")}>
                    👑 Gold Only
                  </button>
                </div>
              </div>
            </div>

            <div className="admin-form-group">
              <label className="admin-label">Job Description</label>
              <textarea className="admin-input" rows={4} value={description} onChange={e => setDescription(e.target.value)}
                placeholder="Enter brief job description or requirements summary..." style={{ resize: "vertical" }} />
            </div>

            {/* Plan preview */}
            <div style={{ padding: "10px 14px", background: PLAN_META[planRequired].bg, border: `1px solid ${PLAN_META[planRequired].border}`,
              borderRadius: 9, fontSize: 12, color: PLAN_META[planRequired].color, marginBottom: 12 }}>
              This job will be visible to: <strong>{PLAN_META[planRequired].label}</strong> users in the Chrome Agent
            </div>

            <button type="submit" disabled={submitting} className="admin-btn"
              style={{ background: planRequired === "gold" ? "#d97706" : "#5b52e8", color: "#fff", width: "100%", marginTop: 4, opacity: submitting ? 0.7 : 1 }}>
              {submitting ? "Publishing..." : `Publish to ${PLAN_META[planRequired].label} Users`}
            </button>
          </form>
        </div>

        {/* Right Side: Active Jobs List */}
        <div style={{ background: "#fff", border: "1px solid #e5e1da", borderRadius: 16, overflow: "hidden" }}>
          <div style={{ padding: "16px 20px", borderBottom: "1px solid #f5f5f4", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <h2 style={{ fontFamily: "Syne, sans-serif", fontSize: 16, fontWeight: 700, color: "#1c1917", margin: 0 }}>
              Active Listings
            </h2>
            <span style={{ fontSize: 11, fontWeight: 700, padding: "3px 9px", borderRadius: 99, background: "#f0ede8", color: "#57534e" }}>
              {jobs.length} total
            </span>
          </div>

          <div style={{ maxHeight: "650px", overflowY: "auto" }}>
            {loading ? (
              <div style={{ padding: 40, textAlign: "center", color: "#a8a29e", fontSize: 13 }}>Loading jobs...</div>
            ) : jobs.length === 0 ? (
              <div style={{ padding: 40, textAlign: "center", color: "#a8a29e", fontSize: 13 }}>No active jobs. Add one to get started!</div>
            ) : (
              jobs.map((job) => {
                const meta = SOURCE_META[job.source] || SOURCE_META.other;
                const planMeta = PLAN_META[job.plan_required] || PLAN_META.pro;
                return (
                  <div key={job.id} className="row-hover" style={{ padding: "16px 20px", borderBottom: "1px solid #f5f5f4", display: "flex", justifyContent: "space-between", gap: 12 }}>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap", marginBottom: 4 }}>
                        <strong style={{ fontSize: 14, color: "#1c1917", fontFamily: "Syne, sans-serif" }}>{job.title}</strong>
                        <span style={{ padding: "2px 7px", borderRadius: 99, fontSize: 9, fontWeight: 800, background: meta.bg, color: meta.color, textTransform: "uppercase" }}>
                          {meta.label}
                        </span>
                        <span style={{ padding: "2px 7px", borderRadius: 99, fontSize: 9, fontWeight: 800, background: planMeta.bg, color: planMeta.color, border: `1px solid ${planMeta.border}`, textTransform: "uppercase" }}>
                          {planMeta.label}
                        </span>
                      </div>
                      <div style={{ fontSize: 12, color: "#5b52e8", fontWeight: 600, marginBottom: 4 }}>
                        {job.company} · <span style={{ color: "#a8a29e", fontWeight: 400 }}>{job.location}</span>
                      </div>
                      <p style={{ fontSize: 12, color: "#78716c", margin: "0 0 6px", lineHeight: 1.4, overflow: "hidden", textOverflow: "ellipsis", display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical" }}>
                        {job.description}
                      </p>
                      <div style={{ display: "flex", flexWrap: "wrap", gap: 4, marginBottom: 6 }}>
                        {(job.tech_stack || "").split(",").map((tech, idx) => (
                          <span key={idx} style={{ fontSize: 10, background: "#f5f5f5", color: "#57534e", padding: "1px 6px", borderRadius: 12, border: "1px solid #e5e1da" }}>
                            {tech.trim()}
                          </span>
                        ))}
                      </div>
                      <a href={job.apply_url} target="_blank" rel="noopener noreferrer" style={{ fontSize: 11, color: "#5b52e8", textDecoration: "underline", wordBreak: "break-all" }}>
                        {job.apply_url}
                      </a>
                    </div>
                    <div style={{ display: "flex", alignItems: "center", flexShrink: 0 }}>
                      <button onClick={() => handleDeleteJob(job.id)}
                        style={{ padding: "8px", border: "1px solid #fecaca", borderRadius: 8, background: "#fef2f2", cursor: "pointer", color: "#dc2626" }}
                        title="Delete Job">
                        🗑️
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
