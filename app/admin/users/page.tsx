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
  avatar_url?: string;
}

const planColor: Record<string, string> = { free: "#a8a29e", pro: "#5b52e8", premium: "#d97706" };
const planBg: Record<string, string>    = { free: "#f5f5f4", pro: "#ede9fe", premium: "#fef3c7" };

export default function AdminUsersPage() {
  const [users, setUsers]         = useState<UserRow[]>([]);
  const [total, setTotal]         = useState(0);
  const [page, setPage]           = useState(1);
  const [pages, setPages]         = useState(1);
  const [search, setSearch]       = useState("");
  const [planFilter, setPlanFilter] = useState("");
  const [loading, setLoading]     = useState(true);
  const [token, setToken]         = useState("");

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
      if (s) params.set("search", s);
      if (pl) params.set("plan", pl);

      const res = await fetch(`/api/admin/users?${params}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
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

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearch(e.target.value);
    setPage(1);
  };

  const handlePlan = (pl: string) => {
    setPlanFilter(pl);
    setPage(1);
  };

  return (
    <div style={{ background: "#f0ede8", minHeight: "100vh", fontFamily: "DM Sans, sans-serif" }}>
      <style>{`
        *, *::before, *::after { box-sizing: border-box; }
        .row-hover:hover { background:#fafaf9 !important; }
        .plan-btn { border:1px solid #e5e1da; background:#fff; padding:6px 14px; border-radius:99px; font-size:12px; font-weight:600; cursor:pointer; transition:all 0.15s; font-family:DM Sans,sans-serif; }
        .plan-btn.active { background:#1c1917; color:#fff; border-color:#1c1917; }

        /* Desktop table visible, mobile cards hidden */
        .users-table-wrap { overflow-x: auto; }
        .users-table { display: table; }
        .user-cards  { display: none; }

        /* Filter bar wrapping */
        .filter-bar { display: flex; align-items: center; gap: 12px; flex-wrap: wrap; }
        .filter-search { flex: 1; min-width: 200px; max-width: 320px; }

        @media (max-width: 700px) {
          .users-table { display: none; }
          .user-cards  { display: flex; flex-direction: column; gap: 10px; }
          .filter-bar  { gap: 8px; }
          .plan-btn    { padding: 5px 10px; font-size: 11px; }
        }
      `}</style>

      {/* Header */}
      <div style={{ padding: "28px 32px 0", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div>
          <h1 style={{ fontFamily: "Syne, sans-serif", fontSize: 24, fontWeight: 800, color: "#1c1917", margin: 0 }}>Members</h1>
          <p style={{ fontSize: 13, color: "#78716c", margin: "4px 0 0" }}>{total.toLocaleString()} total registered users</p>
        </div>
      </div>

      <div style={{ padding: "20px 32px", display: "flex", flexDirection: "column", gap: 20 }}>

        {/* Filters */}
        <div className="filter-bar">
          <input type="text" placeholder="Search by name or email…" value={search} onChange={handleSearch} className="filter-search"
            style={{ padding: "9px 14px", border: "1px solid #e5e1da", borderRadius: 10, fontSize: 13, fontFamily: "DM Sans, sans-serif", background: "#fff", outline: "none", width: "100%" }} />
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
            {["", "free", "pro", "premium"].map((pl) => (
              <button key={pl} className={`plan-btn${planFilter === pl ? " active" : ""}`} onClick={() => handlePlan(pl)}>
                {pl === "" ? "All" : pl.charAt(0).toUpperCase() + pl.slice(1)}
              </button>
            ))}
          </div>
        </div>

        {/* Desktop table */}
        <div className="users-table-wrap" style={{ background: "#fff", border: "1px solid #e5e1da", borderRadius: 14, overflow: "hidden" }}>
          <table className="users-table" style={{ width: "100%", borderCollapse: "collapse", minWidth: 600 }}>
            <thead>
              <tr style={{ background: "#fafaf9" }}>
                {["User", "Plan", "Resumes", "Credits Used", "Joined", ""].map((h) => (
                  <th key={h} style={{ padding: "12px 18px", textAlign: "left", fontSize: 11, fontWeight: 700, color: "#a8a29e", textTransform: "uppercase", letterSpacing: "0.06em", whiteSpace: "nowrap" }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                Array.from({ length: 8 }).map((_, i) => (
                  <tr key={i} style={{ borderTop: "1px solid #f5f5f4" }}>
                    {Array.from({ length: 6 }).map((__, j) => (
                      <td key={j} style={{ padding: "14px 18px" }}>
                        <div style={{ height: 14, borderRadius: 6, background: "linear-gradient(90deg,#f0ede8 25%,#e8e4de 50%,#f0ede8 75%)", backgroundSize: "200% 100%", animation: "shimmer 1.4s infinite" }} />
                      </td>
                    ))}
                  </tr>
                ))
              ) : users.length === 0 ? (
                <tr><td colSpan={6} style={{ padding: "40px", textAlign: "center", color: "#a8a29e", fontSize: 14 }}>No users found</td></tr>
              ) : users.map((u) => (
                <tr key={u.id} className="row-hover" style={{ borderTop: "1px solid #f5f5f4", cursor: "pointer" }}>
                  <td style={{ padding: "14px 18px" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                      <div style={{ width: 36, height: 36, borderRadius: "50%", flexShrink: 0, background: `hsl(${(u.email?.charCodeAt(0) ?? 0) * 7 % 360}, 55%, 65%)`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14, fontWeight: 700, color: "#fff" }}>
                        {(u.name || u.email || "?").charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <p style={{ fontSize: 13, fontWeight: 600, color: "#1c1917", margin: 0 }}>{u.name || "—"}</p>
                        <p style={{ fontSize: 11, color: "#a8a29e", margin: 0 }}>{u.email}</p>
                      </div>
                    </div>
                  </td>
                  <td style={{ padding: "14px 18px" }}>
                    <span style={{ padding: "3px 10px", borderRadius: 99, fontSize: 11, fontWeight: 700, background: planBg[u.plan] ?? "#f5f5f4", color: planColor[u.plan] ?? "#78716c", textTransform: "uppercase" }}>{u.plan}</span>
                  </td>
                  <td style={{ padding: "14px 18px", fontSize: 13, color: "#57534e", fontWeight: 600 }}>{u.resume_count}</td>
                  <td style={{ padding: "14px 18px" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <div style={{ flex: 1, maxWidth: 80, background: "#f0ede8", borderRadius: 99, height: 5 }}>
                        <div style={{ width: `${Math.min(100, Math.round((u.ai_credits_used / (u.ai_credits_limit || 10)) * 100))}%`, background: "#5b52e8", height: "100%", borderRadius: 99 }} />
                      </div>
                      <span style={{ fontSize: 12, color: "#78716c" }}>{u.ai_credits_used}/{u.ai_credits_limit}</span>
                    </div>
                  </td>
                  <td style={{ padding: "14px 18px", fontSize: 12, color: "#a8a29e", whiteSpace: "nowrap" }}>
                    {new Date(u.created_at).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                  </td>
                  <td style={{ padding: "14px 18px" }}>
                    <Link href={`/admin/users/${u.id}`} style={{ fontSize: 12, fontWeight: 600, color: "#5b52e8", textDecoration: "none", padding: "6px 14px", border: "1px solid #c4bffd", borderRadius: 8 }}>View →</Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Mobile cards */}
        <div className="user-cards">
          {loading ? (
            Array.from({ length: 5 }).map((_, i) => (
              <div key={i} style={{ background: "#fff", borderRadius: 14, height: 80, border: "1px solid #e5e1da", backgroundImage: "linear-gradient(90deg,#f0ede8 25%,#e8e4de 50%,#f0ede8 75%)", backgroundSize: "200% 100%", animation: "shimmer 1.4s infinite" }} />
            ))
          ) : users.length === 0 ? (
            <p style={{ textAlign: "center", color: "#a8a29e", fontSize: 14, padding: "32px 0" }}>No users found</p>
          ) : users.map((u) => (
            <Link key={u.id} href={`/admin/users/${u.id}`} style={{ display: "block", background: "#fff", border: "1px solid #e5e1da", borderRadius: 14, padding: "16px", textDecoration: "none" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <div style={{ width: 40, height: 40, borderRadius: "50%", flexShrink: 0, background: `hsl(${(u.email?.charCodeAt(0) ?? 0) * 7 % 360}, 55%, 65%)`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16, fontWeight: 700, color: "#fff" }}>
                  {(u.name || u.email || "?").charAt(0).toUpperCase()}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 3 }}>
                    <p style={{ fontSize: 14, fontWeight: 600, color: "#1c1917", margin: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{u.name || "—"}</p>
                    <span style={{ padding: "2px 8px", borderRadius: 99, fontSize: 10, fontWeight: 700, background: planBg[u.plan] ?? "#f5f5f4", color: planColor[u.plan] ?? "#78716c", textTransform: "uppercase", flexShrink: 0 }}>{u.plan}</span>
                  </div>
                  <p style={{ fontSize: 12, color: "#a8a29e", margin: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{u.email}</p>
                </div>
                <div style={{ textAlign: "right", flexShrink: 0 }}>
                  <p style={{ fontSize: 12, fontWeight: 600, color: "#5b52e8", margin: "0 0 2px" }}>{u.resume_count} resumes</p>
                  <p style={{ fontSize: 11, color: "#a8a29e", margin: 0 }}>{new Date(u.created_at).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}</p>
                </div>
              </div>
            </Link>
          ))}
        </div>

        {/* Pagination */}
        {pages > 1 && (
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}>
            <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}
              style={{ padding: "7px 16px", border: "1px solid #e5e1da", borderRadius: 9, background: "#fff", fontSize: 13, cursor: page === 1 ? "default" : "pointer", color: page === 1 ? "#a8a29e" : "#1c1917", fontFamily: "DM Sans, sans-serif" }}>
              ← Prev
            </button>
            <span style={{ fontSize: 13, color: "#78716c" }}>Page {page} of {pages}</span>
            <button onClick={() => setPage(p => Math.min(pages, p + 1))} disabled={page === pages}
              style={{ padding: "7px 16px", border: "1px solid #e5e1da", borderRadius: 9, background: "#fff", fontSize: 13, cursor: page === pages ? "default" : "pointer", color: page === pages ? "#a8a29e" : "#1c1917", fontFamily: "DM Sans, sans-serif" }}>
              Next →
            </button>
          </div>
        )}

      </div>
    </div>
  );
}
