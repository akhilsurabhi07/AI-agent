'use client';
import Link from 'next/link';
import { pricingPlans } from '@/lib/data';
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';
import { MouseEvent } from 'react';

function PricingCard({ plan, i }: { plan: typeof pricingPlans[0]; i: number }) {
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const rotateX = useSpring(useTransform(y, [-0.5, 0.5], [8, -8]), { stiffness: 250, damping: 35 });
  const rotateY = useSpring(useTransform(x, [-0.5, 0.5], [-8, 8]), { stiffness: 250, damping: 35 });
  const scale = useSpring(plan.highlighted ? 1.04 : 1, { stiffness: 300, damping: 30 });

  const onMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    x.set((e.clientX - rect.left) / rect.width - 0.5);
    y.set((e.clientY - rect.top) / rect.height - 0.5);
    scale.set(plan.highlighted ? 1.06 : 1.02);
  };
  const onMouseLeave = () => { x.set(0); y.set(0); scale.set(plan.highlighted ? 1.04 : 1); };

  return (
    <motion.div
      initial={{ opacity: 0, y: 80, rotateX: 20, filter: 'blur(10px)' }}
      whileInView={{ opacity: 1, y: 0, rotateX: 0, filter: 'blur(0px)' }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.9, delay: i * 0.12, ease: [0.16, 1, 0.3, 1] }}
      style={{ perspective: 1000 }}
    >
      <motion.div
        onMouseMove={onMouseMove}
        onMouseLeave={onMouseLeave}
        style={{ rotateX, rotateY, scale, transformStyle: 'preserve-3d', position: 'relative' }}
      >
        {plan.highlighted ? (
          <div style={{ background: 'linear-gradient(160deg, #1e1b0d 0%, #0f1011 60%)', border: '1px solid rgba(200,169,81,0.35)', borderRadius: 24, padding: 36, position: 'relative', overflow: 'hidden', boxShadow: '0 0 0 1px rgba(200,169,81,0.08), 0 0 80px rgba(200,169,81,0.12), 0 40px 100px rgba(0,0,0,0.7)' }}>
            {/* Top glow spot */}
            <div style={{ position: 'absolute', top: -80, left: '50%', transform: 'translateX(-50%)', width: 280, height: 160, background: 'radial-gradient(ellipse, rgba(200,169,81,0.22) 0%, transparent 70%)', pointerEvents: 'none' }} />
            {/* Thin shimmer top line */}
            <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 1, background: 'linear-gradient(90deg, transparent, #c8a951, transparent)', opacity: 0.7 }} />

            <div style={{ position: 'absolute', top: -16, left: '50%', transform: 'translateX(-50%)', background: 'linear-gradient(135deg, #c8a951, #e8c96e)', color: '#08090a', fontSize: 11, fontWeight: 800, padding: '5px 20px', borderRadius: 99, whiteSpace: 'nowrap', fontFamily: 'DM Sans, sans-serif', letterSpacing: '0.08em', textTransform: 'uppercase', boxShadow: '0 0 24px rgba(200,169,81,0.45)' }}>
              ⚡ Most Popular
            </div>

            <p style={{ fontSize: 13, fontWeight: 700, color: '#c8a951', marginBottom: 8, fontFamily: 'DM Sans, sans-serif', letterSpacing: '0.06em', textTransform: 'uppercase' }}>{plan.name}</p>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 4, marginBottom: 32 }}>
              <span style={{ fontFamily: 'Syne, sans-serif', fontSize: 54, fontWeight: 800, color: '#f0dc9a', lineHeight: 1, textShadow: '0 0 40px rgba(200,169,81,0.35)' }}>{plan.currency}{plan.price}</span>
              <span style={{ fontSize: 14, color: '#555', fontFamily: 'DM Sans, sans-serif' }}>{plan.period}</span>
            </div>
            <ul style={{ listStyle: 'none', padding: 0, margin: '0 0 32px', display: 'flex', flexDirection: 'column', gap: 14 }}>
              {plan.features.map((feat, j) => (
                <li key={j} style={{ display: 'flex', alignItems: 'flex-start', gap: 10, fontSize: 14, color: '#bbb', fontFamily: 'DM Sans, sans-serif', lineHeight: 1.5 }}>
                  <div style={{ width: 18, height: 18, borderRadius: '50%', background: 'rgba(200,169,81,0.15)', border: '1px solid rgba(200,169,81,0.25)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, marginTop: 1 }}>
                    <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="#c8a951" strokeWidth="3"><path d="M20 6L9 17l-5-5" /></svg>
                  </div>
                  {feat}
                </li>
              ))}
            </ul>
            <Link href="/auth/signup" style={{ display: 'block', textAlign: 'center', padding: '16px', borderRadius: 100, background: 'linear-gradient(135deg, #c8a951, #f0dc9a)', color: '#08090a', fontSize: 14, fontWeight: 700, textDecoration: 'none', fontFamily: 'DM Sans, sans-serif', boxShadow: '0 0 36px rgba(200,169,81,0.45)', letterSpacing: '0.01em', transition: 'all 0.25s' }}>
              {plan.cta}
            </Link>
          </div>
        ) : (
          <div style={{ background: '#0f1011', border: '1px solid #1a1b1d', borderRadius: 24, padding: 36, position: 'relative', overflow: 'hidden' }}>
            <p style={{ fontSize: 13, fontWeight: 700, color: '#555', marginBottom: 8, fontFamily: 'DM Sans, sans-serif', letterSpacing: '0.06em', textTransform: 'uppercase' }}>{plan.name}</p>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 4, marginBottom: 32 }}>
              <span style={{ fontFamily: 'Syne, sans-serif', fontSize: 54, fontWeight: 800, color: '#f5f5f5', lineHeight: 1 }}>{plan.currency}{plan.price}</span>
              <span style={{ fontSize: 14, color: '#444', fontFamily: 'DM Sans, sans-serif' }}>{plan.period}</span>
            </div>
            <ul style={{ listStyle: 'none', padding: 0, margin: '0 0 32px', display: 'flex', flexDirection: 'column', gap: 14 }}>
              {plan.features.map((feat, j) => (
                <li key={j} style={{ display: 'flex', alignItems: 'flex-start', gap: 10, fontSize: 14, color: '#666', fontFamily: 'DM Sans, sans-serif', lineHeight: 1.5 }}>
                  <div style={{ width: 18, height: 18, borderRadius: '50%', background: 'rgba(34,197,94,0.10)', border: '1px solid rgba(34,197,94,0.18)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, marginTop: 1 }}>
                    <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="#22c55e" strokeWidth="3"><path d="M20 6L9 17l-5-5" /></svg>
                  </div>
                  {feat}
                </li>
              ))}
            </ul>
            <Link href="/auth/signup" style={{ display: 'block', textAlign: 'center', padding: '16px', borderRadius: 100, background: 'transparent', color: '#f5f5f5', fontSize: 14, fontWeight: 600, textDecoration: 'none', border: '1px solid #2a2b2d', fontFamily: 'DM Sans, sans-serif', transition: 'all 0.25s', letterSpacing: '0.01em' }}>
              {plan.cta}
            </Link>
          </div>
        )}
      </motion.div>
    </motion.div>
  );
}

