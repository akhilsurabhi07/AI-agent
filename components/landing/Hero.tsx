'use client';
import Link from 'next/link';
import { useRef, useEffect, useState, MouseEvent } from 'react';
import { motion, useScroll, useTransform, useSpring, useMotionValue, useAnimationFrame } from 'framer-motion';

/* ── 3D tilt hook ────────────────────────────────────────────────── */
function use3DTilt(strength = 15) {
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const rotateX = useSpring(useTransform(y, [-0.5, 0.5], [strength, -strength]), { stiffness: 200, damping: 30 });
  const rotateY = useSpring(useTransform(x, [-0.5, 0.5], [-strength, strength]), { stiffness: 200, damping: 30 });

  const onMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    x.set((e.clientX - rect.left) / rect.width - 0.5);
    y.set((e.clientY - rect.top) / rect.height - 0.5);
  };
  const onMouseLeave = () => { x.set(0); y.set(0); };
  return { rotateX, rotateY, onMouseMove, onMouseLeave };
}

/* ── Floating particle ───────────────────────────────────────────── */
function FloatingOrb({ size, x, y, color, delay }: { size: number; x: string; y: string; color: string; delay: number }) {
  return (
    <motion.div
      style={{ position: 'absolute', left: x, top: y, width: size, height: size, borderRadius: '50%', background: color, filter: `blur(${size * 0.6}px)`, pointerEvents: 'none' }}
      animate={{ y: [0, -30, 0], scale: [1, 1.1, 1], opacity: [0.3, 0.6, 0.3] }}
      transition={{ duration: 6 + delay, repeat: Infinity, ease: 'easeInOut', delay }}
    />
  );
}

/* ── Scroll-reveal wrapper ───────────────────────────────────────── */
export function ScrollReveal3D({ children, delay = 0, fromY = 60, fromZ = -60 }: { children: React.ReactNode; delay?: number; fromY?: number; fromZ?: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: fromY, rotateX: 12, z: fromZ, filter: 'blur(8px)' }}
      whileInView={{ opacity: 1, y: 0, rotateX: 0, z: 0, filter: 'blur(0px)' }}
      viewport={{ once: true, margin: '-80px' }}
      transition={{ duration: 0.9, delay, ease: [0.16, 1, 0.3, 1] }}
      style={{ transformStyle: 'preserve-3d' }}
    >
      {children}
    </motion.div>
  );
}

