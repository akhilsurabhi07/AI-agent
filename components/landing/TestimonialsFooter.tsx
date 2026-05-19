'use client';
import Link from 'next/link';

const faqs = [
  {
    q: 'Is ResumeAI free to use?',
    a: 'Yes — you can create an account and use the core resume builder for free. Paid plans unlock unlimited AI suggestions, advanced ATS analysis, and priority support.',
  },
  {
    q: 'What AI model powers ResumeAI?',
    a: 'ResumeAI uses Groq\'s llama-3.3-70b model — one of the fastest large language models available — to generate resume content, ATS analysis, and job-match suggestions.',
  },
  {
    q: 'How does the ATS score work?',
    a: 'Our ATS engine parses your resume the same way applicant tracking systems do, then checks keyword coverage, formatting compatibility, and section structure. You get a 0–100 score with specific improvement suggestions.',
  },
  {
    q: 'Is my resume data private?',
    a: 'Your data is stored securely in Supabase with row-level security — only your account can access your resumes. We do not share, sell, or use your data to train AI models. You can delete your account and all data at any time.',
  },
  {
    q: 'What payment methods are accepted?',
    a: 'We accept all major payment methods via Razorpay: UPI, debit/credit cards (Visa, Mastercard, RuPay), net banking, and popular wallets. Payments are processed securely — we never store card details.',
  },
  {
    q: 'Can I get a refund?',
    a: 'Yes. If you are not satisfied within 7 days of your first paid subscription, contact us at support@resumeai.in for a full refund. See our Refund Policy for full details.',
  },
];

const footerCols = [
  {
    title: 'Product',
    links: [
      { label: 'Features', href: '#features' },
      { label: 'Pricing', href: '#pricing' },
      { label: 'Templates', href: '/auth/signup' },
      { label: 'Chrome Extension', href: '#extension' },
    ],
  },
  {
    title: 'Company',
    links: [
      { label: 'Contact', href: '/contact' },
      { label: 'Privacy Policy', href: '/privacy' },
      { label: 'Terms of Service', href: '/terms' },
      { label: 'Refund Policy', href: '/refund' },
    ],
  },
  {
    title: 'Support',
    links: [
      { label: 'FAQ', href: '#faq' },
      { label: 'Email Us', href: 'mailto:support@resumeai.in' },
      { label: 'Get Started', href: '/auth/signup' },
    ],
  },
];

