'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import DashboardHeader from '@/components/dashboard/DashboardHeader';
import PaymentModal from '@/components/dashboard/PaymentModal';
import { supabase } from '@/lib/supabase';

const PLANS = [
  {
    id: 'free',
    name: 'Free',
    price: '₹0',
    originalPrice: '',
    period: 'forever',
    icon: '👤',
    color: '#57534e',
    bg: 'rgba(87,83,78,0.06)',
    border: 'rgba(87,83,78,0.18)',
    features: [
      '10 AI credits total',
      '1 resume only',
      'Free templates only',
      'Basic ATS score check',
      'No AI chatbot',
    ],
    cta: 'Current Free Tier',
    ctaDisabled: true,
  },
  {
    id: 'pro',
    name: 'Pro',
    price: '₹149',
    originalPrice: '₹299',
    period: '/month',
    icon: '⚡',
    color: '#2563eb',
    color2: '#6366f1',
    bg: 'rgba(59,130,246,0.06)',
    border: 'rgba(59,130,246,0.22)',
    gradient: 'linear-gradient(135deg, #3b82f6, #6366f1)',
    features: [
      '100 AI credits / month',
      'Unlimited resumes',
      'All templates unlocked',
      'Full ATS score analysis',
      'AI career chatbot',
      'Chrome Agent (Tailor resume)',
      'Buy extra credits anytime',
    ],
    cta: 'Upgrade to Pro',
    popular: true,
  },
  {
    id: 'premium',
    name: 'Gold',
    price: '₹299',
    originalPrice: '₹599',
    period: '/month',
    icon: '👑',
    color: '#d4a017',
    color2: '#f59e0b',
    bg: 'rgba(212,160,23,0.06)',
    border: 'rgba(212,160,23,0.25)',
    gradient: 'linear-gradient(135deg, #d4a017, #f59e0b, #fbbf24)',
    features: [
      '500 AI credits / month',
      'Unlimited resumes',
      'All templates free',
      '100% ATS score AI analysis',
      'Unlimited AI chatbot',
      'Chrome Agent (Auto-Apply & Tracker)',
      'Buy extra credits anytime',
    ],
    cta: 'Upgrade to Gold',
  },
];

const sections = [
  { id: 'profile', icon: '👤', label: 'Profile' },
  { id: 'billing', icon: '💳', label: 'Billing & Plan' },
  { id: 'notifications', icon: '🔔', label: 'Notifications' },
  { id: 'security', icon: '🔒', label: 'Security' },
];

