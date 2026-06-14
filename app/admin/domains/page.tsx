"use client";
import { useEffect, useState, useCallback } from "react";
import { supabase } from "@/lib/supabase";
import { ShieldCheck, XCircle, CheckCircle, Clock, AlertCircle } from "lucide-react";

interface DomainRequest {
  id: string;
  userId: string;
  portfolioId: string;
  requestedDomain: string;
  status: "pending" | "active" | "rejected";
  adminNote?: string;
  createdAt: string;
  portfolio?: {
    slug: string;
  };
}

export default function AdminDomainsPage() {
  const [loading, setLoading] = useState(true);
  const [requests, setRequests] = useState<DomainRequest[]>([]);
  const [rejectId, setRejectId] = useState<string | null>(null);
  const [rejectNote, setRejectNote] = useState("");
  const [submitting, setSubmitting] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) return;
      
      const res = await fetch("/api/admin/domain", {
        headers: { Authorization: `Bearer ${session.access_token}` },
      });
      const data = await res.json();
      if (res.ok) {
        setRequests(data ?? []);
      }
    } catch (err) {
      console.error("Failed to load domain requests:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleApprove = async (id: string) => {
    if (!confirm("Are you sure you want to approve this custom domain request?")) return;
    setSubmitting(id);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) return;

      const res = await fetch(`/api/admin/domain/${id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${session.access_token}`,
        },
        body: JSON.stringify({ status: "active" }),
      });

      if (res.ok) {
        alert("Domain request approved successfully!");
        load();
      } else {
        const data = await res.json();
        alert(data.error || "Failed to approve domain");
      }
    } catch {
      alert("Error submitting request");
    } finally {
      setSubmitting(null);
    }
  };

  const handleRejectSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rejectId || !rejectNote.trim()) return;
    setSubmitting(rejectId);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) return;

      const res = await fetch(`/api/admin/domain/${rejectId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${session.access_token}`,
        },
        body: JSON.stringify({ status: "rejected", adminNote: rejectNote }),
      });

      if (res.ok) {
        alert("Domain request rejected.");
        setRejectId(null);
        setRejectNote("");
        load();
      } else {
        const data = await res.json();
        alert(data.error || "Failed to reject domain");
      }
    } catch {
      alert("Error submitting request");
    } finally {
      setSubmitting(null);
    }
  };

  return (
    <div style={{ background: "#f0ede8", minHeight: "100vh", padding: "32px 36px" }}>
      <style>{`
        @keyframes fadeUp { from{opacity:0;transform:translateY(12px)} to{opacity:1;transform:translateY(0)} }
        .fu { animation: fadeUp 0.3s ease forwards; }
        .admin-card {
          background: #fff; border: 1px solid #e5e1da; border-radius: 16px;
          padding: 24px; box-shadow: 0 4px 20px rgba(0,0,0,0.02);
        }
        .adm-table { width:100%; border-collapse:collapse; min-width:600px; }
        .adm-th { padding:12px 18px; text-align:left; font-size:10px; font-weight:700; color:#a8a29e; text-transform:uppercase; letter-spacing:0.07em; background:#fafaf9; }
        .adm-td { padding:14px 18px; font-size:13px; color:#1c1917; border-top:1px solid #f5f5f4; }
        .adm-btn-ok { padding:6px 12px; font-size:12px; font-weight:700; background:#10b981; color:white; border:none; border-radius:6px; cursor:pointer; }
        .adm-btn-ok:hover { background:#059669; }
        .adm-btn-no { padding:6px 12px; font-size:12px; font-weight:700; background:#ef4444; color:white; border:none; border-radius:6px; cursor:pointer; }
        .adm-btn-no:hover { background:#dc2626; }
        .status-badge { padding:3px 8px; border-radius:99px; font-size:11px; font-weight:700; text-transform:uppercase; display:inline-flex; align-items:center; gap:4px; }
      `}</style>

      {/* Header */}
      <div style={{ marginBottom: 24 }} className="fu">
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <span style={{ fontSize: 24 }}>🌐</span>
          <h1 style={{ fontFamily: "Syne, sans-serif", fontSize: 28, fontWeight: 800, color: "#1c1917", margin: 0 }}>
            Custom Domains approval
          </h1>
        </div>
        <p style={{ fontSize: 13, color: "#78716c", margin: "4px 0 0" }}>
          Approve or reject custom branded domain mappings requested by users
        </p>
      </div>

      {loading ? (
        <div style={{ padding: 40, textAlign: "center" }}>Loading domain requests...</div>
      ) : (
        <div className="admin-card fu" style={{ animationDelay: "0.1s" }}>
          {requests.length === 0 ? (
            <div style={{ padding: 40, textAlign: "center" }}>
              <p style={{ fontSize: 32, margin: "0 0 8px" }}>🕊️</p>
              <p style={{ fontSize: 14, color: "#78716c", margin: 0 }}>No custom domain requests found.</p>
            </div>
          ) : (
            <div style={{ overflowX: "auto" }}>
              <table className="adm-table">
                <thead>
                  <tr>
                    <th className="adm-th">Requested Domain</th>
                    <th className="adm-th">Portfolio Slug</th>
                    <th className="adm-th">User ID</th>
                    <th className="adm-th">Requested At</th>
                    <th className="adm-th">Status</th>
                    <th className="adm-th">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {requests.map((req) => (
                    <tr key={req.id}>
                      <td className="adm-td" style={{ fontWeight: 700, color: "#4f46e5" }}>{req.requestedDomain}</td>
                      <td className="adm-td">{req.portfolio?.slug || "N/A"}</td>
                      <td className="adm-td" style={{ fontSize: 11, color: "#6b7280" }}>{req.userId}</td>
                      <td className="adm-td" style={{ color: "#78716c" }}>
                        {new Date(req.createdAt).toLocaleDateString("en-IN", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </td>
                      <td className="adm-td">
                        <span
                          className="status-badge"
                          style={{
                            background:
                              req.status === "active"
                                ? "rgba(16,185,129,0.1)"
                                : req.status === "pending"
                                ? "rgba(245,158,11,0.1)"
                                : "rgba(239,68,68,0.1)",
                            color:
                              req.status === "active"
                                ? "#10b981"
                                : req.status === "pending"
                                ? "#f59e0b"
                                : "#ef4444",
                          }}
                        >
                          {req.status === "active" && <CheckCircle size={12} />}
                          {req.status === "pending" && <Clock size={12} />}
                          {req.status === "rejected" && <XCircle size={12} />}
                          {req.status}
                        </span>
                        {req.status === "rejected" && req.adminNote && (
                          <div style={{ fontSize: 11, color: "#ef4444", marginTop: 4 }}>
                            Note: {req.adminNote}
                          </div>
                        )}
                      </td>
                      <td className="adm-td">
                        {req.status === "pending" && (
                          <div style={{ display: "flex", gap: 8 }}>
                            <button
                              disabled={submitting === req.id}
                              onClick={() => handleApprove(req.id)}
                              className="adm-btn-ok"
                            >
                              Approve
                            </button>
                            <button
                              disabled={submitting === req.id}
                              onClick={() => setRejectId(req.id)}
                              className="adm-btn-no"
                            >
                              Reject
                            </button>
                          </div>
                        )}
                        {req.status !== "pending" && (
                          <span style={{ color: "#9ca3af", fontStyle: "italic" }}>No action needed</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Reject Modal */}
      {rejectId && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(0,0,0,0.5)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 1000,
          }}
          onClick={() => setRejectId(null)}
        >
          <form
            onSubmit={handleRejectSubmit}
            onClick={(e) => e.stopPropagation()}
            style={{ background: "white", padding: 24, borderRadius: 16, width: "100%", maxWidth: 400 }}
          >
            <h3 style={{ fontSize: 16, fontWeight: 700, margin: "0 0 10px" }}>Reject Domain Request</h3>
            <p style={{ fontSize: 12, color: "#6b7280", margin: "0 0 16px" }}>
              Provide a reason to display to the user.
            </p>
            <textarea
              required
              rows={3}
              placeholder="e.g., Domain is not pointed to our nameservers."
              value={rejectNote}
              onChange={(e) => setRejectNote(e.target.value)}
              style={{
                width: "100%",
                padding: "8px 12px",
                border: "1px solid #e5e7eb",
                borderRadius: 8,
                fontSize: 13,
                marginBottom: 16,
                outline: "none",
              }}
            />
            <div style={{ display: "flex", justifyContent: "flex-end", gap: 10 }}>
              <button
                type="button"
                onClick={() => setRejectId(null)}
                style={{
                  background: "none",
                  border: "1px solid #e5e7eb",
                  borderRadius: 8,
                  padding: "8px 16px",
                  fontSize: 13,
                  cursor: "pointer",
                }}
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting === rejectId}
                style={{
                  background: "#ef4444",
                  color: "white",
                  border: "none",
                  borderRadius: 8,
                  padding: "8px 16px",
                  fontSize: 13,
                  cursor: "pointer",
                }}
              >
                Reject Request
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
