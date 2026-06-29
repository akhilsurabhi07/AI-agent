'use client';
import { useRef, useEffect } from 'react';
import { motion, useInView, useMotionValue, animate } from 'framer-motion';

/* ── Animated counter ─────────────────────────────────────────────── */
function Counter({ to, suffix = '', prefix = '' }: { to: number; suffix?: string; prefix?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const isInView = useInView(ref, { once: true, margin: '-60px' });
  const count = useMotionValue(0);

  useEffect(() => {
    if (!isInView) return;
    const controls = animate(count, to, {
      duration: 2.2,
      ease: [0.16, 1, 0.3, 1],
      onUpdate(v) {
        if (ref.current) ref.current.textContent = prefix + Math.floor(v).toLocaleString() + suffix;
      },
    });
    return controls.stop;
  }, [isInView, to, prefix, suffix, count]);

  return <span ref={ref}>{prefix}0{suffix}</span>;
}

const stats = [
  { value: 12400, suffix: '+', label: 'Resumes Built', color: '#c8a951' },
  { value: 94, suffix: '%', label: 'ATS Pass Rate', color: '#22c55e' },
  { value: 2, suffix: ' min', label: 'Avg. Build Time', color: '#a78bfa' },
  { value: 4800, suffix: '+', label: 'Users Hired', color: '#38bdf8' },
];

const companies = [
  'Google', 'Amazon', 'Microsoft', 'Meta', 'Apple', 'Netflix',
  'Spotify', 'Airbnb', 'Stripe', 'Figma', 'Notion', 'Salesforce', 'Adobe', 'Atlassian',
];

const testimonials = [
  { name: 'Priya S.', role: 'Software Engineer → Google', avatar: 'PS', text: 'I sent out 5 tailored resumes in one evening. The ATS score went from 62% to 91% on my first try. Got a callback within 3 days.', stars: 5, color: '#c8a951' },
  { name: 'Arjun M.', role: 'MBA → Product Manager', avatar: 'AM', text: 'The job description matcher is insane. It literally tells you which keywords are missing. Landed 3 interviews in my first week.', stars: 5, color: '#a78bfa' },
  { name: 'Sneha R.', role: 'Fresher → Data Analyst', avatar: 'SR', text: 'As a fresher I had no idea how to write bullet points. ResumeAI transformed my rough notes into something that looked genuinely professional.', stars: 5, color: '#22c55e' },
  { name: 'Karan T.', role: 'Sales → Startup Founder', avatar: 'KT', text: 'I used it to build investor-facing bios and pitch summaries too. The AI writing quality is way beyond what I expected for free.', stars: 5, color: '#38bdf8' },
  { name: 'Divya P.', role: 'UX Designer → Amazon', avatar: 'DP', text: "The Chrome extension is a game changer. I'm applying from LinkedIn and customizing for each job in seconds. So fast.", stars: 5, color: '#f472b6' },
  { name: 'Rohit K.', role: 'Backend Dev → Microsoft', avatar: 'RK', text: 'Generated 6 different resume versions for 6 different roles — all in one afternoon. This would have taken me days manually.', stars: 5, color: '#fb923c' },
];

export default function SocialProof() {
  return (
    <>
      <style>{`
        @keyframes marquee {
          from { transform: translateX(0); }
          to   { transform: translateX(-50%); }
        }
        .marquee-track {
          display: flex;
          gap: 0;
          animation: marquee 30s linear infinite;
          width: max-content;
        }
        .marquee-track:hover { animation-play-state: paused; }
        .marquee-wrap {
          overflow: hidden;
          mask-image: linear-gradient(90deg, transparent, black 12%, black 88%, transparent);
          -webkit-mask-image: linear-gradient(90deg, transparent, black 12%, black 88%, transparent);
        }
        .tcard {
          background: #0f1011;
          border: 1px solid #1a1b1d;
          border-radius: 22px;
          padding: 28px;
          flex-shrink: 0;
          width: 300px;
          position: relative;
          overflow: hidden;
          transition: all 0.3s ease;
        }
        .tcard:hover {
          border-color: #2a2b2d;
          transform: translateY(-5px);
          box-shadow: 0 24px 70px rgba(0,0,0,0.65);
        }
        .stats-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 16px;
        }
        @media (max-width: 900px) { .stats-grid { grid-template-columns: repeat(2, 1fr); } }
        @media (max-width: 480px) { .stats-grid { grid-template-columns: 1fr 1fr; } }
        .testimonials-scroll {
          display: flex;
          gap: 16px;
          padding: 4px 40px 24px;
          overflow-x: auto;
          scrollbar-width: none;
          -ms-overflow-style: none;
        }
        .testimonials-scroll::-webkit-scrollbar { display: none; }
      `}</style>

      {/* ── Stat counters ── */}
      <section style={{ background: '#08090a', padding: '100px 24px 0', position: 'relative' }}>
        <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 1, background: 'linear-gradient(90deg, transparent, #c8a951 30%, #c8a951 70%, transparent)', opacity: 0.10 }} />
        <div style={{ maxWidth: 1100, margin: '0 auto' }}>

          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-80px' }}
            transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
            style={{ textAlign: 'center', marginBottom: 52 }}
          >
            <h2 style={{ fontFamily: 'Syne, sans-serif', fontSize: 'clamp(28px, 4vw, 48px)', fontWeight: 800, color: '#f5f5f5', letterSpacing: '-0.03em', marginBottom: 12 }}>
              Numbers that speak for{' '}
              <span style={{ background: 'linear-gradient(135deg, #c8a951 0%, #f0dc9a 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>themselves</span>
            </h2>
            <p style={{ fontSize: 16, color: '#555', fontFamily: 'DM Sans, sans-serif' }}>Real data from real job seekers</p>
          </motion.div>

          <div className="stats-grid">
            {stats.map((s, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 40, scale: 0.95 }}
                whileInView={{ opacity: 1, y: 0, scale: 1 }}
                viewport={{ once: true, margin: '-60px' }}
                transition={{ duration: 0.7, delay: i * 0.1, ease: [0.16, 1, 0.3, 1] }}
              >
                <motion.div
                  whileHover={{ y: -4, borderColor: '#2a2b2d' }}
                  transition={{ type: 'spring', stiffness: 300, damping: 25 }}
                  style={{ background: '#0f1011', border: '1px solid #1a1b1d', borderRadius: 20, padding: '32px 28px', textAlign: 'center', position: 'relative', overflow: 'hidden', height: '100%' }}
                >
                  <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 2, background: `linear-gradient(90deg, transparent, ${s.color}, transparent)`, opacity: 0.75 }} />
                  <div style={{ position: 'absolute', bottom: -60, left: '50%', transform: 'translateX(-50%)', width: 120, height: 120, borderRadius: '50%', background: `radial-gradient(circle, ${s.color}10 0%, transparent 70%)`, pointerEvents: 'none' }} />
                  <div style={{ fontFamily: 'Syne, sans-serif', fontSize: 'clamp(36px, 5vw, 52px)', fontWeight: 800, color: s.color, lineHeight: 1, marginBottom: 10, textShadow: `0 0 40px ${s.color}44` }}>
                    <Counter to={s.value} suffix={s.suffix} />
                  </div>
                  <p style={{ fontSize: 13, color: '#555', fontFamily: 'DM Sans, sans-serif', fontWeight: 500, margin: 0 }}>{s.label}</p>
                </motion.div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Marquee logos ── */}
      <section style={{ background: '#08090a', padding: '80px 0' }}>
        <motion.p
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          style={{ textAlign: 'center', fontSize: 11, fontWeight: 700, color: '#333', letterSpacing: '0.16em', textTransform: 'uppercase', fontFamily: 'DM Sans, sans-serif', marginBottom: 32 }}
        >
          Trusted by job seekers landing roles at
        </motion.p>
        <div className="marquee-wrap">
          <div className="marquee-track">
            {[...companies, ...companies].map((c, i) => (
              <div key={i} style={{ padding: '0 36px', display: 'flex', alignItems: 'center', gap: 12, borderRight: '1px solid #1a1b1d' }}>
                <div style={{ width: 6, height: 6, borderRadius: '50%', background: '#2a2b2d' }} />
                <span style={{ fontFamily: 'Syne, sans-serif', fontSize: 17, fontWeight: 700, color: '#2a2b2d', whiteSpace: 'nowrap', letterSpacing: '-0.01em' }}>{c}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Testimonials ── */}
      <section style={{ background: '#08090a', padding: '0 0 130px', position: 'relative' }}>
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
          style={{ textAlign: 'center', marginBottom: 56, padding: '0 24px' }}
        >
          <div style={{ display: 'inline-flex', alignItems: 'center', padding: '6px 18px', borderRadius: 99, background: 'rgba(200,169,81,0.08)', border: '1px solid rgba(200,169,81,0.20)', marginBottom: 24 }}>
            <span style={{ fontSize: 11, fontWeight: 700, color: '#c8a951', letterSpacing: '0.14em', textTransform: 'uppercase', fontFamily: 'DM Sans, sans-serif' }}>Testimonials</span>
          </div>
          <h2 style={{ fontFamily: 'Syne, sans-serif', fontSize: 'clamp(32px, 5vw, 56px)', fontWeight: 800, color: '#f5f5f5', marginBottom: 14, letterSpacing: '-0.03em' }}>
            Real results from{' '}
            <span style={{ background: 'linear-gradient(135deg, #c8a951 0%, #f0dc9a 50%, #c8a951 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>
              real people
            </span>
          </h2>
          <p style={{ fontSize: 16, color: '#555', fontFamily: 'DM Sans, sans-serif' }}>From students to senior engineers — everyone lands faster with AI</p>
        </motion.div>

        <div className="testimonials-scroll">
          {testimonials.map((t, i) => (
            <motion.div
              key={i}
              className="tcard"
              initial={{ opacity: 0, y: 40, scale: 0.95 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              viewport={{ once: true, margin: '-40px' }}
              transition={{ duration: 0.7, delay: i * 0.08, ease: [0.16, 1, 0.3, 1] }}
            >
              <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 2, background: `linear-gradient(90deg, transparent, ${t.color}, transparent)`, opacity: 0.7 }} />

              {/* Stars */}
              <div style={{ display: 'flex', gap: 3, marginBottom: 16 }}>
                {Array.from({ length: t.stars }).map((_, j) => (
                  <svg key={j} width="13" height="13" viewBox="0 0 24 24" fill="#c8a951">
                    <path d="M12 2l2.4 7.4H22l-6.2 4.5 2.4 7.4L12 17 5.8 21.3l2.4-7.4L2 9.4h7.6L12 2z" />
                  </svg>
                ))}
              </div>

              <p style={{ fontSize: 14, color: '#777', lineHeight: 1.75, fontFamily: 'DM Sans, sans-serif', marginBottom: 22 }}>"{t.text}"</p>

              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <div style={{ width: 38, height: 38, borderRadius: '50%', background: `${t.color}18`, border: `1px solid ${t.color}30`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Syne, sans-serif', fontSize: 12, fontWeight: 700, color: t.color, flexShrink: 0 }}>
                  {t.avatar}
                </div>
                <div>
                  <p style={{ fontSize: 13, fontWeight: 700, color: '#f5f5f5', fontFamily: 'Syne, sans-serif', margin: '0 0 2px' }}>{t.name}</p>
                  <p style={{ fontSize: 12, color: '#444', fontFamily: 'DM Sans, sans-serif', margin: 0 }}>{t.role}</p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </section>
    </>
  );
}
