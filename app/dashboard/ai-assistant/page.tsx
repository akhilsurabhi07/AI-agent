"use client";
import { useState, useRef, useEffect } from "react";
import DashboardHeader from "@/components/dashboard/DashboardHeader";
import { resumeToText } from "@/lib/resume-to-text";
import { mockResumes } from "@/lib/data";
import { supabase } from "@/lib/supabase";
import type { Resume } from "@/types";

interface Msg {
  id: string;
  role: "user" | "assistant";
  content: string;
  streaming?: boolean;
}

const quickPrompts = [
  "Improve my resume summary",
  "Make it ATS-friendly",
  "Customize for Data Analyst role",
  "Write stronger bullet points",
  "Add quantified achievements",
  "Make it more concise",
];

export default function AIAssistantPage() {
  const [messages, setMessages] = useState<Msg[]>([
    {
      id: "0",
      role: "assistant",
      content:
        "Hi! I'm your AI resume assistant. I can help you improve your resume, make it ATS-friendly, or customize it for specific roles. What would you like to work on?",
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const bottomRef = useRef<HTMLDivElement>(null);
  const [activeResume, setActiveResume] = useState<Resume | null>(null);
  const [sessionId, setSessionId] = useState<string | null>(null);

  useEffect(() => {
    const init = async () => {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        if (!session) return;

        // Fetch resumes
        const rRes = await fetch("/api/resume", {
          headers: { Authorization: `Bearer ${session.access_token}` }
        });
        const { resumes } = await rRes.json();
        if (resumes && resumes.length > 0) {
          setActiveResume(resumes[0]);
          
          // Try to find an existing session for this resume or create one
          const sRes = await fetch("/api/chat/sessions", {
            headers: { Authorization: `Bearer ${session.access_token}` }
          });
          const { sessions } = await sRes.json();
          const existing = sessions?.find((s: any) => s.resume_id === resumes[0].id);
          
          if (existing) {
            setSessionId(existing.id);
            // Load messages
            const mRes = await fetch(`/api/chat/messages?sessionId=${existing.id}`, {
              headers: { Authorization: `Bearer ${session.access_token}` }
            });
            const { messages: history } = await mRes.json();
            if (history?.length > 0) {
              setMessages(history);
            }
          } else {
            // Create new session
            const nsRes = await fetch("/api/chat/sessions", {
              method: "POST",
              headers: { 
                "Content-Type": "application/json",
                Authorization: `Bearer ${session.access_token}` 
              },
              body: JSON.stringify({ resumeId: resumes[0].id, title: `Chat about ${resumes[0].title}` })
            });
            const { session: ns } = await nsRes.json();
            if (ns) setSessionId(ns.id);
          }
        }
      } catch (e) {
        console.error("AI Assistant init failed", e);
      }
    };
    init();
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const send = async (text?: string) => {
    const content = (text || input).trim();
    if (!content || loading) return;
    setInput("");
    setError("");
    const uid = Date.now().toString();
    const aid = (Date.now() + 1).toString();
    
    setMessages((prev) => [
      ...prev,
      { id: uid, role: "user", content },
      { id: aid, role: "assistant", content: "", streaming: true },
    ]);
    setLoading(true);

    try {
      const { data: { session } } = await supabase.auth.getSession();
      
      const history = [
        ...messages.slice(-10),
        { id: uid, role: "user" as const, content },
      ].map((m) => ({ role: m.role, content: m.content }));
      
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { 
          "Content-Type": "application/json",
          ...(session ? { Authorization: `Bearer ${session.access_token}` } : {})
        },
        body: JSON.stringify({
          messages: history,
          sessionId: sessionId,
          resumeContext: activeResume 
            ? resumeToText(activeResume.data, activeResume.title)
            : "No resume provided.",
        }),
      });

      if (!res.ok) {
        const e = await res.json();
        throw new Error(e.error || "Failed to get AI response");
      }

      const reader = res.body?.getReader();
      const dec = new TextDecoder();
      let acc = "";
      if (reader) {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          const chunks = dec.decode(value).split("\n");
          for (const line of chunks) {
            if (line.startsWith("data: ")) {
              const p = line.slice(6).trim();
              if (p === "[DONE]") break;
              try {
                const { delta } = JSON.parse(p);
                if (delta) {
                  acc += delta;
                  setMessages((prev) =>
                    prev.map((m) =>
                      m.id === aid ? { ...m, content: acc } : m,
                    ),
                  );
                }
              } catch {}
            }
          }
        }
      }
      setMessages((prev) =>
        prev.map((m) => (m.id === aid ? { ...m, streaming: false } : m)),
      );
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed");
      setMessages((prev) => prev.filter((m) => m.id !== aid));
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
        @keyframes pulse { 0%, 100% { opacity: 1; } 50% { opacity: .5; } }
        .ai-btn { display:flex; align-items:center; justify-content:center; width:44px; height:44px; border-radius:12px; background:var(--accent-primary); color:var(--text-primary); border:none; cursor:pointer; box-shadow:0 2px 10px rgba(200,169,81,0.28); transition:all 0.2s; }
        .ai-btn:hover:not(:disabled) { transform:translateY(-1px); background:var(--accent-secondary); box-shadow:0 4px 14px rgba(200,169,81,0.38); }
        .ai-btn:disabled { opacity:0.6; cursor:not-allowed; transform:none; }
        .chat-inp { flex:1; padding:14px 18px; border-radius:12px; border:1px solid var(--border); background:var(--card); color:var(--text-primary); font-size:14px; outline:none; resize:none; font-family:'DM Sans',sans-serif; box-shadow:0 1px 4px rgba(0,0,0,0.04); transition:all 0.2s; }
        .chat-inp:focus { border-color:var(--accent-primary); box-shadow:0 0 0 3px rgba(200,169,81,0.1); }
        .qp-btn { padding:8px 14px; border-radius:99px; background:var(--card); border:1px solid var(--border); color:var(--text-secondary); font-size:13px; font-weight:600; cursor:pointer; font-family:'DM Sans',sans-serif; transition:all 0.2s; var(--text-primary)-space:nowrap; }
        .qp-btn:hover { background:var(--bg); border-color:var(--text-muted); color:var(--text-primary); }
        .sb-btn { display:block; width:100%; text-align:left; padding:12px 14px; border-radius:12px; background:var(--card); border:1px solid var(--border); color:var(--text-secondary); font-size:13px; font-weight:600; cursor:pointer; font-family:'DM Sans',sans-serif; transition:all 0.2s; margin-bottom:8px; }
        .sb-btn:hover { background:var(--bg); border-color:var(--text-muted); color:var(--text-primary); }

        .chat-messages-container {
          flex: 1;
          overflow-y: auto;
          padding: 32px;
          display: flex;
          flex-direction: column;
          gap: 24px;
        }
        .chat-input-area {
          padding: 20px 32px 28px;
          background: var(--card);
          border-top: 1px solid var(--border);
          box-shadow: 0 -2px 10px rgba(0,0,0,0.02);
        }
        .chat-sidebar {
          width: 280px;
          border-left: 1px solid var(--border);
          background: var(--card);
          padding: 24px;
          overflow-y: auto;
          box-sizing: border-box;
        }
        @media (max-width: 1024px) {
          .chat-sidebar {
            display: none !important;
          }
        }
        @media (max-width: 768px) {
          .chat-messages-container {
            padding: 16px;
            gap: 16px;
          }
          .chat-input-area {
            padding: 14px 16px;
          }
        }
      `}</style>

      <div
        style={{
          display: "flex",
          flexDirection: "column",
          height: "calc(100vh - 0px)",
          background: "var(--bg)",
        }}
      >
        <DashboardHeader title="AI Assistant" subtitle="Powered by Reshire AI" />

        <div style={{ display: "flex", flex: 1, overflow: "hidden" }}>
          {/* Chat Area */}
          <div
            style={{
              flex: 1,
              display: "flex",
              flexDirection: "column",
              overflow: "hidden",
            }}
          >
            {/* Messages */}
            <div className="chat-messages-container">
              {messages.map((m) => (
                <div
                  key={m.id}
                  style={{
                    display: "flex",
                    gap: 16,
                    flexDirection: m.role === "user" ? "row-reverse" : "row",
                  }}
                >
                  {/* Avatar */}
                  <div
                    style={{
                      width: 36,
                      height: 36,
                      borderRadius: "50%",
                      flexShrink: 0,
                      background: m.role === "user" ? "var(--accent-primary)" : "var(--card)",
                      border:
                        m.role === "assistant" ? "1px solid var(--border-subtle)" : "none",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: 16,
                      color: m.role === "user" ? "var(--text-primary)" : "var(--accent-primary)",
                      boxShadow: "0 2px 8px rgba(0,0,0,0.06)",
                    }}
                  >
                    {m.role === "user" ? "👤" : "✨"}
                  </div>

                  {/* Bubble */}
                  <div
                    style={{
                      maxWidth: "75%",
                      padding: "16px 20px",
                      background: m.role === "user" ? "var(--accent-primary)" : "var(--card)",
                      color: m.role === "user" ? "var(--card)" : "var(--text-primary)",
                      border:
                        m.role === "assistant" ? "1px solid var(--border-subtle)" : "none",
                      borderRadius:
                        m.role === "user"
                          ? "20px 20px 4px 20px"
                          : "20px 20px 20px 4px",
                      fontSize: 14,
                      fontFamily: "DM Sans,sans-serif",
                      lineHeight: 1.6,
                      whiteSpace: "pre-wrap",
                      boxShadow: "0 2px 8px rgba(0,0,0,0.04)",
                    }}
                  >
                    {m.content || (
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: 8,
                          color: "var(--text-muted)",
                          fontSize: 13,
                          fontWeight: 600,
                        }}
                      >
                        <div
                          style={{
                            width: 14,
                            height: 14,
                            border: "2px solid rgba(200,169,81,0.3)",
                            borderTopColor: "var(--accent-primary)",
                            borderRadius: "50%",
                            animation: "spin 0.8s linear infinite",
                          }}
                        />
                        Thinking...
                      </div>
                    )}
                    {m.streaming && m.content && (
                      <span
                        style={{
                          display: "inline-block",
                          width: 6,
                          height: 16,
                          marginLeft: 6,
                          background: "var(--accent-primary)",
                          verticalAlign: "middle",
                          animation: "pulse 1s infinite",
                        }}
                      />
                    )}
                  </div>
                </div>
              ))}

              {error && (
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 10,
                    padding: "14px 18px",
                    borderRadius: 12,
                    background: "rgba(220,38,38,0.08)",
                    border: "1px solid rgba(220,38,38,0.2)",
                    color: "#dc2626",
                    fontSize: 14,
                    fontFamily: "DM Sans,sans-serif",
                    margin: "0 auto",
                  }}
                >
                  ⚠️ {error}
                </div>
              )}
              <div ref={bottomRef} />
            </div>

            {/* Input Area */}
            <div className="chat-input-area">
              {/* Prompts */}
              <div
                style={{
                  display: "flex",
                  gap: 10,
                  overflowX: "auto",
                  paddingBottom: 16,
                  msOverflowStyle: "none",
                  scrollbarWidth: "none",
                }}
              >
                {quickPrompts.map((p) => (
                  <button
                    key={p}
                    onClick={() => send(p)}
                    disabled={loading}
                    className="qp-btn"
                  >
                    {p}
                  </button>
                ))}
              </div>

              {/* Box */}
              <div style={{ display: "flex", gap: 14, alignItems: "flex-end" }}>
                <textarea
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      send();
                    }
                  }}
                  placeholder="Ask me to improve your resume, rewrite sections, or customize for a role..."
                  rows={2}
                  disabled={loading}
                  className="chat-inp"
                />
                <button
                  onClick={() => send()}
                  disabled={!input.trim() || loading}
                  className="ai-btn"
                >
                  {loading ? (
                    <div
                      style={{
                        width: 16,
                        height: 16,
                        border: "2px solid rgba(255,255,255,0.4)",
                        borderTopColor: "var(--text-primary)",
                        borderRadius: "50%",
                        animation: "spin 0.8s linear infinite",
                      }}
                    />
                  ) : (
                    <svg
                      width="18"
                      height="18"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z" />
                    </svg>
                  )}
                </button>
              </div>
              <p
                style={{
                  fontSize: 12,
                  color: "var(--text-muted)",
                  fontFamily: "DM Sans,sans-serif",
                  margin: "10px 0 0",
                  textAlign: "center",
                }}
              >
                Streaming via Reshire AI · Press Enter to send · Shift+Enter for
                new line
              </p>
            </div>
          </div>

          {/* Right Sidebar */}
          <div className="chat-sidebar">
            <div style={{ marginBottom: 32 }}>
              <p
                style={{
                  fontSize: 11,
                  fontWeight: 700,
                  color: "var(--text-muted)",
                  textTransform: "uppercase",
                  letterSpacing: "0.10em",
                  fontFamily: "DM Sans,sans-serif",
                  marginBottom: 12,
                }}
              >
                Active Resume
              </p>
              <div
                style={{
                  padding: "16px",
                  background: "var(--card)",
                  border: "1px solid var(--border)",
                  borderRadius: 14,
                  boxShadow: "0 2px 8px rgba(0,0,0,0.03)",
                }}
              >
                <p
                  style={{
                    fontSize: 14,
                    fontWeight: 700,
                    color: "var(--text-primary)",
                    fontFamily: "DM Sans,sans-serif",
                    margin: "0 0 6px",
                  }}
                >
                  {activeResume ? activeResume.title : mockResumes[0].title}
                </p>
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    marginBottom: 6,
                  }}
                >
                  <p
                    style={{
                      fontSize: 12,
                      color: "var(--text-secondary)",
                      fontFamily: "DM Sans,sans-serif",
                      margin: 0,
                    }}
                  >
                    ATS Score
                  </p>
                  <p
                    style={{
                      fontSize: 12,
                      fontWeight: 700,
                      color: "#16a34a",
                      fontFamily: "Syne,sans-serif",
                      margin: 0,
                    }}
                  >
                    {activeResume ? activeResume.atsScore : mockResumes[0].atsScore}/100
                  </p>
                </div>
                <div
                  style={{
                    height: 6,
                    background: "var(--bg)",
                    borderRadius: 99,
                    overflow: "hidden",
                  }}
                >
                  <div
                    style={{
                      height: "100%",
                      width: `${activeResume ? activeResume.atsScore : mockResumes[0].atsScore}%`,
                      background: "#16a34a",
                      borderRadius: 99,
                    }}
                  />
                </div>
              </div>
            </div>

            <div style={{ marginBottom: 32 }}>
              <p
                style={{
                  fontSize: 11,
                  fontWeight: 700,
                  color: "var(--text-muted)",
                  textTransform: "uppercase",
                  letterSpacing: "0.10em",
                  fontFamily: "DM Sans,sans-serif",
                  marginBottom: 12,
                }}
              >
                Power Prompts
              </p>
              <div>
                {[
                  "Optimize for FAANG",
                  "Add leadership metrics",
                  "Shorten to 1 page",
                  "Tailor for startup",
                  "Fix weak verbs",
                  "STAR format bullets",
                ].map((p) => (
                  <button
                    key={p}
                    onClick={() => send(p)}
                    disabled={loading}
                    className="sb-btn"
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>

            <div
              style={{
                padding: "16px",
                background: "rgba(200,169,81,0.06)",
                border: "1px solid rgba(200,169,81,0.18)",
                borderRadius: 14,
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 8,
                  marginBottom: 8,
                }}
              >
                <span style={{ fontSize: 16 }}>⚡</span>
                <span
                  style={{
                    fontSize: 13,
                    fontWeight: 700,
                    color: "var(--accent-primary)",
                    fontFamily: "DM Sans,sans-serif",
                  }}
                >
                  Reshire AI Speed
                </span>
              </div>
              <p
                style={{
                  fontSize: 12,
                  color: "var(--text-secondary)",
                  fontFamily: "DM Sans,sans-serif",
                  lineHeight: 1.5,
                  margin: 0,
                }}
              >
                Real-time streaming for instant, ultra-fast resume feedback.
              </p>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

