'use client';
import { Sparkles, BarChart3, Target, Globe, Zap, LayoutTemplate, Users, ShieldCheck } from 'lucide-react';
import Link from 'next/link';
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';
import { MouseEvent } from 'react';

const features = [
  { Icon: Sparkles, title: 'AI Resume Builder', desc: 'Generate professional bullet points and descriptions instantly using Groq AI. Just describe your experience and watch AI craft compelling content.', color: '#c8a951', glow: 'rgba(200,169,81,0.18)', badge: 'Most Popular' },
  { Icon: BarChart3, title: 'ATS Score Checker', desc: 'Get a 0–100 ATS compatibility score with detailed breakdown of missing keywords, formatting issues, and improvement suggestions.', color: '#22c55e', glow: 'rgba(34,197,94,0.14)' },
  { Icon: Target, title: 'Job Description Matcher', desc: 'Paste any job description and instantly see your match percentage, missing skills, and tailored suggestions to maximize your chances.', color: '#e8c96e', glow: 'rgba(232,201,110,0.14)' },
  { Icon: Globe, title: 'Chrome Extension', desc: 'One-click resume customization while browsing LinkedIn or any job board. Apply smarter without switching tabs.', color: '#a78bfa', glow: 'rgba(167,139,250,0.14)', badge: 'Coming Soon' },
  { Icon: Zap, title: 'Instant Generation', desc: 'From blank to interview-ready in under 2 minutes. AI fills in professional summaries, achievements, and skills automatically.', color: '#38bdf8', glow: 'rgba(56,189,248,0.14)' },
  { Icon: LayoutTemplate, title: 'Professional Templates', desc: 'Clean, professionally designed templates — Modern, Classic, Minimal, and Executive. All ATS-optimized and fully customizable.', color: '#f472b6', glow: 'rgba(244,114,182,0.14)' },
  { Icon: Users, title: 'Multi-Role Profiles', desc: 'Maintain separate resumes for different roles and industries. Switch between them instantly for different applications.', color: '#fb923c', glow: 'rgba(251,146,60,0.14)' },
  { Icon: ShieldCheck, title: 'Privacy First', desc: 'Your data is encrypted and never shared. Delete your account and all data instantly. GDPR compliant.', color: '#34d399', glow: 'rgba(52,211,153,0.14)' },
];

/* ── 3D tilt card ─────────────────────────────────────────────────── */
function FeatureCard3D({ f, i }: { f: typeof features[0]; i: number }) {
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const rotateX = useSpring(useTransform(y, [-0.5, 0.5], [12, -12]), { stiffness: 250, damping: 35 });
  const rotateY = useSpring(useTransform(x, [-0.5, 0.5], [-12, 12]), { stiffness: 250, damping: 35 });
  const glowX = useTransform(x, [-0.5, 0.5], ['0%', '100%']);
  const glowY = useTransform(y, [-0.5, 0.5], ['0%', '100%']);
  const scale = useSpring(1, { stiffness: 300, damping: 30 });

  const onMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    x.set((e.clientX - rect.left) / rect.width - 0.5);
    y.set((e.clientY - rect.top) / rect.height - 0.5);
    scale.set(1.02);
  };
  const onMouseLeave = () => { x.set(0); y.set(0); scale.set(1); };

  return (
    <motion.div
      initial={{ opacity: 0, y: 60, rotateX: 15, scale: 0.92, filter: 'blur(8px)' }}
      whileInView={{ opacity: 1, y: 0, rotateX: 0, scale: 1, filter: 'blur(0px)' }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.8, delay: (i % 4) * 0.08, ease: [0.16, 1, 0.3, 1] }}
      style={{ perspective: 800 }}
    >
      <motion.div
        onMouseMove={onMouseMove}
        onMouseLeave={onMouseLeave}
        style={{ rotateX, rotateY, scale, transformStyle: 'preserve-3d', cursor: 'pointer', position: 'relative' }}
      >
        {/* Dynamic radial spotlight following mouse */}
        <motion.div
          style={{
            position: 'absolute', inset: 0, borderRadius: 24, pointerEvents: 'none',
            background: `radial-gradient(circle at ${glowX} ${glowY}, ${f.glow} 0%, transparent 60%)`,
            opacity: 0, zIndex: 1,
          }}
          whileHover={{ opacity: 1 }}
          transition={{ duration: 0.15 }}
        />

        <Link
          href="/dashboard"
          style={{ display: 'block', textDecoration: 'none', background: '#0f1011', border: '1px solid #1a1b1d', borderRadius: 24, padding: '32px 28px', position: 'relative', overflow: 'hidden', transition: 'border-color 0.25s' }}
        >
          {/* Shimmer line top */}
          <motion.div
            style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 1, background: `linear-gradient(90deg, transparent, ${f.color}, transparent)`, opacity: 0 }}
            whileHover={{ opacity: 0.6 }}
            transition={{ duration: 0.25 }}
          />

          {f.badge && (
            <div style={{ position: 'absolute', top: 20, right: 20, fontSize: 10, fontWeight: 700, padding: '4px 12px', borderRadius: 99, background: `${f.color}18`, color: f.color, border: `1px solid ${f.color}30`, fontFamily: 'DM Sans, sans-serif', letterSpacing: '0.06em', textTransform: 'uppercase' }}>
              {f.badge}
            </div>
          )}

          {/* Icon with translateZ for depth */}
          <motion.div
            style={{ width: 52, height: 52, borderRadius: 16, background: `${f.color}12`, border: `1px solid ${f.color}22`, display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 22, color: f.color, translateZ: 30 }}
            whileHover={{ scale: 1.1, boxShadow: `0 0 28px ${f.color}30` }}
            transition={{ duration: 0.25 }}
          >
            <f.Icon size={22} />
          </motion.div>

          <h3 style={{ fontFamily: 'Syne, sans-serif', fontSize: 15, fontWeight: 700, color: '#f5f5f5', marginBottom: 10, letterSpacing: '-0.01em', lineHeight: 1.3 }}>
            {f.title}
          </h3>
          <p style={{ fontSize: 13, color: '#555', lineHeight: 1.75, fontFamily: 'DM Sans, sans-serif', margin: 0 }}>
            {f.desc}
          </p>
        </Link>
      </motion.div>
    </motion.div>
  );
}

