'use client';
import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';

export default function BTechProjectsPage() {
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [msg, setMsg] = useState('');

  useEffect(() => {
    const prefillEmail = async () => {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        if (session?.user?.email) {
          setEmail(session.user.email);
        }
      } catch {}
    };
    prefillEmail();
  }, []);

  const handleJoinWishlist = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubmitting(true);
    setMsg('');
    try {
      const { error } = await supabase.from('wishlist').insert({ email: email.trim(), feature: 'btech_projects' });
      if (error) throw error;
      setSubmitted(true);
      setMsg('🎉 Successfully joined the BTech Projects Wishlist!');
    } catch (err) {
      setMsg('❌ Failed to join. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const mockProjects = [
    { title: 'AI Resume Parser & ATS Matcher', tech_stack: ['Next.js', 'TypeScript', 'TailwindCSS', 'Supabase', 'Reshire AI'], difficulty: 'Hard', year: 4 },
    { title: 'Next.js 15 SaaS Starter Boilerplate', tech_stack: ['Next.js', 'React', 'TypeScript', 'TailwindCSS', 'Supabase', 'Razorpay'], difficulty: 'Medium', year: 4 },
    { title: 'Machine Learning Crop Yield Predictor', tech_stack: ['Python', 'Flask', 'Pandas', 'Scikit-Learn', 'HTML/CSS'], difficulty: 'Medium', year: 3 },
    { title: 'Personal Developer Portfolio Website', tech_stack: ['React.js', 'Framer Motion', 'TailwindCSS'], difficulty: 'Easy', year: 3 },
  ];

  return (
    <div style={{ padding: '32px 24px 80px', background: '#efece7', minHeight: '100vh', position: 'relative', fontFamily: 'DM Sans, sans-serif', boxSizing: 'border-box' }}>
      
      {/* Header (unblurred) */}
      <div style={{ maxWidth: 1040, margin: '0 auto 32px' }}>
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '4px 12px', borderRadius: 99, background: 'rgba(91,82,232,0.1)', border: '1px solid rgba(91,82,232,0.22)', color: '#5b52e8', fontSize: 11, fontWeight: 700, marginBottom: 12 }}>
          ✨ FEATURE IN PROGRESS
        </div>
        <h1 style={{ fontFamily: 'Syne, sans-serif', fontSize: 28, fontWeight: 800, color: '#1c1917', margin: '0 0 8px' }}>BTech Project Templates 📁</h1>
        <p style={{ fontSize: 15, color: '#57534e', margin: 0 }}>
          Download ready-made, ATS-friendly projects designed for 3rd and 4th-year BTech students. Directly import these projects into your developer portfolio and add them to your resume.
        </p>
      </div>

      {/* Blurred Content */}
      <div style={{ maxWidth: 1040, margin: '0 auto', filter: 'blur(7px)', pointerEvents: 'none', userSelect: 'none' }}>
        {/* Mock Year Tabs */}
        <div style={{ display: 'flex', gap: 8, marginBottom: 24, borderBottom: '2px solid #cdc8c0', paddingBottom: 12 }}>
          <div style={{ padding: '10px 20px', background: '#dedad3', borderRadius: 8, fontWeight: 'bold' }}>3rd Year Projects</div>
          <div style={{ padding: '10px 20px', background: 'transparent', borderRadius: 8 }}>4th Year Projects</div>
        </div>

        {/* Mock Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: 18 }}>
          {mockProjects.map((p, i) => (
            <div key={i} style={{ background: '#faf7f4', border: '1px solid #cdc8c0', borderRadius: 18, padding: 24 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12 }}>
                <span style={{ fontSize: 11, padding: '3px 8px', borderRadius: 6, background: '#dedad3' }}>BTech Year {p.year}</span>
                <span style={{ fontSize: 11, padding: '3px 8px', borderRadius: 6, background: 'rgba(239,68,68,0.1)', color: '#ef4444' }}>{p.difficulty}</span>
              </div>
              <h3 style={{ fontSize: 16, fontWeight: 700, margin: '0 0 8px' }}>{p.title}</h3>
              <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap', marginBottom: 16 }}>
                {p.tech_stack.map((t, idx) => (
                  <span key={idx} style={{ fontSize: 10, padding: '2px 6px', background: '#efece7', borderRadius: 4 }}>{t}</span>
                ))}
              </div>
              <div style={{ borderTop: '1px solid #dedad3', paddingTop: 14, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ height: 34, background: '#dedad3', borderRadius: 8, width: '100%' }} />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Wishlist Overlay Card */}
      <div style={{
        position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center',
        padding: '40px 16px', zIndex: 10, background: 'rgba(239, 236, 231, 0.3)', backdropFilter: 'blur(4px)',
        overflowY: 'auto'
      }}>
        <div style={{
          background: 'rgba(250, 247, 244, 0.94)',
          backdropFilter: 'blur(16px)',
          border: '2px solid rgba(91,82,232,0.25)',
          borderRadius: 24,
          padding: '40px 32px',
          maxWidth: 500,
          width: '100%',
          textAlign: 'center',
          boxShadow: '0 12px 45px rgba(91,82,232,0.18)',
        }}>
          <div style={{
            width: 64, height: 64, borderRadius: 20, background: 'linear-gradient(135deg, #5b52e8, #a78bfa)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px',
            boxShadow: '0 4px 14px rgba(91,82,232,0.30)', fontSize: 30
          }}>
            📁
          </div>
          <h2 style={{ fontFamily: 'Syne, sans-serif', fontSize: 22, fontWeight: 800, color: '#1c1917', margin: '0 0 10px' }}>BTech Projects — Coming Soon</h2>
          <p style={{ fontSize: 14, color: '#57534e', lineHeight: 1.6, margin: '0 0 24px' }}>
            We are curating a library of ready-to-download, fully functional computer science templates specifically designed for 3rd and 4th-year BTech engineering curricula. Complete with source code, setup instructions, and features.
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, textAlign: 'left', marginBottom: 28, background: 'rgba(91,82,232,0.04)', padding: '16px 20px', borderRadius: 14, border: '1.5px dashed rgba(91,82,232,0.18)' }}>
            <div style={{ fontSize: 13, display: 'flex', alignItems: 'center', gap: 8, color: '#1c1917' }}><span style={{ color: '#5b52e8', fontWeight: 'bold' }}>✓</span> Complete download links to working codebase ZIP files</div>
            <div style={{ fontSize: 13, display: 'flex', alignItems: 'center', gap: 8, color: '#1c1917' }}><span style={{ color: '#5b52e8', fontWeight: 'bold' }}>✓</span> Categorized by 3rd Year & 4th Year suitability</div>
            <div style={{ fontSize: 13, display: 'flex', alignItems: 'center', gap: 8, color: '#1c1917' }}><span style={{ color: '#5b52e8', fontWeight: 'bold' }}>✓</span> Includes step-by-step setup guides and key feature breakdowns</div>
          </div>

          {submitted ? (
            <div style={{ color: '#16a34a', fontWeight: 700, fontSize: 15, padding: '12px 0' }}>{msg}</div>
          ) : (
            <form onSubmit={handleJoinWishlist} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <input
                type="email"
                required
                placeholder="Enter your email address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                style={{
                  width: '100%', padding: '13px 16px', borderRadius: 12, border: '1.5px solid #cdc8c0',
                  background: 'white', color: '#1c1917', fontSize: 14, outline: 'none', boxSizing: 'border-box'
                }}
              />
              <button
                type="submit"
                disabled={submitting}
                style={{
                  width: '100%', padding: '13px', borderRadius: 12, border: 'none',
                  background: '#5b52e8', color: 'white', fontWeight: 700, fontSize: 14,
                  cursor: submitting ? 'not-allowed' : 'pointer', transition: 'background 0.2s',
                  boxShadow: '0 4px 12px rgba(91,82,232,0.25)'
                }}
              >
                {submitting ? 'Submitting...' : 'Join the BTech Projects Wishlist'}
              </button>
            </form>
          )}

          <p style={{ fontSize: 11, color: '#a8a29e', marginTop: 12, margin: '12px 0 0' }}>Get notified as soon as this feature goes live.</p>
        </div>
      </div>

    </div>
  );
}
