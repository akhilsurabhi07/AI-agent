'use client';
import Link from 'next/link';
import { motion } from 'framer-motion';

const faqs = [
  { q: 'Is ResumeAI free to use?', a: 'Yes — you can create an account and use the core resume builder for free. Paid plans unlock unlimited AI suggestions, advanced ATS analysis, and priority support.' },
  { q: 'What AI model powers ResumeAI?', a: "ResumeAI uses Groq's llama-3.3-70b model — one of the fastest large language models available — to generate resume content, ATS analysis, and job-match suggestions." },
  { q: 'How does the ATS score work?', a: 'Our ATS engine parses your resume the same way applicant tracking systems do, then checks keyword coverage, formatting compatibility, and section structure. You get a 0–100 score with specific improvement suggestions.' },
  { q: 'Is my resume data private?', a: 'Your data is stored securely in Supabase with row-level security — only your account can access your resumes. We do not share, sell, or use your data to train AI models. You can delete your account and all data at any time.' },
  { q: 'What payment methods are accepted?', a: 'We accept all major payment methods via Razorpay: UPI, debit/credit cards (Visa, Mastercard, RuPay), net banking, and popular wallets. Payments are processed securely — we never store card details.' },
  { q: 'Can I get a refund?', a: 'Yes. If you are not satisfied within 7 days of your first paid subscription, contact us at harshavarun872@gmail.com for a full refund. See our Refund Policy for full details.' },
];

const footerCols = [
  { title: 'Product', links: [{ label: 'Features', href: '#features' },{ label: 'Pricing', href: '#pricing' },{ label: 'Templates', href: '/auth/signup' },{ label: 'Chrome Extension', href: '#extension' }] },
  { title: 'Company', links: [{ label: 'Contact', href: '/contact' },{ label: 'Privacy Policy', href: '/privacy' },{ label: 'Terms of Service', href: '/terms' },{ label: 'Refund Policy', href: '/refund' }] },
  { title: 'Support', links: [{ label: 'FAQ', href: '#faq' },{ label: 'Email Us', href: 'mailto:harshavarun872@gmail.com' },{ label: 'Get Started', href: '/auth/signup' }] },
];