export default function Features() {
  return (
    <>
      <style>{`
        .features-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 16px;
        }
        .features-section {
          background: #08090a; padding: 130px 24px; position: relative; overflow: hidden;
        }
        @media (max-width: 1080px) { .features-grid { grid-template-columns: repeat(2, 1fr); } }
        @media (max-width: 768px)  { .features-section { padding: 60px 20px; } }
        @media (max-width: 580px)  { .features-grid { grid-template-columns: 1fr; } }
      `}</style>

      <section id="features" className="features-section">
        {/* 3D rotating ring accent */}
        <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', width: 800, height: 800, borderRadius: '50%', border: '1px solid rgba(200,169,81,0.04)', pointerEvents: 'none' }} />
        <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', width: 1200, height: 1200, borderRadius: '50%', border: '1px solid rgba(200,169,81,0.025)', pointerEvents: 'none' }} />

        <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 1, background: 'linear-gradient(90deg, transparent, #c8a951 30%, #c8a951 70%, transparent)', opacity: 0.10 }} />

        <div style={{ maxWidth: 1200, margin: '0 auto' }}>
          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: 50, rotateX: 15 }}
            whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
            viewport={{ once: true, margin: '-100px' }}
            transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
            style={{ textAlign: 'center', marginBottom: 72 }}
          >
            <div style={{ display: 'inline-flex', alignItems: 'center', padding: '6px 18px', borderRadius: 99, background: 'rgba(200,169,81,0.08)', border: '1px solid rgba(200,169,81,0.20)', marginBottom: 24 }}>
              <span style={{ fontSize: 11, fontWeight: 700, color: '#c8a951', letterSpacing: '0.14em', textTransform: 'uppercase', fontFamily: 'DM Sans, sans-serif' }}>Features</span>
            </div>
            <h2 style={{ fontFamily: 'Syne, sans-serif', fontSize: 'clamp(32px, 5vw, 58px)', fontWeight: 800, color: '#f5f5f5', marginBottom: 18, letterSpacing: '-0.03em', lineHeight: 1.06 }}>
              Everything you need to{' '}
              <span style={{ background: 'linear-gradient(135deg, #c8a951 0%, #f0dc9a 50%, #c8a951 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>
                land the job
              </span>
            </h2>
            <p style={{ fontSize: 17, color: '#555', maxWidth: 500, margin: '0 auto', lineHeight: 1.7, fontFamily: 'DM Sans, sans-serif' }}>
              A complete AI-powered toolkit for your job search — from creating to customizing to crushing the ATS.
            </p>
          </motion.div>

          <div className="features-grid">
            {features.map((f, i) => <FeatureCard3D key={i} f={f} i={i} />)}
          </div>
        </div>
      </section>
    </>
  );
}