export function Testimonials() {
  return (
    <>
      <style>{`
        .faq-item {
          background: #faf7f4;
          border: 1px solid #cdc8c0;
          border-radius: 16px;
          padding: 24px 28px;
          transition: all 0.2s ease;
        }
        .faq-item:hover {
          border-color: #7b74f0;
          box-shadow: 0 6px 20px rgba(91,82,232,0.08);
        }
        .faq-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 16px;
        }
        @media (max-width: 720px) { .faq-grid { grid-template-columns: 1fr !important; } }
      `}</style>

      <section
        id="faq"
        style={{ background: '#e8e4de', borderTop: '1px solid #cdc8c0', padding: '100px 24px' }}
      >
        <div style={{ maxWidth: 1100, margin: '0 auto' }}>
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
              <span style={{ fontSize: 11, fontWeight: 700, color: '#5b52e8', letterSpacing: '0.12em', textTransform: 'uppercase', fontFamily: 'DM Sans, sans-serif' }}>
                FAQ
              </span>
            </div>
            <h2
              style={{
                fontFamily: 'Syne, sans-serif',
                fontSize: 'clamp(30px, 5vw, 46px)',
                fontWeight: 700,
                color: '#1c1917',
                marginBottom: 14,
                letterSpacing: '-0.02em',
              }}
            >
              Frequently asked{' '}
              <span
                style={{
                  background: 'linear-gradient(135deg, #5b52e8 0%, #7b74f0 100%)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  backgroundClip: 'text',
                }}
              >
                questions
              </span>
            </h2>
            <p style={{ fontSize: 17, color: '#57534e', fontFamily: 'DM Sans, sans-serif' }}>
              Everything you need to know before getting started
            </p>
          </div>

          <div className="faq-grid">
            {faqs.map((faq, i) => (
              <div key={i} className="faq-item">
                <h3
                  style={{
                    fontFamily: 'Syne, sans-serif',
                    fontSize: 15,
                    fontWeight: 700,
                    color: '#1c1917',
                    marginBottom: 10,
                    lineHeight: 1.35,
                  }}
                >
                  {faq.q}
                </h3>
                <p
                  style={{
                    fontSize: 14,
                    color: '#57534e',
                    lineHeight: 1.7,
                    fontFamily: 'DM Sans, sans-serif',
                    margin: 0,
                  }}
                >
                  {faq.a}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}

export function Footer() {
  return (
    <>
      <style>{`
        .footer-link {
          display: block;
          padding: 5px 0;
          font-size: 14px;
          color: #57534e;
          text-decoration: none;
          font-family: 'DM Sans', sans-serif;
          transition: color 0.2s;
        }
        .footer-link:hover { color: #5b52e8; }

        .social-icon {
          width: 36px;
          height: 36px;
          border-radius: 10px;
          background: #faf7f4;
          border: 1px solid #cdc8c0;
          display: flex;
          align-items: center;
          justify-content: center;
          text-decoration: none;
          color: #57534e;
          font-size: 12px;
          font-weight: 700;
          font-family: 'DM Sans', sans-serif;
          transition: all 0.2s;
        }
        .social-icon:hover {
          border-color: #5b52e8;
          color: #5b52e8;
          transform: translateY(-2px);
          box-shadow: 0 4px 12px rgba(91,82,232,0.16);
        }

        .footer-grid {
          display: grid;
          grid-template-columns: 2fr 3fr;
          gap: 60px;
          margin-bottom: 52px;
        }
        .footer-links-row {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 32px;
        }
        @media (max-width: 768px) {
          .footer-grid { grid-template-columns: 1fr !important; gap: 40px !important; }
          .footer-links-row { grid-template-columns: repeat(2, 1fr) !important; }
        }
      `}</style>

      <footer style={{ background: '#efece7', borderTop: '1px solid #cdc8c0', padding: '68px 24px 40px' }}>
        <div style={{ maxWidth: 1200, margin: '0 auto' }}>
          <div className="footer-grid">
            {/* Brand */}
            <div>
              <Link href="/" style={{ display: 'inline-flex', alignItems: 'center', gap: 10, textDecoration: 'none', marginBottom: 16 }}>
                <div style={{ width: 34, height: 34, borderRadius: 10, background: 'linear-gradient(135deg, #5b52e8, #a78bfa)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="white">
                    <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" />
                  </svg>
                </div>
                <span style={{ fontFamily: 'Syne, sans-serif', fontSize: 18, fontWeight: 700, color: '#1c1917' }}>
                  Resume<span style={{ color: '#5b52e8' }}>AI</span>
                </span>
              </Link>
              <p style={{ fontSize: 14, color: '#57534e', lineHeight: 1.7, marginBottom: 10, maxWidth: 280, fontFamily: 'DM Sans, sans-serif' }}>
                AI-powered resume builder that helps you get past ATS filters and into interviews.
              </p>
              <p style={{ fontSize: 13, color: '#a8a29e', lineHeight: 1.6, marginBottom: 22, maxWidth: 280, fontFamily: 'DM Sans, sans-serif' }}>
                support@resumeai.in
              </p>
              <div style={{ display: 'flex', gap: 8 }}>
                <a href="https://linkedin.com" target="_blank" rel="noopener noreferrer" className="social-icon">in</a>
                <a href="https://twitter.com" target="_blank" rel="noopener noreferrer" className="social-icon">X</a>
              </div>
            </div>

            {/* Links */}
            <div className="footer-links-row">
              {footerCols.map(col => (
                <div key={col.title}>
                  <p style={{ fontSize: 13, fontWeight: 700, color: '#1c1917', marginBottom: 16, fontFamily: 'Syne, sans-serif', letterSpacing: '0.02em' }}>
                    {col.title}
                  </p>
                  {col.links.map(link => (
                    <Link key={link.label} href={link.href} className="footer-link">{link.label}</Link>
                  ))}
                </div>
              ))}
            </div>
          </div>

          {/* Bottom */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingTop: 24, borderTop: '1px solid #cdc8c0', flexWrap: 'wrap', gap: 12 }}>
            <p style={{ fontSize: 13, color: '#a8a29e', fontFamily: 'DM Sans, sans-serif' }}>
              © 2025 ResumeAI. All rights reserved.
            </p>
            <div style={{ display: 'flex', gap: 20, flexWrap: 'wrap' }}>
              <Link href="/privacy" style={{ fontSize: 13, color: '#a8a29e', fontFamily: 'DM Sans, sans-serif', textDecoration: 'none' }}>Privacy Policy</Link>
              <Link href="/terms" style={{ fontSize: 13, color: '#a8a29e', fontFamily: 'DM Sans, sans-serif', textDecoration: 'none' }}>Terms</Link>
              <Link href="/refund" style={{ fontSize: 13, color: '#a8a29e', fontFamily: 'DM Sans, sans-serif', textDecoration: 'none' }}>Refunds</Link>
            </div>
          </div>
        </div>
      </footer>
    </>
  );
}
