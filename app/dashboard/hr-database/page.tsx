'use client';
import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';

export default function HRDatabasePage() {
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
      const { error } = await supabase.from('wishlist').insert({ email: email.trim(), feature: 'hr_database' });
      if (error) throw error;
      setSubmitted(true);
      setMsg('🎉 Successfully joined the HR Recruiter Database Wishlist!');
    } catch (err) {
      setMsg('❌ Failed to join. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const mockContacts = [
    { name: 'Sanjana Sen', designation: 'Technical Recruiter', company: 'Razorpay', email: 'sanj***@razorpay.com', location: 'Bangalore', type: 'Startup', domain: 'Fintech' },
    { name: 'Karthik Prabhu', designation: 'Talent Scout Manager', company: ' CRED', email: 'kart***@cred.club', location: 'Bangalore', type: 'Startup', domain: 'Fintech' },
    { name: 'Preeti Sharma', designation: 'HR lead & People', company: 'Google India', email: 'pree***@google.com', location: 'Hyderabad', type: 'MNC', domain: 'IT' },
    { name: 'Venkatesh Rao', designation: 'Lead Recruiter', company: 'Infosys', email: 'venk***@infosys.com', location: 'Pune', type: 'MNC', domain: 'IT' },
    { name: 'Amit Patel', designation: 'Technical Recruiting Head', company: 'Zerodha', email: 'amit***@zerodha.com', location: 'Bangalore', type: 'Startup', domain: 'Fintech' },
    { name: 'Neha Gupta', designation: 'HR Manager', company: 'Zomato', email: 'neha***@zomato.com', location: 'Delhi NCR', type: 'Startup', domain: 'E-commerce' },
  ];

  return (
    <div style={{ padding: '32px 24px 80px', background: '#efece7', minHeight: '100vh', position: 'relative', fontFamily: 'DM Sans, sans-serif', boxSizing: 'border-box' }}>
      
      {/* Header (unblurred) */}
      <div style={{ maxWidth: 1040, margin: '0 auto 32px' }}>
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '4px 12px', borderRadius: 99, background: 'rgba(91,82,232,0.1)', border: '1px solid rgba(91,82,232,0.22)', color: '#5b52e8', fontSize: 11, fontWeight: 700, marginBottom: 12 }}>
          ✨ FEATURE IN PROGRESS
        </div>
        <h1 style={{ fontFamily: 'Syne, sans-serif', fontSize: 28, fontWeight: 800, color: '#1c1917', margin: '0 0 8px' }}>HR Recruiter Database 👥</h1>
        <p style={{ fontSize: 15, color: '#57534e', margin: 0 }}>
          Find active recruiter contacts at top startups and MNCs in India. Generate customized, response-optimized cold emails instantly using our AI assistant.
        </p>
      </div>

      {/* Blurred Content */}
      <div style={{ maxWidth: 1040, margin: '0 auto', filter: 'blur(7px)', pointerEvents: 'none', userSelect: 'none' }}>
        {/* Mock filters */}
        <div style={{ display: 'flex', gap: 12, marginBottom: 24, flexWrap: 'wrap' }}>
          <div style={{ padding: '12px 16px', background: '#faf7f4', border: '1px solid #cdc8c0', borderRadius: 12, width: 240 }}>Search companies...</div>
          <div style={{ padding: '12px 16px', background: '#faf7f4', border: '1px solid #cdc8c0', borderRadius: 12 }}>Filter City</div>
          <div style={{ padding: '12px 16px', background: '#faf7f4', border: '1px solid #cdc8c0', borderRadius: 12 }}>Filter Domain</div>
        </div>

        {/* Mock Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: 16 }}>
          {mockContacts.map((c, i) => (
            <div key={i} style={{ background: '#faf7f4', border: '1px solid #cdc8c0', borderRadius: 18, padding: 22 }}>
              <div style={{ display: 'flex', gap: 12, marginBottom: 12 }}>
                <div style={{ width: 44, height: 44, borderRadius: '50%', background: '#5b52e8' }} />
                <div>
                  <div style={{ fontWeight: 700 }}>{c.name}</div>
                  <div style={{ fontSize: 12, color: '#57534e' }}>{c.designation}</div>
                </div>
              </div>
              <div style={{ display: 'flex', gap: 6, marginBottom: 12 }}>
                <span style={{ fontSize: 11, padding: '3px 8px', borderRadius: 8, background: '#dedad3' }}>{c.company}</span>
                <span style={{ fontSize: 11, padding: '3px 8px', borderRadius: 8, background: '#dedad3' }}>{c.location}</span>
              </div>
              <div style={{ borderTop: '1px solid #dedad3', paddingTop: 12, fontSize: 13 }}>{c.email}</div>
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
            👥
          </div>
          <h2 style={{ fontFamily: 'Syne, sans-serif', fontSize: 22, fontWeight: 800, color: '#1c1917', margin: '0 0 10px' }}>HR Database — Coming Soon</h2>
          <p style={{ fontSize: 14, color: '#57534e', lineHeight: 1.6, margin: '0 0 24px' }}>
            We are building a comprehensive database of 1000+ technical recruiter and HR leads at top Indian startups, SaaS, and MNCs. Generate response-optimized cold emails instantly using AI.
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, textAlign: 'left', marginBottom: 28, background: 'rgba(91,82,232,0.04)', padding: '16px 20px', borderRadius: 14, border: '1.5px dashed rgba(91,82,232,0.18)' }}>
            <div style={{ fontSize: 13, display: 'flex', alignItems: 'center', gap: 8, color: '#1c1917' }}><span style={{ color: '#5b52e8', fontWeight: 'bold' }}>✓</span> 1000+ Direct HR Recruiter Contact Database</div>
            <div style={{ fontSize: 13, display: 'flex', alignItems: 'center', gap: 8, color: '#1c1917' }}><span style={{ color: '#5b52e8', fontWeight: 'bold' }}>✓</span> Interactive filters by company, city, and tech domain</div>
            <div style={{ fontSize: 13, display: 'flex', alignItems: 'center', gap: 8, color: '#1c1917' }}><span style={{ color: '#5b52e8', fontWeight: 'bold' }}>✓</span> AI Cold Email Generator (with domain and project highlighting)</div>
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
                {submitting ? 'Submitting...' : 'Join the HR Database Wishlist'}
              </button>
            </form>
          )}

          <p style={{ fontSize: 11, color: '#a8a29e', marginTop: 12, margin: '12px 0 0' }}>Get notified as soon as this feature goes live.</p>
        </div>
      </div>

    </div>
  );
}