export default function Pricing() {
  return (
    <>
      <style>{`
        .pricing-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 20px;
          align-items: center;
        }
        .pricing-section {
          background: #08090a; padding: 130px 24px; position: relative; overflow: hidden;
        }
        @media (max-width: 820px) { .pricing-grid { grid-template-columns: 1fr !important; } }
        @media (max-width: 768px) { .pricing-section { padding: 60px 20px; } }
      `}</style>

      <section id="pricing" className="pricing-section">
        <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 1, background: 'linear-gradient(90deg, transparent, #c8a951 30%, #c8a951 70%, transparent)', opacity: 0.10 }} />

        {/* Large ambient orb behind pricing */}
        <div style={{ position: 'absolute', top: '30%', left: '50%', transform: 'translate(-50%, -50%)', width: 800, height: 500, background: 'radial-gradient(ellipse, rgba(200,169,81,0.05) 0%, transparent 65%)', pointerEvents: 'none' }} />

        <div style={{ maxWidth: 1100, margin: '0 auto' }}>
          <motion.div
            initial={{ opacity: 0, y: 50, rotateX: 15 }}
            whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
            viewport={{ once: true, margin: '-100px' }}
            transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
            style={{ textAlign: 'center', marginBottom: 80 }}
          >
            <div style={{ display: 'inline-flex', alignItems: 'center', padding: '6px 18px', borderRadius: 99, background: 'rgba(200,169,81,0.08)', border: '1px solid rgba(200,169,81,0.20)', marginBottom: 24 }}>
              <span style={{ fontSize: 11, fontWeight: 700, color: '#c8a951', letterSpacing: '0.14em', textTransform: 'uppercase', fontFamily: 'DM Sans, sans-serif' }}>Pricing</span>
            </div>
            <h2 style={{ fontFamily: 'Syne, sans-serif', fontSize: 'clamp(32px, 5vw, 56px)', fontWeight: 800, color: '#f5f5f5', marginBottom: 16, letterSpacing: '-0.03em' }}>
              Simple, transparent pricing
            </h2>
            <p style={{ fontSize: 17, color: '#555', fontFamily: 'DM Sans, sans-serif', lineHeight: 1.6 }}>
              Start free, upgrade when you need more power
            </p>
          </motion.div>

          <div className="pricing-grid">
            {pricingPlans.map((plan, i) => <PricingCard key={plan.id} plan={plan} i={i} />)}
          </div>

          <motion.p
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7, delay: 0.4 }}
            style={{ textAlign: 'center', fontSize: 13, color: '#333', marginTop: 36, fontFamily: 'DM Sans, sans-serif' }}
          >
            Free plan available forever. No credit card required to start. Paid via Razorpay — UPI, cards, and net banking accepted.
          </motion.p>
        </div>
      </section>
    </>
  );
}