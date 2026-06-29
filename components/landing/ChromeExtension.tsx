'use client';

export default function ChromeExtension() {
  return (
    <>
      <style>{`
        @keyframes pulseDot {
          0%, 100% { opacity: 1; transform: scale(1); }
          50% { opacity: 0.5; transform: scale(0.75); }
        }
        .ext-cta-btn {
          display: inline-flex;
          align-items: center;
          gap: 10px;
          padding: 14px 28px;
          border-radius: 14px;
          background: var(--card);
          color: var(--text);
          font-size: 15px;
          font-weight: 600;
          text-decoration: none;
          border: 1px solid var(--border);
          box-shadow: 0 2px 8px rgba(0,0,0,0.07);
          transition: all 0.25s ease;
          font-family: 'DM Sans', sans-serif;
        }
        .ext-cta-btn:hover {
          transform: translateY(-2px);
          box-shadow: 0 8px 22px rgba(0,0,0,0.11);
          border-color: var(--text-subtle);
        }
        .ext-popup-btn-primary {
          display: block;
          width: 100%;
          padding: 11px;
          border-radius: 10px;
          background: var(--accent);
          color: white;
          font-size: 13px;
          font-weight: 600;
          text-align: center;
          border: none;
          cursor: pointer;
          font-family: 'DM Sans', sans-serif;
          transition: all 0.2s;
          box-sizing: border-box;
        }
        .ext-popup-btn-primary:hover { background: var(--text-muted); }
        .ext-popup-btn-secondary {
          display: block;
          width: 100%;
          padding: 11px;
          border-radius: 10px;
          background: var(--bg);
          color: var(--text-muted);
          font-size: 13px;
          font-weight: 600;
          text-align: center;
          border: 1px solid var(--border);
          cursor: pointer;
          font-family: 'DM Sans', sans-serif;
          transition: all 0.2s;
          box-sizing: border-box;
        }
        .ext-popup-btn-secondary:hover { border-color: var(--text-subtle); background: var(--bg-subtle); }

        @media (max-width: 900px) {
          .ext-layout { flex-direction: column !important; }
          .ext-mock-wrap { display: none !important; }
        }
      `}</style>

      <section
        id="extension"
        style={{
          background: 'var(--bg-subtle)',
          borderTop: '1px solid var(--border)',
          borderBottom: '1px solid var(--border)',
          padding: '100px 24px',
        }}
      >
        <div style={{ maxWidth: 1100, margin: '0 auto' }}>
          <div
            className="ext-layout"
            style={{ display: 'flex', alignItems: 'center', gap: 80 }}
          >
            {/* LEFT: copy */}
            <div style={{ flex: 1, minWidth: 0 }}>
              <div
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  padding: '5px 18px',
                  borderRadius: 99,
                  background: 'rgba(119,136,115,0.08)',
                  border: '1px solid var(--accent-dim)',
                  marginBottom: 22,
                }}
              >
                <span
                  style={{
                    fontSize: 11,
                    fontWeight: 700,
                    color: 'var(--accent)',
                    letterSpacing: '0.12em',
                    textTransform: 'uppercase',
                    fontFamily: 'DM Sans, sans-serif',
                  }}
                >
                  Chrome Extension
                </span>
              </div>

              <h2
                style={{
                  fontFamily: 'Syne, sans-serif',
                  fontSize: 'clamp(28px, 4vw, 46px)',
                  fontWeight: 700,
                  color: 'var(--text)',
                  marginBottom: 18,
                  letterSpacing: '-0.02em',
                  lineHeight: 1.1,
                }}
              >
                Customize while{' '}
                <span
                  style={{
                    background: 'linear-gradient(135deg, var(--accent) 0%, var(--accent-bright) 100%)',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                    backgroundClip: 'text',
                  }}
                >
                  you browse
                </span>
              </h2>

              <p
                style={{
                  fontSize: 17,
                  color: 'var(--text-muted)',
                  lineHeight: 1.65,
                  marginBottom: 32,
                  fontFamily: 'DM Sans, sans-serif',
                  maxWidth: 460,
                }}
              >
                Browse LinkedIn or any job board and instantly customize your resume
                for each role — without leaving the page.
              </p>

              <ul style={{ listStyle: 'none', padding: 0, margin: '0 0 36px', display: 'flex', flexDirection: 'column', gap: 14 }}>
                {[
                  'One-click resume customization',
                  'Auto-detect job requirements from any page',
                  'Instant ATS score while browsing jobs',
                  'Apply smarter, not harder',
                ].map((feat, i) => (
                  <li
                    key={i}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 12,
                      fontSize: 15,
                      color: 'var(--text-muted)',
                      fontFamily: 'DM Sans, sans-serif',
                      fontWeight: 500,
                    }}
                  >
                    <div
                      style={{
                        width: 24,
                        height: 24,
                        borderRadius: '50%',
                        background: '#dcfce7',
                        border: '1px solid rgba(119,136,115,0.25)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                      }}
                    >
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="var(--green)" strokeWidth="2.5">
                        <path d="M20 6L9 17l-5-5" />
                      </svg>
                    </div>
                    {feat}
                  </li>
                ))}
              </ul>

              <div
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 10,
                  padding: '14px 28px',
                  borderRadius: 14,
                  background: 'rgba(119,136,115,0.06)',
                  color: 'var(--accent)',
                  fontSize: 15,
                  fontWeight: 600,
                  border: '1px solid var(--accent-dim)',
                  fontFamily: "'DM Sans', sans-serif",
                }}
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--accent)" strokeWidth="2">
                  <circle cx="12" cy="12" r="10" />
                  <path d="M2 12h20M12 2a15.3 15.3 0 010 20M12 2a15.3 15.3 0 000 20" />
                </svg>
                Chrome Extension — Coming Soon
              </div>
            </div>

            {/* RIGHT: mock UI */}
            <div
              className="ext-mock-wrap"
              style={{ flexShrink: 0, position: 'relative', width: 370 }}
            >
              {/* Browser window */}
              <div
                style={{
                  background: 'var(--card)',
                  border: '1px solid var(--border)',
                  borderRadius: 20,
                  overflow: 'hidden',
                  boxShadow: '0 14px 44px rgba(0,0,0,0.11)',
                }}
              >
                {/* Browser bar */}
                <div
                  style={{
                    background: 'var(--bg-subtle)',
                    borderBottom: '1px solid var(--border)',
                    padding: '11px 14px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8,
                  }}
                >
                  <div style={{ display: 'flex', gap: 5 }}>
                    {['#ff5f57', '#febc2e', '#28c840'].map(c => (
                      <div key={c} style={{ width: 10, height: 10, borderRadius: '50%', background: c }} />
                    ))}
                  </div>
                  <div
                    style={{
                      flex: 1,
                      background: 'var(--card)',
                      border: '1px solid var(--border)',
                      borderRadius: 6,
                      padding: '5px 10px',
                      fontSize: 11,
                      color: 'var(--text-subtle)',
                      fontFamily: 'DM Sans, sans-serif',
                    }}
                  >
                    linkedin.com/jobs/view/...
                  </div>
                </div>
                {/* Fake page */}
                <div style={{ padding: 16 }}>
                  <div
                    style={{
                      background: 'var(--bg)',
                      border: '1px solid var(--border)',
                      borderRadius: 12,
                      padding: 14,
                    }}
                  >
                    <div style={{ display: 'flex', gap: 10, marginBottom: 12 }}>
                      <div style={{ width: 38, height: 38, background: 'var(--bg-muted)', borderRadius: 8, flexShrink: 0 }} />
                      <div style={{ flex: 1 }}>
                        <div style={{ height: 10, background: 'var(--bg-muted)', borderRadius: 4, marginBottom: 7, width: '70%' }} />
                        <div style={{ height: 8, background: 'var(--bg-subtle)', borderRadius: 4, width: '50%' }} />
                      </div>
                    </div>
                    {[100, 100, 60].map((w, j) => (
                      <div key={j} style={{ height: 7, background: 'var(--bg-muted)', borderRadius: 4, marginBottom: 6, width: `${w}%` }} />
                    ))}
                  </div>
                </div>
              </div>

              {/* Extension popup */}
              <div
                style={{
                  position: 'absolute',
                  right: -24,
                  top: 52,
                  width: 234,
                  background: 'var(--card)',
                  border: '1px solid var(--border)',
                  borderRadius: 20,
                  overflow: 'hidden',
                  boxShadow: '0 20px 56px rgba(0,0,0,0.14), 0 4px 16px rgba(0,0,0,0.07)',
                }}
              >
                {/* Header */}
                <div
                  style={{
                    background: 'var(--bg)',
                    borderBottom: '1px solid var(--border)',
                    padding: '12px 16px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <div
                      style={{
                        width: 26,
                        height: 26,
                        borderRadius: 8,
                        background: 'linear-gradient(135deg, var(--accent), #a78bfa)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="white">
                        <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" />
                      </svg>
                    </div>
                    <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--text)', fontFamily: 'Syne, sans-serif' }}>
                      ResumeAI
                    </span>
                  </div>
                  <div
                    style={{
                      width: 9,
                      height: 9,
                      borderRadius: '50%',
                      background: 'var(--green)',
                      boxShadow: '0 0 0 3px rgba(119,136,115,0.22)',
                      animation: 'pulseDot 2s ease-in-out infinite',
                    }}
                  />
                </div>

                {/* Body */}
                <div style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 12 }}>
                  <div>
                    <p style={{ fontSize: 11, fontWeight: 600, color: 'var(--text-subtle)', marginBottom: 4, fontFamily: 'DM Sans, sans-serif' }}>
                      Job Detected
                    </p>
                    <p style={{ fontSize: 14, fontWeight: 700, color: 'var(--text)', marginBottom: 2, fontFamily: 'Syne, sans-serif' }}>
                      Senior Software Engineer
                    </p>
                    <p style={{ fontSize: 12, fontWeight: 600, color: 'var(--accent)', fontFamily: 'DM Sans, sans-serif' }}>
                      Stripe · San Francisco
                    </p>
                  </div>

                  <div
                    style={{
                      background: 'rgba(119,136,115,0.08)',
                      border: '1px solid rgba(119,136,115,0.22)',
                      borderRadius: 10,
                      padding: '10px 12px',
                      display: 'flex',
                      alignItems: 'center',
                      gap: 10,
                    }}
                  >
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="var(--green)" strokeWidth="2">
                      <circle cx="12" cy="12" r="3" />
                      <path d="M22 12l-2-2M2 12l2-2M12 2l2 2M12 22l-2-2" />
                    </svg>
                    <div>
                      <p style={{ fontSize: 13, fontWeight: 700, color: 'var(--green)', fontFamily: 'DM Sans, sans-serif' }}>74% Match</p>
                      <p style={{ fontSize: 11, color: 'var(--text-muted)', fontFamily: 'DM Sans, sans-serif' }}>5 skills missing</p>
                    </div>
                  </div>

                  <button className="ext-popup-btn-primary">Use this job for resume</button>
                  <button className="ext-popup-btn-secondary">Customize resume for role</button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}