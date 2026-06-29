'use client';
import { motion } from 'framer-motion';

const steps = [
  {
    num: '01',
    title: 'Paste Your Experience',
    desc: 'Tell the AI your role, company, and what you worked on. Even rough bullet-point notes work — no polished writing needed.',
    color: '#c8a951',
    icon: (
      <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
        <path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7" />
        <path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z" />
      </svg>
    ),
  },
  {
    num: '02',
    title: 'AI Crafts & Optimizes',
    desc: 'Groq AI generates ATS-optimized bullet points, tailors keywords to the job description, and scores your resume 0–100 instantly.',
    color: '#a78bfa',
    icon: (
      <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
        <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
      </svg>
    ),
  },
  {
    num: '03',
    title: 'Download & Get Hired',
    desc: 'Export to PDF in one click. Your resume is formatted, ATS-ready, and tailored to every job. Start applying the same day.',
    color: '#22c55e',
    icon: (
      <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
        <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4" />
        <polyline points="7,10 12,15 17,10" />
        <line x1="12" y1="15" x2="12" y2="3" />
      </svg>
    ),
  },
];

export default function HowItWorks() {
  return (
    <>
      <style>{`
        .step-card {
          background: #0f1011;
          border: 1px solid #1a1b1d;
          border-radius: 24px;
          padding: 36px 32px;
          position: relative;
          overflow: hidden;
          height: 100%;
        }
        .steps-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 0;
          position: relative;
          align-items: stretch;
        }
        .step-wrap { position: relative; padding: 0 12px; }
        .step-arrow {
          position: absolute;
          top: 50%;
          right: -28px;
          transform: translateY(-50%);
          z-index: 2;
          display: flex;
          align-items: center;
          gap: 3px;
        }
        @media (max-width: 860px) {
          .steps-grid { grid-template-columns: 1fr !important; gap: 16px; }
          .step-wrap { padding: 0; }
          .step-arrow { display: none !important; }
        }
        .hiw-section {
          background: #08090a; padding: 130px 24px; position: relative; overflow: hidden;
        }
        @media (max-width: 768px) { .hiw-section { padding: 60px 20px; } }
      `}</style>

      <section id="how-it-works" className="hiw-section">
        <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 1, background: 'linear-gradient(90deg, transparent, #c8a951 30%, #c8a951 70%, transparent)', opacity: 0.10 }} />
        {/* Dot grid bg */}
        <div style={{ position: 'absolute', inset: 0, backgroundImage: 'radial-gradient(circle, rgba(200,169,81,0.04) 1px, transparent 1px)', backgroundSize: '40px 40px', pointerEvents: 'none' }} />

        <div style={{ maxWidth: 1100, margin: '0 auto', position: 'relative', zIndex: 1 }}>
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-100px' }}
            transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
            style={{ textAlign: 'center', marginBottom: 80 }}
          >
            <div style={{ display: 'inline-flex', alignItems: 'center', padding: '6px 18px', borderRadius: 99, background: 'rgba(200,169,81,0.08)', border: '1px solid rgba(200,169,81,0.20)', marginBottom: 24 }}>
              <span style={{ fontSize: 11, fontWeight: 700, color: '#c8a951', letterSpacing: '0.14em', textTransform: 'uppercase', fontFamily: 'DM Sans, sans-serif' }}>How it works</span>
            </div>
            <h2 style={{ fontFamily: 'Syne, sans-serif', fontSize: 'clamp(32px, 5vw, 58px)', fontWeight: 800, color: '#f5f5f5', marginBottom: 18, letterSpacing: '-0.03em', lineHeight: 1.06 }}>
              From zero to hired in{' '}
              <span style={{ background: 'linear-gradient(135deg, #c8a951 0%, #f0dc9a 50%, #c8a951 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>
                3 steps
              </span>
            </h2>
            <p style={{ fontSize: 17, color: '#555', maxWidth: 480, margin: '0 auto', lineHeight: 1.7, fontFamily: 'DM Sans, sans-serif' }}>
              No resume writing experience needed. Just describe your work and let AI do the heavy lifting.
            </p>
          </motion.div>

          <div className="steps-grid">
            {steps.map((step, i) => (
              <div key={i} className="step-wrap">
                <motion.div
                  initial={{ opacity: 0, y: 60, rotateX: 15 }}
                  whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
                  viewport={{ once: true, margin: '-60px' }}
                  transition={{ duration: 0.85, delay: i * 0.15, ease: [0.16, 1, 0.3, 1] }}
                  style={{ perspective: 800, height: '100%' }}
                >
                  <motion.div
                    className="step-card"
                    whileHover={{ scale: 1.02, y: -4, borderColor: '#2a2b2d' }}
                    transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                  >
                    {/* Top glow line */}
                    <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 2, background: `linear-gradient(90deg, transparent, ${step.color}, transparent)`, opacity: 0.75, borderRadius: '24px 24px 0 0' }} />

                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
                      <span style={{ fontFamily: 'Syne, sans-serif', fontSize: 52, fontWeight: 800, color: `${step.color}20`, lineHeight: 1, letterSpacing: '-0.04em' }}>{step.num}</span>
                      <motion.div
                        style={{ width: 52, height: 52, borderRadius: 16, background: `${step.color}12`, border: `1px solid ${step.color}22`, display: 'flex', alignItems: 'center', justifyContent: 'center', color: step.color }}
                        whileHover={{ scale: 1.1, boxShadow: `0 0 28px ${step.color}35` }}
                        transition={{ duration: 0.2 }}
                      >
                        {step.icon}
                      </motion.div>
                    </div>

                    <h3 style={{ fontFamily: 'Syne, sans-serif', fontSize: 18, fontWeight: 700, color: '#f5f5f5', marginBottom: 12, letterSpacing: '-0.02em' }}>{step.title}</h3>
                    <p style={{ fontSize: 14, color: '#555', lineHeight: 1.75, fontFamily: 'DM Sans, sans-serif', margin: 0 }}>{step.desc}</p>
                  </motion.div>
                </motion.div>

                {/* Animated arrow connector */}
                {i < steps.length - 1 && (
                  <motion.div
                    className="step-arrow"
                    initial={{ opacity: 0 }}
                    whileInView={{ opacity: 1 }}
                    viewport={{ once: true }}
                    transition={{ delay: i * 0.15 + 0.5, duration: 0.5 }}
                  >
                    {[0, 1, 2].map(d => (
                      <motion.div
                        key={d}
                        animate={{ opacity: [0.2, 0.8, 0.2] }}
                        transition={{ duration: 1.4, repeat: Infinity, delay: d * 0.18 }}
                        style={{ width: 4, height: 4, borderRadius: '50%', background: '#c8a951' }}
                      />
                    ))}
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#c8a951" strokeWidth="2.5" style={{ marginLeft: 3 }}>
                      <path d="M5 12h14M12 5l7 7-7 7" />
                    </svg>
                  </motion.div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
