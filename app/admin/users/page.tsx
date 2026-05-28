"use client";
import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";

interface UserRow {
  id: string;
  name: string;
  email: string;
  plan: string;
  created_at: string;
  ai_credits_used: number;
  ai_credits_limit: number;
  resume_count: number;
}

const PLAN_META: Record<string, { color: string; bg: string; label: string; icon: string }> = {
  free:    { color: "#78716c", bg: "rgba(120,113,108,0.10)", label: "Free",  icon: "👤" },
  pro:     { color: "#3b82f6", bg: "rgba(59,130,246,0.12)",  label: "Pro",   icon: "⚡" },
  premium: { color: "#d4a017", bg: "rgba(212,160,23,0.12)",  label: "Gold",  icon: "👑" },
};

export default function AdminUsersPage() {
  const [users, setUsers]           = useState<UserRow[]>([]);
  const [total, setTotal]           = useState(0);
  const [page, setPage]             = useState(1);
  const [pages, setPages]           = useState(1);
  const [search, setSearch]         = useState("");
  const [planFilter, setPlanFilter] = useState("");
  const [loading, setLoading]       = useState(true);
  const [token, setToken]           = useState("");

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session) setToken(session.access_token);
    });
  }, []);

  const fetchUsers = useCallback(async (p: number, s: string, pl: string) => {
    if (!token) return;
    setLoading(true);
    try {
      const params = new URLSearchParams({ page: String(p) });
      if (s)  params.set("search", s);
      if (pl) params.set("plan", pl);
      const res  = await fetch(`/api/admin/users?${params}`, { headers: { Authorization: `Bearer ${token}` } });
      const data = await res.json();
      setUsers(data.users ?? []);
      setTotal(data.total ?? 0);
      setPages(data.pages ?? 1);
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    if (token) fetchUsers(page, search, planFilter);
  }, [token, page, search, planFilter, fetchUsers]);

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => { setSearch(e.target.value); setPage(1); };
  const handlePlan   = (pl: string) => { setPlanFilter(pl); setPage(1); };

  return (
    <div style={{ background: "#f0ede8", minHeight: "100vh", fontFamily: "DM Sans, sans-serif" }}>
      <style>{`
        *, *::before, *::after { box-sizing: border-box; }
        @keyframes shimmer { from{background-position:-200% 0} to{background-position:200% 0} }
        .row-hover:hover { background: #f9f7f4 !important; cursor: pointer; }
        .plan-filter-btn {
          border: 1px solid #e5e1da; background: #fff; padding: 7px 16px;
          border-radius: 99px; font-size: 12px; font-weight: 600;
          cursor: pointer; transition: all 0.15s; font-family: DM Sans,sans-serif; color: #57534e;
        }
        .plan-filter-btn:hover { border-color: #a8a29e; }
        .plan-filter-btn.active { background: #1c1917; color: #fff; border-color: #1c1917; }
        .search-inp { padding: 10px 16px; border: 1px solid #e5e1da; border-radius: 11px; font-size: 13px; font-family: DM Sans,sans-serif; background: #fff; outline: none; width: 100%; transition: border-color 0.15s; }
        .search-inp:focus { border-color: #5b52e8; box-shadow: 0 0 0 3px rgba(91,82,232,0.10); }
        .users-table { display: table; }
        .user-cards  { display: none; }
        .filter-bar  { display: flex; align-items: center; gap: 12px; flex-wrap: wrap; }
        .filter-search { flex: 1; min-width: 220px; max-width: 340px; }
        @media (max-width: 700px) {
          .users-table { display: none; }
          .user-cards  { display: flex; flex-direction: column; gap: 10px; }
          .filter-bar  { gap: 8px; }
        }
      `}</style>

      {/* Header */}
      <div style={{ padding: "32px 36px 0", display: "flex", alignItems: "flex-start", justifyContent: "space-between", flexWrap: "wrap", gap: 12 }}>
        <div>
          <h1 style={{ fontFamily: "Syne, sans-serif", fontSize: 28, fontWeight: 800, color: "#1c1917", margin: 0 }}>Members</h1>
          <p style={{ fontSize: 13, color: "#78716c", margin: "4px 0 0" }}>
            {total.toLocaleString()} total registered users
          </p>
        </div>
        {/* Summary badges */}
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          {(["free","pro","premium"] as const).map(p => (
            <div key={p} style={{ padding: "6px 14px", borderRadius: 99, background: PLAN_META[p].bg, border: `1px solid ${PLAN_META[p].color}33` }}>
              <span style={{ fontSize: 12, fontWeight: 700, color: PLAN_META[p].color }}>{PLAN_META[p].icon} {PLAN_META[p].label}</span>
            </div>
          ))}
        </div>
      </div>

      <div style={{ padding: "20px 36px", display: "flex", flexDirection: "column", gap: 20 }}>

        {/* Filters */}
        <div className="filter-bar">
          <div className="filter-search">
            <input type="text" placeholder="🔍  Search by name or email…" value={search} onChange={handleSearch} className="search-inp" />
          </div>
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
            {["", "free", "pro", "premium"].map((pl) => (
              <button key={pl} className={`plan-filter-btn${planFilter === pl ? " active" : ""}`} onClick={() => handlePlan(pl)}>
                {pl === "" ? "All Plans" : `${PLAN_META[pl].icon} ${PLAN_META[pl].label}`}
              </button>
            ))}
          </div>
        </div>

        {/* Desktop table */}
        <div style={{ background: "#fff", border: "1px solid #e5e1da", borderRadius: 16, overflow: "hidden" }}>
          <table className="users-table" style={{ width: "100%", borderCollapse: "collapse", minWidth: 640 }}>
            <thead>
              <tr style={{ background: "#fafaf9" }}>
                {["User", "Plan", "Resumes", "Credits Used", "Joined", ""].map((h) => (
                  <th key={h} style={{ padding: "12px 18px", textAlign: "left", fontSize: 10, fontWeight: 700, color: "#a8a29e", textTransform: "uppercase", letterSpacing: "0.07em", whiteSpace: "nowrap" }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading
                ? Array.from({ length: 8 }).map((_, i) => (
                    <tr key={i} style={{ borderTop: "1px solid #f5f5f4" }}>
                      {Array.from({ length: 6 }).map((__, j) => (
                        <td key={j} style={{ padding: "14px 18px" }}>
                          <div style={{ height: 13, borderRadius: 6, background: "linear-gradient(90deg,#f0ede8 25%,#e8e4de 50%,#f0ede8 75%)", backgroundSize: "200% 100%", animation: "shimmer 1.4s infinite" }} />
                        </td>
                      ))}
                    </tr>
                  ))
                : users.length === 0
                ? (
                  <tr><td colSpan={6} style={{ padding: "48px", textAlign: "center", color: "#a8a29e", fontSize: 14 }}>No users found</td></tr>
                )
                : users.map((u) => {
                  const meta = PLAN_META[u.plan] ?? PLAN_META.free;
                  const creditPct = Math.min(100, Math.round((u.ai_credits_used / (u.ai_credits_limit || 10)) * 100));
                  return (
                    <tr key={u.id} className="row-hover" style={{ borderTop: "1px solid #f5f5f4" }}
                      onClick={() => window.location.href = `/admin/users/${u.id}`}>
                      <td style={{ padding: "14px 18px" }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                          <div style={{ width: 36, height: 36, borderRadius: "50%", flexShrink: 0, background: `hsl(${(u.email?.charCodeAt(0) ?? 65) * 7 % 360},55%,65%)`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14, fontWeight: 700, color: "#fff" }}>
                            {(u.name || u.email || "?").charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <p style={{ fontSize: 13, fontWeight: 600, color: "#1c1917", margin: 0 }}>{u.name || "—"}</p>
                            <p style={{ fontSize: 11, color: "#a8a29e", margin: 0 }}>{u.email}</p>
                          </div>
                        </div>
                      </td>
                      <td style={{ padding: "14px 18px" }}>
                        <span style={{ padding: "3px 10px", borderRadius: 99, fontSize: 11, fontWeight: 700, background: meta.bg, color: meta.color, textTransform: "uppercase" }}>
                          {meta.icon} {meta.label}
                        </span>
                      </td>
                      <td style={{ padding: "14px 18px", fontSize: 13, color: "#57534e", fontWeight: 600 }}>{u.resume_count}</td>
                      <td style={{ padding: "14px 18px" }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                          <div style={{ flex: 1, maxWidth: 70, background: "#f0ede8", borderRadius: 99, height: 5 }}>
                            <div style={{ width: `${creditPct}%`, background: creditPct > 80 ? "#ef4444" : "#5b52e8", height: "100%", borderRadius: 99 }} />
                          </div>
                          <span style={{ fontSize: 11, color: "#78716c", whiteSpace: "nowrap" }}>{u.ai_credits_used}/{u.ai_credits_limit}</span>
                        </div>
                      </td>
                      <td style={{ padding: "14px 18px", fontSize: 11, color: "#a8a29e", whiteSpace: "nowrap" }}>
                        {new Date(u.created_at).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                      </td>
                      <td style={{ padding: "14px 18px" }} onClick={e => e.stopPropagation()}>
                        <Link href={`/admin/users/${u.id}`} style={{ fontSize: 12, fontWeight: 600, color: "#5b52e8", textDecoration: "none", padding: "6px 14px", border: "1px solid #c4bffd", borderRadius: 8, whiteSpace: "nowrap" }}>
                          Manage →
                        </Link>
                      </td>
                    </tr>
                  );
                })}
            </tbody>
          </table>

          {/* Mobile cards */}
          <div className="user-cards" style={{ padding: 16 }}>
            {loading
              ? Array.from({ length: 5 }).map((_, i) => (
                  <div key={i} style={{ height: 80, borderRadius: 12, background: "linear-gradient(90deg,#f0ede8 25%,#e8e4de 50%,#f0ede8 75%)", backgroundSize: "200% 100%", animation: "shimmer 1.4s infinite" }} />
                ))
              : users.map((u) => {
                const meta = PLAN_META[u.plan] ?? PLAN_META.free;
                return (
                  <Link key={u.id} href={`/admin/users/${u.id}`} style={{ display: "block", background: "#fff", border: "1px solid #e5e1da", borderRadius: 12, padding: "14px 16px", textDecoration: "none" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                      <div style={{ width: 40, height: 40, borderRadius: "50%", flexShrink: 0, background: `hsl(${(u.email?.charCodeAt(0) ?? 65) * 7 % 360},55%,65%)`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16, fontWeight: 700, color: "#fff" }}>
                        {(u.name || u.email || "?").charAt(0).toUpperCase()}
                      </div>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 2 }}>
                          <p style={{ fontSize: 14, fontWeight: 600, color: "#1c1917", margin: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{u.name || "—"}</p>
                          <span style={{ padding: "2px 8px", borderRadius: 99, fontSize: 10, fontWeight: 700, background: meta.bg, color: meta.color, textTransform: "uppercase", flexShrink: 0 }}>{meta.label}</span>
                        </div>
                        <p style={{ fontSize: 11, color: "#a8a29e", margin: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{u.email}</p>
                      </div>
                      <div style={{ textAlign: "right", flexShrink: 0 }}>
                        <p style={{ fontSize: 12, fontWeight: 600, color: "#5b52e8", margin: "0 0 2px" }}>{u.resume_count} resumes</p>
                        <p style={{ fontSize: 11, color: "#a8a29e", margin: 0 }}>{new Date(u.created_at).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}</p>
                      </div>
                    </div>
                  </Link>
                );
              })}
          </div>
        </div>

        {/* Pagination */}
        {pages > 1 && (
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}>
            <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}
              style={{ padding: "8px 18px", border: "1px solid #e5e1da", borderRadius: 10, background: "#fff", fontSize: 13, cursor: page === 1 ? "not-allowed" : "pointer", color: page === 1 ? "#a8a29e" : "#1c1917", fontFamily: "DM Sans, sans-serif", opacity: page === 1 ? 0.5 : 1 }}>
              ← Prev
            </button>
            <span style={{ fontSize: 13, color: "#78716c", padding: "0 8px" }}>Page {page} of {pages}</span>
            <button onClick={() => setPage(p => Math.min(pages, p + 1))} disabled={page === pages}
              style={{ padding: "8px 18px", border: "1px solid #e5e1da", borderRadius: 10, background: "#fff", fontSize: 13, cursor: page === pages ? "not-allowed" : "pointer", color: page === pages ? "#a8a29e" : "#1c1917", fontFamily: "DM Sans, sans-serif", opacity: page === pages ? 0.5 : 1 }}>
              Next →
            </button>
          </div>
        )}

      </div>
    </div>
  );
}