export default function SettingsPage() {
  const [active, setActive] = useState('billing');
  const router = useRouter();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [saved, setSaved] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const [plan, setPlan] = useState('free');
  const [creditsUsed, setCreditsUsed] = useState(0);
  const [creditsLimit, setCreditsLimit] = useState(10);
  const [loadingBilling, setLoadingBilling] = useState(true);
  const [paymentModal, setPaymentModal] = useState<{ plan: 'pro' | 'premium' | 'topup'; planName: string; price: number; credits?: number } | null>(null);
  const [restoring, setRestoring] = useState(false);
  const [restoreMsg, setRestoreMsg] = useState('');
  const [cancelling, setCancelling] = useState(false);
  const [cancelMsg, setCancelMsg] = useState('');

  const reloadPlan = async () => {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) return;
    try {
      const res = await fetch('/api/credits', {
        headers: { Authorization: `Bearer ${session.access_token}` },
      });
      const data = await res.json();
      if (data.success) {
        setPlan(data.plan ?? 'free');
        setCreditsUsed(data.used ?? 0);
        setCreditsLimit(data.limit ?? 10);
      }
    } finally {
      setLoadingBilling(false);
    }
  };

  const cancelSubscription = async () => {
    if (!window.confirm('Cancel your subscription? You keep full access until the end of your current billing period.')) return;
    setCancelling(true);
    setCancelMsg('');
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) { setCancelMsg('Session expired. Please refresh.'); return; }
      const res = await fetch('/api/payment/cancel-subscription', {
        method: 'POST',
        headers: { Authorization: `Bearer ${session.access_token}` },
      });
      const data = await res.json();
      setCancelMsg(data.message ?? data.error ?? 'Something went wrong.');
      if (res.ok) await reloadPlan();
    } catch {
      setCancelMsg('Something went wrong. Please try again.');
    } finally {
      setCancelling(false);
    }
  };

  const restorePlan = async () => {
    setRestoring(true);
    setRestoreMsg('');
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) { setRestoreMsg('Session expired. Please refresh.'); return; }
      const res = await fetch('/api/payment/restore-plan', {
        method: 'POST',
        headers: { Authorization: `Bearer ${session.access_token}` },
      });
      const data = await res.json();
      if (res.ok) {
        setRestoreMsg(data.message);
        await reloadPlan();
      } else {
        setRestoreMsg(data.error ?? 'No paid subscription found for this account.');
      }
    } catch {
      setRestoreMsg('Something went wrong. Please try again.');
    } finally {
      setRestoring(false);
    }
  };

  useEffect(() => {
    const init = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) return;
      setEmail(session.user.email ?? '');

      const { data: profile } = await supabase
        .from('profiles')
        .select('name')
        .eq('id', session.user.id)
        .single();
      if (profile?.name) setName(profile.name);

      await reloadPlan();
    };
    init();
  }, []);

  const save = async () => {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) return;
    setSaved(false);
    await supabase.from('profiles')
      .update({ name })
      .eq('id', session.user.id);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const handleSignOut = async () => {
    setSigningOut(true);
    await supabase.auth.signOut();
    router.push('/auth/login');
  };

  const inp: React.CSSProperties = {
    width: '100%', padding: '13px 16px', borderRadius: 12,
    border: '1px solid #cdc8c0', background: '#efece7', color: '#1c1917',
    fontSize: 14, outline: 'none', boxSizing: 'border-box',
    fontFamily: 'DM Sans, sans-serif', transition: 'all 0.2s',
  };

  const currentPlan = PLANS.find(p => p.id === plan) ?? PLANS[0];
  const pct = Math.min(100, (creditsUsed / (creditsLimit || 1)) * 100);
  const barColor = plan === 'premium'
    ? 'linear-gradient(90deg,#d4a017,#f59e0b,#fbbf24)'
    : plan === 'pro'
    ? 'linear-gradient(90deg,#3b82f6,#6366f1)'
    : '#57534e';

  return (
    <>
      <style>{`
        .snav {
          display: flex; align-items: center; gap: 8px; padding: 10px 14px;
          border-radius: 12px; font-size: 14px; font-weight: 500; font-family: 'DM Sans', sans-serif;
          cursor: pointer; border: 1.5px solid transparent; transition: all 0.18s;
          background: none; white-space: nowrap;
        }
        .snav:hover { background: #efece7; color: #1c1917; }
        .snav-active { background: rgba(91,82,232,0.08); color: #5b52e8; border-color: rgba(91,82,232,0.18); font-weight: 600; }
        .snav-inactive { color: #57534e; }
        .snav-desktop { margin-bottom: 4px; width: 100%; text-align: left; }
        .save-btn {
          display: inline-flex; align-items: center; gap: 7px; padding: 12px 24px;
          border-radius: 12px; font-size: 14px; font-weight: 600; border: none;
          cursor: pointer; font-family: 'DM Sans', sans-serif; transition: all 0.2s;
        }
        .save-btn-normal { background: #5b52e8; color: white; box-shadow: 0 2px 10px rgba(91,82,232,0.25); }
        .save-btn-normal:hover { background: #4f47d0; transform: translateY(-1px); }
        .save-btn-success { background: #16a34a; color: white; }
        .cbox { background: #faf7f4; border: 1px solid #cdc8c0; border-radius: 18px; padding: 28px; box-shadow: 0 1px 4px rgba(0,0,0,0.05); }
        .l-input:focus { border-color: #5b52e8 !important; box-shadow: 0 0 0 3px rgba(91,82,232,0.10) !important; }
        .plan-card { border-radius: 16px; padding: 22px 24px; transition: all 0.2s; position: relative; }
        .plan-card:hover { transform: translateY(-2px); box-shadow: 0 8px 24px rgba(0,0,0,0.08); }
        .upgrade-cta {
          display: block; width: 100%; padding: 13px; border-radius: 12px;
          font-size: 14px; font-weight: 700; border: none; cursor: pointer;
          font-family: 'DM Sans', sans-serif; transition: all 0.2s; text-align: center; text-decoration: none;
        }
        .upgrade-cta:hover { transform: translateY(-1px); }

        /* ─── RESPONSIVE ─── */
        .settings-wrap { display: flex; padding: 28px 28px 48px; gap: 20px; max-width: 1020px; }
        .settings-sidenav-wrap { width: 200px; flex-shrink: 0; display: flex; flex-direction: column; }
        .settings-panel-wrap { flex: 1; min-width: 0; }
        .s-plan-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 14px; }
        .s-topup-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; }
        .cbox { padding: 28px; }

        @media (max-width: 1024px) {
          .s-plan-grid { grid-template-columns: repeat(2, 1fr); }
          .s-topup-grid { grid-template-columns: repeat(2, 1fr); }
        }

        @media (max-width: 768px) {
          .settings-wrap { flex-direction: column; padding: 16px 16px 48px; gap: 12px; }
          .settings-sidenav-wrap {
            width: 100%; flex-direction: row; overflow-x: auto;
            gap: 6px; padding-bottom: 6px; scrollbar-width: none;
            border-bottom: 1px solid #e8e4de; padding-bottom: 12px;
          }
          .settings-sidenav-wrap::-webkit-scrollbar { display: none; }
          .snav-desktop { width: auto; margin-bottom: 0; }
          .settings-signout-desktop { display: none !important; }
          .s-plan-grid { grid-template-columns: 1fr !important; }
          .s-topup-grid { grid-template-columns: repeat(2, 1fr) !important; }
          .cbox { padding: 18px 16px; border-radius: 14px; }
          .settings-panel-wrap { width: 100%; }
        }
        @media (max-width: 400px) {
          .s-topup-grid { grid-template-columns: 1fr !important; }
        }
      `}</style>

      <div>
        <DashboardHeader title="Settings" subtitle="Manage your account and plan" />
        <div className="settings-wrap">

          {/* Side nav */}
          <div className="settings-sidenav-wrap">
            {sections.map(s => (
              <button
                key={s.id}
                onClick={() => setActive(s.id)}
                className={`snav snav-desktop ${active === s.id ? 'snav-active' : 'snav-inactive'}`}
              >
                <span style={{ fontSize: 16 }}>{s.icon}</span>
                {s.label}
              </button>
            ))}
            <div className="settings-signout-desktop" style={{ marginTop: 16, borderTop: '1px solid #e8e4de', paddingTop: 12 }}>
              <button
                onClick={handleSignOut}
                disabled={signingOut}
                className="snav snav-inactive"
                style={{ color: '#dc2626', width: '100%' }}
              >
                <span style={{ fontSize: 17 }}>🚪</span>
                {signingOut ? 'Signing out…' : 'Sign Out'}
              </button>
            </div>
          </div>

          {/* Panel */}
          <div className="settings-panel-wrap">

            {/* ── Profile ── */}
            {active === 'profile' && (
              <div className="cbox">
                <h2 style={{ fontFamily: 'Syne, sans-serif', fontSize: 18, fontWeight: 700, color: '#1c1917', marginBottom: 24 }}>
                  Profile Information
                </h2>
                <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 28, paddingBottom: 24, borderBottom: '1px solid #e8e4de' }}>
                  <div style={{ width: 64, height: 64, borderRadius: '50%', background: 'linear-gradient(135deg, #5b52e8, #a78bfa)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22, fontWeight: 700, color: 'white', fontFamily: 'Syne, sans-serif', boxShadow: '0 4px 14px rgba(91,82,232,0.28)', flexShrink: 0 }}>
                    {name ? name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2) : '??'}
                  </div>
                  <div>
                    <p style={{ fontSize: 15, fontWeight: 600, color: '#1c1917', fontFamily: 'DM Sans, sans-serif', margin: '0 0 3px' }}>{name || 'Set your name below'}</p>
                    <p style={{ fontSize: 12, color: '#a8a29e', fontFamily: 'DM Sans, sans-serif', margin: 0 }}>{email}</p>
                  </div>
                </div>
                <div style={{ display: 'grid', gap: 18 }}>
                  <div>
                    <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: '#57534e', marginBottom: 7, fontFamily: 'DM Sans, sans-serif', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Full Name</label>
                    <input className="l-input" value={name} onChange={e => setName(e.target.value)} style={inp} placeholder="Your full name" />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: '#57534e', marginBottom: 7, fontFamily: 'DM Sans, sans-serif', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Email Address</label>
                    <input className="l-input" value={email} disabled style={{ ...inp, opacity: 0.6, cursor: 'not-allowed' }} />
                  </div>
                  <div style={{ paddingTop: 8 }}>
                    <button onClick={save} className={`save-btn ${saved ? 'save-btn-success' : 'save-btn-normal'}`}>
                      {saved ? (<><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5"><path d="M20 6L9 17l-5-5" /></svg> Saved!</>) : 'Save Changes'}
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* ── Billing & Plan ── */}
            {active === 'billing' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>

                {/* Current plan summary */}
                <div className="cbox">
                  <h2 style={{ fontFamily: 'Syne, sans-serif', fontSize: 18, fontWeight: 700, color: '#1c1917', marginBottom: 18 }}>Current Plan</h2>
                  {loadingBilling ? (
                    <div style={{ height: 80, borderRadius: 12, background: 'linear-gradient(90deg,#f0ede8 25%,#e8e4de 50%,#f0ede8 75%)', backgroundSize: '200% 100%', animation: 'shimmer 1.4s infinite' }} />
                  ) : (
                    <div style={{ padding: '18px 20px', background: currentPlan.bg, border: `1px solid ${currentPlan.border}`, borderRadius: 14 }}>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                          <div style={{ width: 44, height: 44, borderRadius: 12, background: plan === 'premium' ? 'linear-gradient(135deg,#d4a017,#f59e0b)' : plan === 'pro' ? 'linear-gradient(135deg,#3b82f6,#6366f1)' : '#e8e4de', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20, boxShadow: `0 2px 8px ${currentPlan.color}44`, flexShrink: 0 }}>{currentPlan.icon}</div>
                          <div>
                            <p style={{ fontSize: 15, fontWeight: 700, color: '#1c1917', fontFamily: 'DM Sans, sans-serif', margin: '0 0 2px' }}>{currentPlan.name} Plan</p>
                            <p style={{ fontSize: 13, color: '#57534e', fontFamily: 'DM Sans, sans-serif', margin: 0 }}>
                              {creditsUsed.toLocaleString()} / {creditsLimit.toLocaleString()} Total AI credits used
                            </p>
                          </div>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          <span style={{ fontSize: 22, fontWeight: 800, color: currentPlan.color, fontFamily: 'Syne, sans-serif' }}>{currentPlan.price}</span>
                          <span style={{ fontSize: 13, color: '#a8a29e', fontFamily: 'DM Sans, sans-serif' }}>{currentPlan.period}</span>
                        </div>
                      </div>
                      {/* Credit bar */}
                      <div style={{ marginTop: 14 }}>
                        <div style={{ height: 6, background: '#dedad3', borderRadius: 99, overflow: 'hidden' }}>
                          <div style={{ height: '100%', width: `${pct}%`, background: barColor, borderRadius: 99, transition: 'width 0.6s ease' }} />
                        </div>
                        <p style={{ fontSize: 11, color: '#a8a29e', fontFamily: 'DM Sans, sans-serif', margin: '6px 0 0', textAlign: 'right' }}>
                          {(creditsLimit - creditsUsed).toLocaleString()} credits remaining
                        </p>
                      </div>
                    </div>
                  )}
                </div>

                {/* Plan comparison */}
                <div className="cbox">
                  <h3 style={{ fontFamily: 'Syne, sans-serif', fontSize: 16, fontWeight: 700, color: '#1c1917', marginBottom: 18 }}>Choose Your Plan</h3>
                  <div className="s-plan-grid">
                    {PLANS.map(p => {
                      const isCurrent = p.id === plan;
                      return (
                        <div
                          key={p.id}
                          className="plan-card"
                          style={{ background: p.bg, border: `1.5px solid ${isCurrent ? p.color : p.border}`, position: 'relative' }}
                        >
                          {p.popular && !isCurrent && (
                            <div style={{ position: 'absolute', top: -11, left: '50%', transform: 'translateX(-50%)', background: '#5b52e8', color: 'white', fontSize: 10, fontWeight: 700, padding: '3px 12px', borderRadius: 99, fontFamily: 'DM Sans, sans-serif', whiteSpace: 'nowrap' }}>
                              MOST POPULAR
                            </div>
                          )}
                          {isCurrent && (
                            <div style={{ position: 'absolute', top: -11, left: '50%', transform: 'translateX(-50%)', background: p.color, color: 'white', fontSize: 10, fontWeight: 700, padding: '3px 12px', borderRadius: 99, fontFamily: 'DM Sans, sans-serif', whiteSpace: 'nowrap' }}>
                              YOUR PLAN
                            </div>
                          )}
                          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
                            <div style={{ width: 36, height: 36, borderRadius: 10, background: p.id === 'premium' ? 'linear-gradient(135deg,#d4a017,#f59e0b)' : p.id === 'pro' ? 'linear-gradient(135deg,#3b82f6,#6366f1)' : '#e8e4de', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 17, flexShrink: 0, boxShadow: p.id !== 'free' ? `0 2px 8px ${p.color}44` : 'none' }}>{p.icon}</div>
                            <div>
                              <p style={{ fontSize: 15, fontWeight: 700, color: '#1c1917', fontFamily: 'Syne, sans-serif', margin: 0 }}>{p.name}</p>
                              <div style={{ display: 'flex', flexDirection: 'column' }}>
                                {p.originalPrice && (
                                  <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                                    <span style={{ fontSize: 12, textDecoration: 'line-through', color: '#a8a29e', fontWeight: 600, fontFamily: 'Syne, sans-serif' }}>
                                      {p.originalPrice}
                                    </span>
                                    <span style={{ fontSize: 8, fontWeight: 700, background: 'rgba(220,38,38,0.1)', color: '#dc2626', padding: '1px 5px', borderRadius: 99, textTransform: 'uppercase', letterSpacing: '0.05em', fontFamily: 'DM Sans, sans-serif' }}>
                                      20 Days Offer
                                    </span>
                                  </div>
                                )}
                                <div style={{ display: 'flex', alignItems: 'baseline', gap: 3 }}>
                                  <span style={{ fontSize: 18, fontWeight: 800, color: p.color, fontFamily: 'Syne, sans-serif' }}>{p.price}</span>
                                  <span style={{ fontSize: 11, color: '#a8a29e', fontFamily: 'DM Sans, sans-serif' }}>{p.period}</span>
                                </div>
                              </div>
                            </div>
                          </div>
                          <ul style={{ listStyle: 'none', padding: 0, margin: '0 0 16px', display: 'flex', flexDirection: 'column', gap: 7 }}>
                            {p.features.map(f => (
                              <li key={f} style={{ display: 'flex', alignItems: 'flex-start', gap: 7 }}>
                                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke={p.color} strokeWidth="3" style={{ marginTop: 2, flexShrink: 0 }}><path d="M20 6L9 17l-5-5" /></svg>
                                <span style={{ fontSize: 12, color: '#374151', fontFamily: 'DM Sans, sans-serif', lineHeight: 1.5 }}>{f}</span>
                              </li>
                            ))}
                          </ul>
                          {isCurrent ? (
                            <div style={{ display: 'block', width: '100%', padding: '11px', borderRadius: 10, textAlign: 'center', background: '#efece7', color: '#a8a29e', fontSize: 13, fontWeight: 600, fontFamily: 'DM Sans, sans-serif', border: '1px solid #dedad3' }}>
                              Current Plan
                            </div>
                          ) : p.id === 'free' ? (
                            <div>
                              <button
                                onClick={cancelSubscription}
                                disabled={cancelling}
                                style={{ display: 'block', width: '100%', padding: '11px', borderRadius: 10, textAlign: 'center', background: '#efece7', color: '#dc2626', fontSize: 13, fontWeight: 600, fontFamily: 'DM Sans, sans-serif', border: '1px solid #fecaca', cursor: cancelling ? 'not-allowed' : 'pointer', opacity: cancelling ? 0.65 : 1 }}
                              >
                                {cancelling ? 'Cancelling…' : 'Cancel Subscription'}
                              </button>
                              {cancelMsg && (
                                <p style={{ fontSize: 11, marginTop: 6, color: cancelMsg.includes('access') ? '#16a34a' : '#dc2626', fontFamily: 'DM Sans, sans-serif', lineHeight: 1.5 }}>
                                  {cancelMsg}
                                </p>
                              )}
                            </div>
                          ) : (
                            <button
                              className="upgrade-cta"
                              style={{ background: p.color, color: 'white', boxShadow: `0 4px 14px ${p.color}44` }}
                              onClick={() => setPaymentModal({
                                plan: p.id as 'pro' | 'premium',
                                planName: p.name,
                                price: parseInt(p.price.replace('₹', '')),
                              })}
                            >
                              {p.cta}
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>
                  <p style={{ fontSize: 12, color: '#a8a29e', fontFamily: 'DM Sans, sans-serif', textAlign: 'center', marginTop: 14 }}>
                    Upgrade anytime • Cancel anytime • Secure payments via Razorpay
                  </p>
                  <div style={{ textAlign: 'center', marginTop: 10 }}>
                    <button
                      onClick={restorePlan}
                      disabled={restoring}
                      style={{ background: 'none', border: 'none', fontSize: 12, color: '#a8a29e', cursor: restoring ? 'not-allowed' : 'pointer', fontFamily: 'DM Sans, sans-serif', textDecoration: 'underline', padding: 0 }}
                    >
                      {restoring ? 'Syncing…' : 'Paid but plan not updated? Click to sync'}
                    </button>
                    {restoreMsg && (
                      <p style={{ fontSize: 12, marginTop: 8, color: restoreMsg.includes('restored') ? '#16a34a' : '#dc2626', fontFamily: 'DM Sans, sans-serif' }}>
                        {restoreMsg}
                      </p>
                    )}
                  </div>
                </div>

                {/* Top-up tokens */}
                {plan !== 'free' && (
                  <div className="cbox">
                    <h3 style={{ fontFamily: 'Syne, sans-serif', fontSize: 16, fontWeight: 700, color: '#1c1917', marginBottom: 6 }}>Need More Credits?</h3>
                    <p style={{ fontSize: 13, color: '#57534e', fontFamily: 'DM Sans, sans-serif', marginBottom: 16 }}>
                      Buy additional AI credits on top of your {currentPlan.name} plan quota.
                    </p>
                    <div className="s-topup-grid">
                      {[
                        { credits: 50,  price: '₹29',  label: '50 Credits' },
                        { credits: 150, price: '₹79',  label: '150 Credits', popular: true },
                        { credits: 500, price: '₹199', label: '500 Credits' },
                      ].map(t => (
                        <div key={t.credits} style={{ padding: '14px 16px', border: `1px solid ${t.popular ? '#5b52e8' : '#dedad3'}`, borderRadius: 12, background: t.popular ? 'rgba(91,82,232,0.04)' : 'white', textAlign: 'center', position: 'relative' }}>
                          {t.popular && <div style={{ position: 'absolute', top: -10, left: '50%', transform: 'translateX(-50%)', background: '#5b52e8', color: 'white', fontSize: 9, fontWeight: 700, padding: '2px 10px', borderRadius: 99, fontFamily: 'DM Sans, sans-serif', whiteSpace: 'nowrap' }}>BEST VALUE</div>}
                          <p style={{ fontSize: 15, fontWeight: 800, color: '#1c1917', fontFamily: 'Syne, sans-serif', margin: '0 0 2px' }}>{t.label}</p>
                          <p style={{ fontSize: 20, fontWeight: 800, color: '#5b52e8', fontFamily: 'Syne, sans-serif', margin: '0 0 10px' }}>{t.price}</p>
                          <button
                            onClick={() => setPaymentModal({
                              plan: 'topup',
                              planName: `${t.credits.toLocaleString()} AI Credits`,
                              price: parseInt(t.price.replace('₹', '')),
                              credits: t.credits,
                            })}
                            style={{ width: '100%', padding: '9px', borderRadius: 9, background: t.popular ? '#5b52e8' : '#efece7', color: t.popular ? 'white' : '#57534e', fontSize: 13, fontWeight: 600, border: `1px solid ${t.popular ? 'transparent' : '#dedad3'}`, cursor: 'pointer', fontFamily: 'DM Sans, sans-serif' }}
                          >
                            Buy Now
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

              </div>
            )}

            {/* ── Notifications ── */}
            {active === 'notifications' && (
              <div className="cbox">
                <h2 style={{ fontFamily: 'Syne, sans-serif', fontSize: 18, fontWeight: 700, color: '#1c1917', marginBottom: 24 }}>Notifications</h2>
                {Array.from({ length: 4 }).map((_, i) => (
                  <div key={i} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '16px 0', borderBottom: i < 3 ? '1px solid #e8e4de' : 'none' }}>
                    <div>
                      <p style={{ fontSize: 14, fontWeight: 500, color: '#1c1917', fontFamily: 'DM Sans, sans-serif', margin: '0 0 3px' }}>Setting option {i + 1}</p>
                      <p style={{ fontSize: 12, color: '#a8a29e', fontFamily: 'DM Sans, sans-serif', margin: 0 }}>Description for this preference</p>
                    </div>
                    <div style={{ width: 44, height: 24, borderRadius: 99, background: i % 2 === 0 ? '#5b52e8' : '#dedad3', position: 'relative', cursor: 'pointer', transition: 'background 0.2s', flexShrink: 0 }}>
                      <div style={{ position: 'absolute', top: 3, left: i % 2 === 0 ? 23 : 3, width: 18, height: 18, borderRadius: '50%', background: 'white', transition: 'left 0.2s', boxShadow: '0 1px 4px rgba(0,0,0,0.15)' }} />
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* ── Security ── */}
            {active === 'security' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                <div className="cbox">
                  <h2 style={{ fontFamily: 'Syne, sans-serif', fontSize: 18, fontWeight: 700, color: '#1c1917', marginBottom: 24 }}>Security</h2>
                  {Array.from({ length: 3 }).map((_, i) => (
                    <div key={i} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '16px 0', borderBottom: i < 2 ? '1px solid #e8e4de' : 'none' }}>
                      <div>
                        <p style={{ fontSize: 14, fontWeight: 500, color: '#1c1917', fontFamily: 'DM Sans, sans-serif', margin: '0 0 3px' }}>Security setting {i + 1}</p>
                        <p style={{ fontSize: 12, color: '#a8a29e', fontFamily: 'DM Sans, sans-serif', margin: 0 }}>Description for this preference</p>
                      </div>
                      <div style={{ width: 44, height: 24, borderRadius: 99, background: i % 2 === 0 ? '#5b52e8' : '#dedad3', position: 'relative', cursor: 'pointer', transition: 'background 0.2s', flexShrink: 0 }}>
                        <div style={{ position: 'absolute', top: 3, left: i % 2 === 0 ? 23 : 3, width: 18, height: 18, borderRadius: '50%', background: 'white', transition: 'left 0.2s', boxShadow: '0 1px 4px rgba(0,0,0,0.15)' }} />
                      </div>
                    </div>
                  ))}
                </div>

                {/* Sign-out card */}
                <div className="cbox" style={{ borderColor: '#fecaca', background: '#fff5f5' }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                      <div style={{ width: 42, height: 42, borderRadius: 12, background: 'rgba(220,38,38,0.10)', border: '1px solid rgba(220,38,38,0.20)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20, flexShrink: 0 }}>🚪</div>
                      <div>
                        <p style={{ fontSize: 15, fontWeight: 700, color: '#1c1917', fontFamily: 'DM Sans, sans-serif', margin: '0 0 3px' }}>Sign Out</p>
                        <p style={{ fontSize: 13, color: '#57534e', fontFamily: 'DM Sans, sans-serif', margin: 0 }}>You will be signed out of your account on this device.</p>
                      </div>
                    </div>
                    <button
                      onClick={handleSignOut}
                      disabled={signingOut}
                      style={{ padding: '10px 22px', borderRadius: 10, background: '#dc2626', color: 'white', fontSize: 14, fontWeight: 600, border: 'none', cursor: signingOut ? 'not-allowed' : 'pointer', fontFamily: 'DM Sans, sans-serif', opacity: signingOut ? 0.7 : 1, flexShrink: 0 }}
                    >
                      {signingOut ? 'Signing out…' : 'Sign Out'}
                    </button>
                  </div>
                </div>
              </div>
            )}

          </div>
        </div>
      </div>

      <style>{`@keyframes shimmer { from{background-position:-200% 0} to{background-position:200% 0} }`}</style>

      {paymentModal && (
        <PaymentModal
          plan={paymentModal.plan}
          planName={paymentModal.planName}
          price={paymentModal.price}
          credits={paymentModal.credits}
          onClose={() => setPaymentModal(null)}
          onSuccess={() => {
            // Called when user clicks 'Open Dashboard' on the success screen
            reloadPlan();
            setPaymentModal(null);
          }}
        />
      )}
    </>
  );
}
