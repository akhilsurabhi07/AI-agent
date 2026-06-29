'use client';
import { useEffect, useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';

/* ── Cursor glow ─────────────────────────────────────────────────── */
export function CursorGlow() {
  const [pos, setPos] = useState({ x: -400, y: -400 });
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const move = (e: MouseEvent) => { setPos({ x: e.clientX, y: e.clientY }); setVisible(true); };
    const hide = () => setVisible(false);
    window.addEventListener('mousemove', move);
    window.addEventListener('mouseleave', hide);
    return () => { window.removeEventListener('mousemove', move); window.removeEventListener('mouseleave', hide); };
  }, []);

  return (
    <motion.div
      animate={{ opacity: visible ? 1 : 0, x: pos.x - 200, y: pos.y - 200 }}
      transition={{ type: 'spring', stiffness: 110, damping: 22, mass: 0.5 }}
      style={{
        position: 'fixed', top: 0, left: 0,
        width: 400, height: 400, borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(200,169,81,0.07) 0%, transparent 65%)',
        pointerEvents: 'none', zIndex: 9990,
        mixBlendMode: 'screen',
      }}
    />
  );
}

/* ── Scroll progress bar ────────────────────────────────────────── */
export function ScrollProgressBar() {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const update = () => {
      const { scrollTop, scrollHeight, clientHeight } = document.documentElement;
      setProgress(scrollTop / (scrollHeight - clientHeight));
    };
    window.addEventListener('scroll', update, { passive: true });
    return () => window.removeEventListener('scroll', update);
  }, []);

  return (
    <div style={{ position: 'fixed', top: 0, left: 0, right: 0, height: 2, zIndex: 10000, background: 'rgba(255,255,255,0.04)' }}>
      <motion.div
        style={{
          height: '100%',
          background: 'linear-gradient(90deg, #c8a951, #f0dc9a, #c8a951)',
          transformOrigin: 'left',
          boxShadow: '0 0 8px rgba(200,169,81,0.60)',
        }}
        animate={{ scaleX: progress }}
        transition={{ duration: 0.05, ease: 'linear' }}
      />
    </div>
  );
}

/* ── Sticky floating CTA ────────────────────────────────────────── */
export function StickyFloatingCTA() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    const check = () => setShow(window.scrollY > window.innerHeight * 0.65);
    window.addEventListener('scroll', check, { passive: true });
    return () => window.removeEventListener('scroll', check);
  }, []);

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ opacity: 0, y: 70, scale: 0.85 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 70, scale: 0.85 }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          style={{ position: 'fixed', bottom: 32, left: '50%', translateX: '-50%', zIndex: 9995, transform: 'translateX(-50%)' }}
        >
          <motion.div
            animate={{ boxShadow: ['0 0 30px rgba(200,169,81,0.35)', '0 0 55px rgba(200,169,81,0.55)', '0 0 30px rgba(200,169,81,0.35)'] }}
            transition={{ duration: 2.5, repeat: Infinity }}
            style={{ borderRadius: 100 }}
          >
            <Link
              href="/auth/signup"
              style={{
                display: 'inline-flex', alignItems: 'center', gap: 10,
                padding: '14px 30px', borderRadius: 100,
                background: 'linear-gradient(135deg, #c8a951, #f0dc9a)',
                color: '#08090a', fontSize: 14, fontWeight: 700,
                textDecoration: 'none', fontFamily: 'DM Sans, sans-serif',
                letterSpacing: '0.01em',
                border: '1px solid rgba(255,255,255,0.15)',
                backdropFilter: 'blur(20px)',
              }}
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="#08090a"><path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" /></svg>
              Start Free — No credit card
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#08090a" strokeWidth="2.5"><path d="M5 12h14M12 5l7 7-7 7" /></svg>
            </Link>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/* ── Social proof toasts ────────────────────────────────────────── */
const toastData = [
  { name: 'Priya S.', city: 'Bangalore', action: 'just got an interview at Google 🎉' },
  { name: 'Arjun M.', city: 'Mumbai', action: 'built a resume in 90 seconds ⚡' },
  { name: 'Sneha R.', city: 'Hyderabad', action: 'improved ATS score to 94% 🚀' },
  { name: 'Karan T.', city: 'Delhi', action: 'landed a ₹24L offer 💼' },
  { name: 'Divya P.', city: 'Pune', action: 'matched 3 jobs in 5 minutes 🎯' },
  { name: 'Rohit K.', city: 'Chennai', action: 'signed up just now 👋' },
  { name: 'Ananya V.', city: 'Kolkata', action: 'got shortlisted at Microsoft 🔥' },
];

export function SocialProofToasts() {
  const [current, setCurrent] = useState<typeof toastData[0] | null>(null);
  const [visible, setVisible] = useState(false);
  const [key, setKey] = useState(0);
  const idxRef = useRef(0);

  useEffect(() => {
    const show = () => {
      const toast = toastData[idxRef.current % toastData.length];
      idxRef.current++;
      setCurrent(toast);
      setVisible(true);
      setKey(k => k + 1);
      setTimeout(() => setVisible(false), 4200);
    };
    const first = setTimeout(show, 4500);
    const interval = setInterval(show, 9000);
    return () => { clearTimeout(first); clearInterval(interval); };
  }, []);

  return (
    <div style={{ position: 'fixed', bottom: 96, left: 24, zIndex: 9992, maxWidth: 'calc(100vw - 48px)' }}>
      <AnimatePresence mode="wait">
        {visible && current && (
          <motion.div
            key={key}
            initial={{ opacity: 0, x: -60, y: 10, scale: 0.92 }}
            animate={{ opacity: 1, x: 0, y: 0, scale: 1 }}
            exit={{ opacity: 0, x: -30, scale: 0.96 }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            style={{
              background: '#0f1011',
              border: '1px solid #222426',
              borderRadius: 18,
              padding: '14px 18px',
              display: 'flex',
              alignItems: 'center',
              gap: 12,
              boxShadow: '0 8px 40px rgba(0,0,0,0.75), 0 0 0 1px #1a1b1d',
              maxWidth: 300,
              backdropFilter: 'blur(20px)',
            }}
          >
            {/* Gold shimmer left border */}
            <div style={{ position: 'absolute', left: 0, top: 8, bottom: 8, width: 2, borderRadius: 2, background: 'linear-gradient(180deg, #c8a951, #f0dc9a)', opacity: 0.8 }} />

            <div style={{ width: 36, height: 36, borderRadius: '50%', background: 'rgba(200,169,81,0.12)', border: '1px solid rgba(200,169,81,0.25)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Syne, sans-serif', fontSize: 11, fontWeight: 700, color: '#c8a951', flexShrink: 0 }}>
              {current.name.split(' ').map(n => n[0]).join('')}
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <p style={{ fontSize: 13, fontWeight: 600, color: '#f5f5f5', fontFamily: 'DM Sans, sans-serif', margin: '0 0 2px' }}>
                <span style={{ color: '#c8a951' }}>{current.name}</span>{' '}
                <span style={{ color: '#555', fontWeight: 400 }}>from {current.city}</span>
              </p>
              <p style={{ fontSize: 12, color: '#666', fontFamily: 'DM Sans, sans-serif', margin: 0, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{current.action}</p>
            </div>
            <motion.div
              animate={{ scale: [1, 1.5, 1], opacity: [1, 0.5, 1] }}
              transition={{ duration: 1.5, repeat: Infinity }}
              style={{ width: 7, height: 7, borderRadius: '50%', background: '#22c55e', flexShrink: 0 }}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