export function Testimonials() {
  return (
    <>
      <style>{`
        .faq-item {
          background: #0f1011;
          border: 1px solid #1a1b1d;
          border-radius: 20px;
          padding: 28px 32px;
          transition: all 0.3s ease;
          position: relative;
          overflow: hidden;
        }
        .faq-item:hover {
          border-color: rgba(200,169,81,0.28);
          box-shadow: 0 0 40px rgba(200,169,81,0.07), 0 20px 60px rgba(0,0,0,0.6);
          transform: translateY(-3px);
        }
        .faq-item::before {
          content: '';
          position: absolute;
          top: 0; left: 0; right: 0;
          height: 1px;
          background: linear-gradient(90deg, transparent, rgba(200,169,81,0.4), transparent);
          opacity: 0;
          transition: opacity 0.3s;
        }
        .faq-item:hover::before { opacity: 1; }
        .faq-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 16px;
        }
        @media (max-width: 720px) { .faq-grid { grid-template-columns: 1fr !important; } }
        .footer-link {
          display: block; padding: 6px 0; font-size: 14px;
          color: #444; text-decoration: none;
          font-family: 'DM Sans', sans-serif; transition: color 0.2s;
        }
        .footer-link:hover { color: #c8a951; }
        .social-icon {
          width: 38px; height: 38px; border-radius: 10px;
          background: rgba(255,255,255,0.03); border: 1px solid #1a1b1d;
          display: flex; align-items: center; justify-content: center;
          text-decoration: none; color: #444; font-size: 12px;
          font-weight: 700; font-family: 'DM Sans', sans-serif; transition: all 0.2s;
        }
        .social-icon:hover { border-color: rgba(200,169,81,0.30); color: #c8a951; transform: translateY(-2px); box-shadow: 0 0 14px rgba(200,169,81,0.15); }
        .footer-grid { display: grid; grid-template-columns: 2fr 3fr; gap: 60px; margin-bottom: 52px; }
        .footer-links-row { display: grid; grid-template-columns: repeat(3, 1fr); gap: 32px; }
        @media (max-width: 768px) {
          .footer-grid { grid-template-columns: 1fr !important; gap: 40px !important; }
          .footer-links-row { grid-template-columns: repeat(2, 1fr) !important; }
        }
      `}</style>

      <section id="faq" style={{ background: '#08090a', padding: '130px 24px', position: 'relative', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 1, background: 'linear-gradient(90deg, transparent, #c8a951 30%, #c8a951 70%, transparent)', opacity: 0.10 }} />

        <div style={{ maxWidth: 1100, margin: '0 auto' }}>
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-100px' }}
            transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
            style={{ textAlign: 'center', marginBottom: 72 }}
          >
            <div style={{ display: 'inline-flex', alignItems: 'center', padding: '6px 18px', borderRadius: 99, background: 'rgba(200,169,81,0.08)', border: '1px solid rgba(200,169,81,0.20)', marginBottom: 24 }}>
              <span style={{ fontSize: 11, fontWeight: 700, color: '#c8a951', letterSpacing: '0.14em', textTransform: 'uppercase', fontFamily: 'DM Sans, sans-serif' }}>FAQ</span>
            </div>
            <h2 style={{ fontFamily: 'Syne, sans-serif', fontSize: 'clamp(32px, 5vw, 56px)', fontWeight: 800, color: '#f5f5f5', marginBottom: 16, letterSpacing: '-0.03em' }}>
              Frequently asked{' '}
              <span style={{ background: 'linear-gradient(135deg, #c8a951 0%, #f0dc9a 50%, #c8a951 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>
                questions
              </span>
            </h2>
            <p style={{ fontSize: 17, color: '#555', fontFamily: 'DM Sans, sans-serif', lineHeight: 1.6 }}>
              Everything you need to know before getting started
            </p>
          </motion.div>

          <div className="faq-grid">
            {faqs.map((faq, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 40, rotateX: 10 }}
                whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
                viewport={{ once: true, margin: '-50px' }}
                transition={{ duration: 0.7, delay: (i % 2) * 0.1, ease: [0.16, 1, 0.3, 1] }}
              >
                <div className="faq-item">
                  <div style={{ width: 32, height: 32, borderRadius: 10, background: 'rgba(200,169,81,0.10)', border: '1px solid rgba(200,169,81,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 16, color: '#c8a951', fontSize: 13, fontWeight: 700, fontFamily: 'Syne, sans-serif' }}>
                    {i + 1}
                  </div>
                  <h3 style={{ fontFamily: 'Syne, sans-serif', fontSize: 15, fontWeight: 700, color: '#f5f5f5', marginBottom: 12, lineHeight: 1.35 }}>{faq.q}</h3>
                  <p style={{ fontSize: 14, color: '#555', lineHeight: 1.75, fontFamily: 'DM Sans, sans-serif', margin: 0 }}>{faq.a}</p>
                </div>
              </motion.div>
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
      <footer style={{ background: '#08090a', borderTop: '1px solid #1a1b1d', padding: '80px 24px 40px', position: 'relative' }}>

        {/* CTA Banner */}
        <motion.div
          initial={{ opacity: 0, y: 60, scale: 0.95 }}
          whileInView={{ opacity: 1, y: 0, scale: 1 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
          style={{ maxWidth: 1200, margin: '0 auto 80px' }}
        >
          <div style={{ background: 'linear-gradient(135deg, #131107 0%, #0f1011 60%)', border: '1px solid rgba(200,169,81,0.25)', borderRadius: 28, padding: 'clamp(40px, 5vw, 64px) clamp(28px, 6vw, 60px)', textAlign: 'center', position: 'relative', overflow: 'hidden', boxShadow: '0 0 100px rgba(200,169,81,0.07)' }}>
            <div style={{ position: 'absolute', top: -100, left: '50%', transform: 'translateX(-50%)', width: 500, height: 260, background: 'radial-gradient(ellipse, rgba(200,169,81,0.15) 0%, transparent 70%)', pointerEvents: 'none' }} />
            <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 1, background: 'linear-gradient(90deg, transparent, #c8a951, transparent)', opacity: 0.5 }} />

            <p style={{ fontSize: 12, fontWeight: 700, color: '#c8a951', letterSpacing: '0.14em', textTransform: 'uppercase', fontFamily: 'DM Sans, sans-serif', marginBottom: 16 }}>Get Started Today</p>
            <h2 style={{ fontFamily: 'Syne, sans-serif', fontSize: 'clamp(28px, 4vw, 48px)', fontWeight: 800, color: '#f5f5f5', marginBottom: 18, letterSpacing: '-0.03em', lineHeight: 1.1 }}>
              Your next job starts{' '}
              <span style={{ background: 'linear-gradient(135deg, #c8a951 0%, #f0dc9a 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>right here</span>
            </h2>
            <p style={{ fontSize: 16, color: '#555', fontFamily: 'DM Sans, sans-serif', marginBottom: 40, lineHeight: 1.6 }}>
              Join thousands of job seekers building better resumes with AI.
            </p>
            <motion.div whileHover={{ scale: 1.04, y: -3 }} whileTap={{ scale: 0.98 }}>
              <Link href="/auth/signup" style={{ display: 'inline-flex', alignItems: 'center', gap: 10, padding: '18px 44px', borderRadius: 100, background: 'linear-gradient(135deg, #c8a951, #f0dc9a)', color: '#08090a', fontSize: 16, fontWeight: 700, textDecoration: 'none', fontFamily: 'DM Sans, sans-serif', boxShadow: '0 0 50px rgba(200,169,81,0.45)', letterSpacing: '0.01em' }}>
                Start Free — No credit card
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#08090a" strokeWidth="2.5"><path d="M5 12h14M12 5l7 7-7 7" /></svg>
              </Link>
            </motion.div>
          </div>
        </motion.div>

        <div style={{ maxWidth: 1200, margin: '0 auto' }}>
          <div className="footer-grid">
            <div>
              <Link href="/" style={{ display: 'inline-flex', alignItems: 'center', gap: 10, textDecoration: 'none', marginBottom: 18 }}>
                <div style={{ width: 34, height: 34, borderRadius: 10, background: 'linear-gradient(135deg, #c8a951, #e8c96e)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 0 14px rgba(200,169,81,0.35)' }}>
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="#08090a"><path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" /></svg>
                </div>
                <span style={{ fontFamily: 'Syne, sans-serif', fontSize: 18, fontWeight: 700, color: '#f5f5f5' }}>
                  Resume<span style={{ color: '#c8a951' }}>AI</span>
                </span>
              </Link>
              <p style={{ fontSize: 14, color: '#444', lineHeight: 1.75, marginBottom: 10, maxWidth: 260, fontFamily: 'DM Sans, sans-serif' }}>AI-powered resume builder that helps you get past ATS filters and into interviews.</p>
              <p style={{ fontSize: 13, color: '#333', lineHeight: 1.6, marginBottom: 24, maxWidth: 260, fontFamily: 'DM Sans, sans-serif' }}>harshavarun872@gmail.com</p>
              <div style={{ display: 'flex', gap: 8 }}>
                <span className="social-icon" style={{ cursor: 'default', opacity: 0.4 }}>in</span>
                <span className="social-icon" style={{ cursor: 'default', opacity: 0.4 }}>X</span>
              </div>
            </div>
            <div className="footer-links-row">
              {footerCols.map(col => (
                <div key={col.title}>
                  <p style={{ fontSize: 12, fontWeight: 700, color: '#f5f5f5', marginBottom: 18, fontFamily: 'Syne, sans-serif', letterSpacing: '0.06em', textTransform: 'uppercase' }}>{col.title}</p>
                  {col.links.map(link => <Link key={link.label} href={link.href} className="footer-link">{link.label}</Link>)}
                </div>
              ))}
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingTop: 28, borderTop: '1px solid #1a1b1d', flexWrap: 'wrap', gap: 12 }}>
            <p style={{ fontSize: 13, color: '#333', fontFamily: 'DM Sans, sans-serif' }}>© 2026 ResumeAI. All rights reserved.</p>
            <div style={{ display: 'flex', gap: 24, flexWrap: 'wrap' }}>
              {[['Privacy Policy','/privacy'],['Terms','/terms'],['Refunds','/refund']].map(([l,h]) => (
                <Link key={l} href={h} style={{ fontSize: 13, color: '#333', fontFamily: 'DM Sans, sans-serif', textDecoration: 'none' }}>{l}</Link>
              ))}
            </div>
          </div>
        </div>
      </footer>
    </>
  );
}
