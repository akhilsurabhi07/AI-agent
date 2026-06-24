'use client';

const features = [
  {
    icon: '✨',
    bg: '#e0e7ff',
    title: 'Resume → Portfolio',
    desc: 'Transform your static resume into an interactive, animated web portfolio in just 1-Click. Choose premium templates and host on custom domains.',
    color: '#4f46e5',
    badge: 'New',
  },
  {
    icon: '🧠',
    bg: '#ede9fe',
    title: 'AI Resume Builder',
    desc: 'Generate professional bullet points and descriptions instantly using Reshire AI. Just describe your experience and watch AI craft compelling content.',
    color: '#5b52e8',
    badge: 'Most Popular',
  },
  {
    icon: '📊',
    bg: '#dcfce7',
    title: 'ATS Score Checker',
    desc: 'Get a 0–100 ATS compatibility score with detailed breakdown of missing keywords, formatting issues, and improvement suggestions.',
    color: '#16a34a',
  },
  {
    icon: '🎯',
    bg: '#fef9c3',
    title: 'Job Description Matcher',
    desc: 'Paste any job description and instantly see your match percentage, missing skills, and tailored suggestions to maximize your chances.',
    color: '#b45309',
  },
  {
    icon: '🌐',
    bg: '#ede9fe',
    title: 'Chrome Extension',
    desc: 'One-click resume customization while browsing LinkedIn or any job board. Apply smarter without switching tabs.',
    color: '#7c3aed',
    badge: 'Coming Soon',
  },
  {
    icon: '⚡',
    bg: '#e0f2fe',
    title: 'Instant Generation',
    desc: 'From blank to interview-ready in under 2 minutes. AI fills in professional summaries, achievements, and skills automatically.',
    color: '#0369a1',
  },
  {
    icon: '📄',
    bg: '#fce7f3',
    title: 'Professional Templates',
    desc: 'Clean, professionally designed templates — Modern, Classic, Minimal, and Executive. All ATS-optimized and fully customizable.',
    color: '#be185d',
  },
  {
    icon: '👥',
    bg: '#fff7ed',
    title: 'Multi-Role Profiles',
    desc: 'Maintain separate resumes for different roles and industries. Switch between them instantly for different applications.',
    color: '#c2410c',
  },
  {
    icon: '🔒',
    bg: '#dcfce7',
    title: 'Privacy First',
    desc: 'Your data is encrypted and never shared. Delete your account and all data instantly. GDPR compliant.',
    color: '#15803d',
  },
];

export default function Features() {
  return (
    <>
      <style>{`
        .feature-card {
          background: #faf7f4;
          border: 1px solid #cdc8c0;
          border-radius: 20px;
          padding: 28px 26px;
          position: relative;
          transition: all 0.15s ease;
          box-shadow: 0 1px 4px rgba(0,0,0,0.06);
          cursor: default;
        }
        .feature-card:hover {
          transform: translateY(-3px);
          box-shadow: 0 10px 24px rgba(0,0,0,0.09), 0 0 0 2px #c4c0f8;
          border-color: #7b74f0;
          background: #fefcfa;
        }

        .features-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 16px;
        }
        @media (max-width: 1080px) {
          .features-grid { grid-template-columns: repeat(2, 1fr); }
        }
        @media (max-width: 580px) {
          .features-grid { grid-template-columns: 1fr; }
        }
      `}</style>

      <section
        id="features"
        style={{
          background: '#efece7',
          padding: '100px 24px',
        }}
      >
        <div style={{ maxWidth: 1200, margin: '0 auto' }}>

          {/* Section header */}
          <div style={{ textAlign: 'center', marginBottom: 64 }}>
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                padding: '5px 18px',
                borderRadius: 99,
                background: 'rgba(91,82,232,0.08)',
                border: '1px solid #c4c0f8',
                marginBottom: 20,
              }}
            >
              <span
                style={{
                  fontSize: 11,
                  fontWeight: 700,
                  color: '#5b52e8',
                  letterSpacing: '0.12em',
                  textTransform: 'uppercase',
                  fontFamily: 'DM Sans, sans-serif',
                }}
              >
                Features
              </span>
            </div>

            <h2
              style={{
                fontFamily: 'Syne, sans-serif',
                fontSize: 'clamp(30px, 5vw, 48px)',
                fontWeight: 700,
                color: '#1c1917',
                marginBottom: 16,
                letterSpacing: '-0.02em',
                lineHeight: 1.1,
              }}
            >
              Everything you need to{' '}
              <span
                style={{
                  background: 'linear-gradient(135deg, #5b52e8 0%, #7b74f0 100%)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  backgroundClip: 'text',
                }}
              >
                land the job
              </span>
            </h2>

            <p
              style={{
                fontSize: 17,
                color: '#57534e',
                maxWidth: 520,
                margin: '0 auto',
                lineHeight: 1.65,
                fontFamily: 'DM Sans, sans-serif',
              }}
            >
              A complete AI-powered toolkit for your job search — from creating to
              customizing to crushing the ATS.
            </p>
          </div>

          {/* 4-column grid */}
          <div className="features-grid">
            {features.map((f, i) => (
              <div key={i} className="feature-card">
                {f.badge && (
                  <div
                    style={{
                      position: 'absolute',
                      top: 18,
                      right: 18,
                      fontSize: 11,
                      fontWeight: 700,
                      padding: '4px 12px',
                      borderRadius: 99,
                      background: `${f.color}14`,
                      color: f.color,
                      border: `1px solid ${f.color}28`,
                      fontFamily: 'DM Sans, sans-serif',
                    }}
                  >
                    {f.badge}
                  </div>
                )}

                {/* Icon */}
                <div
                  style={{
                    width: 50,
                    height: 50,
                    borderRadius: 14,
                    background: f.bg,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    marginBottom: 20,
                    fontSize: 24,
                    transition: 'transform 0.25s ease',
                  }}
                >
                  {f.icon}
                </div>

                <h3
                  style={{
                    fontFamily: 'Syne, sans-serif',
                    fontSize: 15,
                    fontWeight: 700,
                    color: '#1c1917',
                    marginBottom: 10,
                    letterSpacing: '-0.01em',
                    lineHeight: 1.3,
                  }}
                >
                  {f.title}
                </h3>

                <p
                  style={{
                    fontSize: 14,
                    color: '#57534e',
                    lineHeight: 1.65,
                    fontFamily: 'DM Sans, sans-serif',
                    margin: 0,
                  }}
                >
                  {f.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}