export default function Hero() {
  const sectionRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ['start start', 'end start'] });
  const tilt = use3DTilt(10);

  /* Parallax layers */
  const heroY = useTransform(scrollYProgress, [0, 1], [0, -180]);
  const badgeY = useTransform(scrollYProgress, [0, 1], [0, -60]);
  const headlineY = useTransform(scrollYProgress, [0, 1], [0, -120]);
  const subY = useTransform(scrollYProgress, [0, 1], [0, -80]);
  const previewY = useTransform(scrollYProgress, [0, 1], [0, 80]);
  const bgGridY = useTransform(scrollYProgress, [0, 1], [0, 200]);
  const orbY = useTransform(scrollYProgress, [0, 1], [0, -300]);

  /* Smooth spring for preview parallax */
  const springPreviewY = useSpring(previewY, { stiffness: 60, damping: 20 });

  return (
    <>
      <style>{`
        @keyframes gradientShift {
          0%, 100% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
        }
        @keyframes spin3d {
          from { transform: rotateY(0deg) rotateX(5deg); }
          to   { transform: rotateY(360deg) rotateX(5deg); }
        }
        @keyframes barPulse {
          0%, 100% { opacity: 0.5; }
          50% { opacity: 1; }
        }

        .hero-btn-primary {
          display: inline-flex; align-items: center; gap: 10px;
          padding: 18px 44px; border-radius: 100px;
          background: linear-gradient(135deg, #c8a951 0%, #f0dc9a 50%, #c8a951 100%);
          background-size: 200% 200%;
          color: #08090a; font-size: 16px; font-weight: 700;
          text-decoration: none; font-family: 'DM Sans', sans-serif;
          letter-spacing: 0.01em;
          box-shadow: 0 0 50px rgba(200,169,81,0.45), 0 4px 24px rgba(0,0,0,0.5);
          transition: all 0.3s ease;
          animation: gradientShift 3s ease infinite;
        }
        .hero-btn-primary:hover {
          transform: translateY(-4px) scale(1.03);
          box-shadow: 0 0 80px rgba(200,169,81,0.65), 0 8px 40px rgba(0,0,0,0.6);
          filter: brightness(1.1);
        }
        .hero-btn-secondary {
          display: inline-flex; align-items: center; gap: 10px;
          padding: 18px 44px; border-radius: 100px;
          background: rgba(255,255,255,0.04); color: #f5f5f5;
          font-size: 16px; font-weight: 600; text-decoration: none;
          font-family: 'DM Sans', sans-serif;
          border: 1px solid rgba(255,255,255,0.12);
          backdrop-filter: blur(10px); transition: all 0.3s ease;
        }
        .hero-btn-secondary:hover {
          transform: translateY(-4px);
          border-color: rgba(255,255,255,0.25);
          background: rgba(255,255,255,0.08);
        }
        .proof-pill {
          display: inline-flex; align-items: center; gap: 8px;
          padding: 9px 18px; border-radius: 99px;
          background: rgba(255,255,255,0.03);
          border: 1px solid rgba(255,255,255,0.08);
          color: #666; font-size: 13px; font-weight: 500;
          font-family: 'DM Sans', sans-serif; transition: all 0.2s;
        }
        .proof-pill:hover { border-color: rgba(200,169,81,0.25); color: #aaa; }
        .bar-anim-1 { animation: barPulse 1.5s ease-in-out infinite; }
        .bar-anim-2 { animation: barPulse 1.7s ease-in-out infinite; }
        .bar-anim-3 { animation: barPulse 1.3s ease-in-out infinite; }
        .bar-anim-4 { animation: barPulse 1.9s ease-in-out infinite; }
        .bar-anim-5 { animation: barPulse 1.6s ease-in-out infinite; }

        .hero-cta-row { display: flex; flex-wrap: wrap; gap: 16px; justify-content: center; margin-bottom: 48px; }
        .hero-proof-row { display: flex; flex-wrap: wrap; gap: 10px; justify-content: center; margin-bottom: 80px; }
        .hero-stats-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 14px; margin-bottom: 18px; }
        @media (max-width: 768px) {
          .hero-btn-primary, .hero-btn-secondary { width: 100%; justify-content: center; padding: 16px 24px; font-size: 15px; }
          .hero-cta-row { flex-direction: column; align-items: stretch; gap: 10px; }
          .hero-stats-grid { grid-template-columns: 1fr !important; }
        }
        @media (max-width: 480px) { .hero-preview-wrap { display: none; } }
      `}</style>

      <section
        ref={sectionRef}
        style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#08090a', paddingTop: 120, paddingBottom: 80, paddingLeft: 24, paddingRight: 24, position: 'relative', overflow: 'hidden', perspective: '1200px' }}
      >
        {/* 3D Perspective grid floor */}
        <motion.div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', y: bgGridY }}>
          <div style={{
            position: 'absolute', bottom: -200, left: '50%', transform: 'translateX(-50%) rotateX(75deg)',
            width: 1400, height: 1400,
            backgroundImage: 'linear-gradient(rgba(200,169,81,0.07) 1px, transparent 1px), linear-gradient(90deg, rgba(200,169,81,0.07) 1px, transparent 1px)',
            backgroundSize: '60px 60px',
            maskImage: 'radial-gradient(ellipse 70% 60% at 50% 80%, black 0%, transparent 100%)',
          }} />
        </motion.div>

        {/* Floating ambient orbs */}
        <motion.div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', y: orbY }}>
          <FloatingOrb size={300} x="10%" y="20%" color="rgba(200,169,81,0.12)" delay={0} />
          <FloatingOrb size={200} x="75%" y="15%" color="rgba(167,139,250,0.08)" delay={2} />
          <FloatingOrb size={150} x="60%" y="65%" color="rgba(200,169,81,0.07)" delay={1} />
          <FloatingOrb size={100} x="20%" y="70%" color="rgba(56,189,248,0.06)" delay={3} />
        </motion.div>

        {/* Top vignette radial */}
        <div style={{ position: 'absolute', top: -300, left: '50%', transform: 'translateX(-50%)', width: 1200, height: 800, borderRadius: '50%', background: 'radial-gradient(ellipse, rgba(200,169,81,0.14) 0%, transparent 65%)', pointerEvents: 'none' }} />

        <div style={{ position: 'relative', zIndex: 1, maxWidth: 960, width: '100%', margin: '0 auto', textAlign: 'center' }}>

          {/* Badge */}
          <motion.div style={{ y: badgeY }}>
            <motion.div
              initial={{ opacity: 0, y: 30, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
              style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '8px 20px', borderRadius: 99, background: 'rgba(200,169,81,0.08)', border: '1px solid rgba(200,169,81,0.25)', marginBottom: 44 }}
            >
              <motion.span animate={{ rotate: [0, 20, -10, 20, 0] }} transition={{ duration: 2, repeat: Infinity, repeatDelay: 3 }}>
                <svg width="13" height="13" viewBox="0 0 24 24" fill="#c8a951"><path d="M12 2l2.4 7.4H22l-6.2 4.5 2.4 7.4L12 17 5.8 21.3l2.4-7.4L2 9.4h7.6L12 2z" /></svg>
              </motion.span>
              <span style={{ fontSize: 12, fontWeight: 600, color: '#c8a951', fontFamily: 'DM Sans, sans-serif', letterSpacing: '0.08em', textTransform: 'uppercase' }}>
                Powered by Groq AI — llama-3.3-70b
              </span>
            </motion.div>
          </motion.div>

          {/* Headline */}
          <motion.div style={{ y: headlineY }}>
            <motion.h1
              initial={{ opacity: 0, x: -60 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1], delay: 0.1 }}
              style={{ fontFamily: 'Syne, sans-serif', fontSize: 'clamp(36px, 8.5vw, 96px)', fontWeight: 800, lineHeight: 1.0, color: '#f5f5f5', marginBottom: 28, letterSpacing: '-0.04em' }}
            >
              Build
              <br />
              <span style={{ background: 'linear-gradient(135deg, #c8a951 0%, #f0dc9a 50%, #c8a951 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>
                ATS-Optimized
              </span>
              <br />
              Resumes in Seconds
            </motion.h1>
          </motion.div>

          {/* Sub */}
          <motion.div style={{ y: subY }}>
            <motion.p
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.25, ease: [0.16, 1, 0.3, 1] }}
              style={{ fontSize: 'clamp(15px, 4vw, 19px)', color: '#555', lineHeight: 1.7, maxWidth: 520, margin: '0 auto 52px', fontFamily: 'DM Sans, sans-serif' }}
            >
              Your AI career assistant that crafts resumes tailored to every job description — getting you past the bots and into interviews.
            </motion.p>
          </motion.div>

          {/* CTAs */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.35, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className="hero-cta-row">
              <Link href="/auth/signup" className="hero-btn-primary">
                Start Free — No credit card
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#08090a" strokeWidth="2.5"><path d="M5 12h14M12 5l7 7-7 7" /></svg>
              </Link>
              <Link href="#features" className="hero-btn-secondary">See how it works</Link>
            </div>
          </motion.div>

          {/* Proof pills */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.45, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className="hero-proof-row">
              {[
                { icon: '✓', text: 'Free to start — no card needed', color: '#22c55e' },
                { icon: '⚡', text: 'Powered by Groq AI (llama-3.3-70b)', color: '#c8a951' },
                { icon: '✓', text: 'ATS-optimized in minutes', color: '#22c55e' },
              ].map((p, i) => (
                <div key={i} className="proof-pill">
                  <span style={{ color: p.color, fontWeight: 700 }}>{p.icon}</span>
                  {p.text}
                </div>
              ))}
            </div>
          </motion.div>

          {/* 3D Dashboard preview */}
          <motion.div
            className="hero-preview-wrap"
            initial={{ opacity: 0, y: 80, rotateX: 25, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, rotateX: 8, scale: 1 }}
            transition={{ duration: 1.2, delay: 0.5, ease: [0.16, 1, 0.3, 1] }}
            style={{ y: springPreviewY, transformStyle: 'preserve-3d', perspective: 1000 }}
          >
            <motion.div
              {...tilt}
              style={{
                rotateX: tilt.rotateX,
                rotateY: tilt.rotateY,
                transformStyle: 'preserve-3d',
                cursor: 'default',
              }}
            >
              {/* Glow behind the card */}
              <div style={{ position: 'absolute', inset: -40, borderRadius: 40, background: 'radial-gradient(ellipse, rgba(200,169,81,0.12) 0%, transparent 65%)', pointerEvents: 'none', filter: 'blur(30px)' }} />

              <div style={{ background: '#0f1011', border: '1px solid #222426', borderRadius: 24, overflow: 'hidden', boxShadow: '0 0 0 1px #1a1b1d, 0 60px 120px rgba(0,0,0,0.9), 0 0 80px rgba(200,169,81,0.08)', position: 'relative' }}>
                {/* Thin gold top bar */}
                <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 1, background: 'linear-gradient(90deg, transparent, #c8a951, transparent)', opacity: 0.5 }} />

                {/* Browser chrome */}
                <div style={{ background: '#0a0b0c', borderBottom: '1px solid #1a1b1d', padding: '14px 18px', display: 'flex', alignItems: 'center', gap: 12 }}>
                  <div style={{ display: 'flex', gap: 7 }}>
                    {['#ff5f57','#febc2e','#28c840'].map(c => <div key={c} style={{ width: 12, height: 12, borderRadius: '50%', background: c }} />)}
                  </div>
                  <div style={{ flex: 1, background: '#111', border: '1px solid #222', borderRadius: 8, padding: '7px 14px', textAlign: 'center', fontSize: 12, color: '#444', fontFamily: 'DM Sans, sans-serif' }}>
                    app.resumeai.in/dashboard
                  </div>
                </div>

                <div style={{ padding: 28 }}>
                  <div className="hero-stats-grid">
                    {[
                      { label: 'ATS Score', value: '87', unit: '/100', color: '#22c55e' },
                      { label: 'Resumes', value: '3', unit: 'created', color: '#c8a951' },
                      { label: 'Match Rate', value: '94', unit: '%', color: '#e8c96e' },
                    ].map((s, i) => (
                      <motion.div
                        key={i}
                        style={{ background: '#0a0b0c', border: '1px solid #1a1b1d', borderRadius: 16, padding: '18px 20px', translateZ: 20 }}
                        whileHover={{ scale: 1.04 }}
                      >
                        <p style={{ fontSize: 10, fontWeight: 700, color: '#444', marginBottom: 10, fontFamily: 'DM Sans, sans-serif', textTransform: 'uppercase', letterSpacing: '0.10em' }}>{s.label}</p>
                        <p style={{ fontSize: 30, fontWeight: 800, color: s.color, fontFamily: 'Syne, sans-serif', lineHeight: 1, textShadow: `0 0 24px ${s.color}55` }}>
                          {s.value}<span style={{ fontSize: 13, color: '#444', fontWeight: 400, marginLeft: 4 }}>{s.unit}</span>
                        </p>
                      </motion.div>
                    ))}
                  </div>

                  <div style={{ background: '#0a0b0c', border: '1px solid #1a1b1d', borderRadius: 18, padding: '24px 28px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16 }}>
                    <div style={{ display: 'flex', alignItems: 'flex-end', gap: 10, width: '100%', justifyContent: 'center', height: 70 }}>
                      {[{ h: 48, active: false, cls: 'bar-anim-1' },{ h: 36, active: false, cls: 'bar-anim-2' },{ h: 62, active: true, cls: 'bar-anim-3' },{ h: 44, active: false, cls: 'bar-anim-4' },{ h: 52, active: false, cls: 'bar-anim-5' }].map((b, i) => (
                        <div key={i} className={b.cls} style={{ flex: 1, maxWidth: 52, height: b.h, borderRadius: '6px 6px 0 0', background: b.active ? 'linear-gradient(180deg, #f0dc9a, #c8a951)' : '#1a1b1d', border: `1px solid ${b.active ? 'rgba(200,169,81,0.4)' : '#222'}`, boxShadow: b.active ? '0 0 16px rgba(200,169,81,0.3)' : 'none', transition: 'all 0.3s' }} />
                      ))}
                    </div>
                    <p style={{ fontSize: 12, color: '#444', fontFamily: 'DM Sans, sans-serif' }}>ATS Score History</p>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </section>
    </>
  );
}