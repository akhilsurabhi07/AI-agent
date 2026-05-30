'use client';
import Link from 'next/link';

export default function Hero() {
  return (
    <>
      <style>{`
        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(30px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes floatCard {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-8px); }
        }
        @keyframes barPulse {
          0%, 100% { opacity: 0.6; }
          50% { opacity: 1; }
        }
        .anim-1 { animation: fadeUp 0.35s ease forwards; opacity: 0; }
        .anim-2 { animation: fadeUp 0.35s ease forwards; animation-delay: 0.07s; opacity: 0; }
        .anim-3 { animation: fadeUp 0.35s ease forwards; animation-delay: 0.13s; opacity: 0; }
        .anim-4 { animation: fadeUp 0.35s ease forwards; animation-delay: 0.18s; opacity: 0; }
        .anim-5 { animation: fadeUp 0.35s ease forwards; animation-delay: 0.22s; opacity: 0; }
        .anim-6 { animation: fadeUp 0.35s ease forwards; animation-delay: 0.26s; opacity: 0; }

        .hero-btn-primary {
          display: inline-flex;
          align-items: center;
          gap: 9px;
          padding: 16px 34px;
          border-radius: 14px;
          background: #5b52e8;
          color: white;
          font-size: 16px;
          font-weight: 600;
          text-decoration: none;
          font-family: 'DM Sans', sans-serif;
          box-shadow: 0 4px 20px rgba(91,82,232,0.38);
          transition: all 0.25s ease;
          border: 2px solid #5b52e8;
        }
        .hero-btn-primary:hover {
          transform: translateY(-3px);
          box-shadow: 0 10px 32px rgba(91,82,232,0.48);
          background: #4f47d0;
          border-color: #4f47d0;
        }

        .hero-btn-secondary {
          display: inline-flex;
          align-items: center;
          gap: 9px;
          padding: 16px 34px;
          border-radius: 14px;
          background: #faf7f4;
          color: #1c1917;
          font-size: 16px;
          font-weight: 600;
          text-decoration: none;
          font-family: 'DM Sans', sans-serif;
          border: 2px solid #cdc8c0;
          box-shadow: 0 2px 8px rgba(0,0,0,0.06);
          transition: all 0.25s ease;
        }
        .hero-btn-secondary:hover {
          transform: translateY(-3px);
          box-shadow: 0 8px 24px rgba(0,0,0,0.12);
          border-color: #a8a29e;
          background: #f5f1ec;
        }

        .proof-pill {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          padding: 9px 20px;
          border-radius: 99px;
          background: #faf7f4;
          border: 1px solid #cdc8c0;
          color: #57534e;
          font-size: 14px;
          font-weight: 500;
          font-family: 'DM Sans', sans-serif;
          box-shadow: 0 1px 4px rgba(0,0,0,0.05);
          transition: all 0.2s;
        }
        .proof-pill:hover {
          border-color: #a8a29e;
          box-shadow: 0 3px 10px rgba(0,0,0,0.08);
        }

        .preview-float {
          animation: floatCard 3s ease-in-out infinite;
        }

        .bar-anim-1 { animation: barPulse 1.5s ease-in-out infinite; }
        .bar-anim-2 { animation: barPulse 1.7s ease-in-out infinite; }
        .bar-anim-3 { animation: barPulse 1.3s ease-in-out infinite; }
        .bar-anim-4 { animation: barPulse 1.9s ease-in-out infinite; }
        .bar-anim-5 { animation: barPulse 1.6s ease-in-out infinite; }

        /* ── Responsive Hero ── */
        .hero-cta-row { display: flex; flex-wrap: wrap; gap: 14px; justify-content: center; margin-bottom: 40px; }
        .hero-proof-row { display: flex; flex-wrap: wrap; gap: 10px; justify-content: center; margin-bottom: 68px; }
        .hero-stats-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 14px; margin-bottom: 20px; }
        .hero-preview { max-width: 820px; margin: 0 auto; }

        @media (max-width: 768px) {
          .hero-btn-primary, .hero-btn-secondary {
            width: 100%; justify-content: center; padding: 15px 24px; font-size: 15px;
          }
          .hero-cta-row { flex-direction: column; align-items: stretch; gap: 10px; }
          .hero-proof-row { gap: 8px; }
          .proof-pill { font-size: 12px !important; padding: 7px 12px !important; }
          .hero-stats-grid { grid-template-columns: 1fr !important; gap: 10px !important; }
          .preview-float { animation: none; } /* save battery on mobile */
        }
        @media (max-width: 480px) {
          .hero-preview { display: none; } /* hide complex preview on tiny screens */
        }
      `}</style>

      <section
        style={{
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: '#efece7',
          paddingTop: 108,
          paddingBottom: 80,
          paddingLeft: 24,
          paddingRight: 24,
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        {/* Dot grid */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            backgroundImage: 'radial-gradient(circle, #cdc8c0 1.1px, transparent 1.1px)',
            backgroundSize: '28px 28px',
            opacity: 0.55,
            pointerEvents: 'none',
          }}
        />
        {/* Top glow */}
        <div
          style={{
            position: 'absolute',
            top: -120,
            left: '50%',
            transform: 'translateX(-50%)',
            width: 900,
            height: 600,
            borderRadius: '50%',
            background: 'radial-gradient(ellipse, rgba(91,82,232,0.11) 0%, transparent 65%)',
            pointerEvents: 'none',
          }}
        />
        {/* Bottom right glow */}
        <div
          style={{
            position: 'absolute',
            bottom: -100,
            right: -80,
            width: 500,
            height: 500,
            borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(22,163,74,0.07) 0%, transparent 65%)',
            pointerEvents: 'none',
          }}
        />

        <div
          style={{
            position: 'relative',
            zIndex: 1,
            maxWidth: 880,
            width: '100%',
            margin: '0 auto',
            textAlign: 'center',
          }}
        >
          {/* Badge */}
          <div className="anim-1">
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 8,
                padding: '8px 20px',
                borderRadius: 99,
                background: '#faf7f4',
                border: '1px solid #cdc8c0',
                boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
                marginBottom: 36,
              }}
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="#5b52e8">
                <path d="M12 2l2.4 7.4H22l-6.2 4.5 2.4 7.4L12 17 5.8 21.3l2.4-7.4L2 9.4h7.6L12 2z" />
              </svg>
              <span
                style={{
                  fontSize: 13,
                  fontWeight: 600,
                  color: '#5b52e8',
                  fontFamily: 'DM Sans, sans-serif',
                  letterSpacing: '0.01em',
                }}
              >
                Powered by Groq AI — llama-3.3-70b
              </span>
            </div>
          </div>

          {/* Headline */}
          <div className="anim-2">
            <h1
              style={{
                fontFamily: 'Syne, sans-serif',
                fontSize: 'clamp(40px, 7vw, 72px)',
                fontWeight: 800,
                lineHeight: 1.06,
                color: '#1c1917',
                marginBottom: 24,
                letterSpacing: '-0.03em',
              }}
            >
              Build{' '}
              <span
                style={{
                  background: 'linear-gradient(135deg, #5b52e8 0%, #7b74f0 100%)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  backgroundClip: 'text',
                }}
              >
                ATS-Optimized
              </span>
              <br />
              Resumes in Seconds
            </h1>
          </div>

          {/* Sub */}
          <div className="anim-3">
            <p
              style={{
                fontSize: 18,
                color: '#57534e',
                lineHeight: 1.7,
                maxWidth: 540,
                margin: '0 auto 44px',
                fontFamily: 'DM Sans, sans-serif',
              }}
            >
              Your AI career assistant that crafts resumes tailored to every job
              description — getting you past the bots and into interviews.
            </p>
          </div>

          {/* CTAs */}
          <div className="anim-4">
            <div className="hero-cta-row">
              <Link href="/auth/signup" className="hero-btn-primary">
                Start Free — No credit card
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5">
                  <path d="M5 12h14M12 5l7 7-7 7" />
                </svg>
              </Link>
              <Link href="#features" className="hero-btn-secondary">
                See how it works
              </Link>
            </div>
          </div>

          {/* Social proof */}
          <div className="anim-5">
            <div className="hero-proof-row">
              {[
                { icon: '✓', text: 'Free to start — no card needed', color: '#16a34a' },
                { icon: '⚡', text: 'Powered by Groq AI (llama-3.3-70b)', color: '#5b52e8' },
                { icon: '✓', text: 'ATS-optimized in minutes', color: '#16a34a' },
              ].map((p, i) => (
                <div key={i} className="proof-pill">
                  <span style={{ color: p.color, fontWeight: 700, fontSize: 14 }}>{p.icon}</span>
                  {p.text}
                </div>
              ))}
            </div>
          </div>

          {/* Dashboard preview */}
          <div className="anim-6">
            <div className="preview-float hero-preview"
              style={{
                background: '#faf7f4', border: '1px solid #cdc8c0', borderRadius: 22,
                overflow: 'hidden', boxShadow: '0 24px 70px rgba(0,0,0,0.12), 0 4px 16px rgba(0,0,0,0.07)',
              }}
            >
              {/* Browser chrome */}
              <div
                style={{
                  background: '#e8e4de',
                  borderBottom: '1px solid #cdc8c0',
                  padding: '12px 18px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 12,
                }}
              >
                <div style={{ display: 'flex', gap: 6 }}>
                  {['#ff5f57', '#febc2e', '#28c840'].map(c => (
                    <div key={c} style={{ width: 12, height: 12, borderRadius: '50%', background: c }} />
                  ))}
                </div>
                <div
                  style={{
                    flex: 1,
                    background: '#faf7f4',
                    border: '1px solid #cdc8c0',
                    borderRadius: 8,
                    padding: '7px 14px',
                    textAlign: 'center',
                    fontSize: 12,
                    color: '#a8a29e',
                    fontFamily: 'DM Sans, sans-serif',
                    fontWeight: 500,
                  }}
                >
                  app.resumeai.in/dashboard
                </div>
              </div>

              {/* Preview body */}
              <div style={{ padding: 24 }}>
                {/* Stats */}
                <div className="hero-stats-grid">
                  {[
                    { label: 'ATS Score', value: '87', unit: '/100', color: '#16a34a' },
                    { label: 'Resumes', value: '3', unit: 'created', color: '#5b52e8' },
                    { label: 'Match Rate', value: '94', unit: '%', color: '#b45309' },
                  ].map((s, i) => (
                    <div
                      key={i}
                      style={{
                        background: '#efece7',
                        border: '1px solid #cdc8c0',
                        borderRadius: 14,
                        padding: '16px 18px',
                      }}
                    >
                      <p
                        style={{
                          fontSize: 11,
                          fontWeight: 600,
                          color: '#a8a29e',
                          marginBottom: 8,
                          fontFamily: 'DM Sans, sans-serif',
                          textTransform: 'uppercase',
                          letterSpacing: '0.07em',
                        }}
                      >
                        {s.label}
                      </p>
                      <p
                        style={{
                          fontSize: 28,
                          fontWeight: 700,
                          color: s.color,
                          fontFamily: 'Syne, sans-serif',
                          lineHeight: 1,
                        }}
                      >
                        {s.value}
                        <span
                          style={{
                            fontSize: 13,
                            color: '#a8a29e',
                            fontWeight: 400,
                            marginLeft: 4,
                          }}
                        >
                          {s.unit}
                        </span>
                      </p>
                    </div>
                  ))}
                </div>

                {/* Chart */}
                <div
                  style={{
                    background: '#efece7',
                    border: '1px solid #cdc8c0',
                    borderRadius: 16,
                    padding: '22px 28px',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: 14,
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'flex-end',
                      gap: 10,
                      width: '100%',
                      justifyContent: 'center',
                      height: 70,
                    }}
                  >
                    {[
                      { h: 48, active: false, cls: 'bar-anim-1' },
                      { h: 36, active: false, cls: 'bar-anim-2' },
                      { h: 62, active: true, cls: 'bar-anim-3' },
                      { h: 44, active: false, cls: 'bar-anim-4' },
                      { h: 52, active: false, cls: 'bar-anim-5' },
                    ].map((b, i) => (
                      <div
                        key={i}
                        className={b.cls}
                        style={{
                          flex: 1,
                          maxWidth: 52,
                          height: b.h,
                          borderRadius: '6px 6px 0 0',
                          background: b.active
                            ? 'linear-gradient(180deg, #7b74f0, #5b52e8)'
                            : '#dedad3',
                          border: `1px solid ${b.active ? '#c4c0f8' : '#cdc8c0'}`,
                          boxShadow: b.active
                            ? '0 4px 16px rgba(91,82,232,0.28)'
                            : 'none',
                          transition: 'all 0.3s',
                        }}
                      />
                    ))}
                  </div>
                  <p
                    style={{
                      fontSize: 12,
                      color: '#a8a29e',
                      fontFamily: 'DM Sans, sans-serif',
                      fontWeight: 500,
                    }}
                  >
                    ATS Score History
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}