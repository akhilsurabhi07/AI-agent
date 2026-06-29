'use client';
import { useState } from 'react';
import { supabase } from '@/lib/supabase';

// ─────────────────────────────────────────────────────────────────────────────
// Razorpay global types (checkout.js injected via <script>)
// ─────────────────────────────────────────────────────────────────────────────
interface RazorpayOrderResponse {
  razorpay_payment_id: string;
  razorpay_order_id:   string;
  razorpay_signature:  string;
}

interface RazorpaySubscriptionResponse {
  razorpay_payment_id:      string;
  razorpay_subscription_id: string;
  razorpay_signature:       string;
}

interface RazorpayErrorResponse {
  error: {
    code:        string;
    description: string;
    reason:      string;
    metadata:    { payment_id?: string; order_id?: string };
  };
}

declare global {
  interface Window {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    Razorpay: new (options: Record<string, any>) => {
      open(): void;
      on(event: string, cb: (r: RazorpayErrorResponse) => void): void;
    };
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// Helpers
// ─────────────────────────────────────────────────────────────────────────────

function loadRazorpayScript(): Promise<boolean> {
  return new Promise((resolve) => {
    if (typeof window === 'undefined') { resolve(false); return; }
    if (window.Razorpay)               { resolve(true);  return; }
    const s = document.createElement('script');
    s.src     = 'https://checkout.razorpay.com/v1/checkout.js';
    s.onload  = () => resolve(true);
    s.onerror = () => resolve(false);
    document.body.appendChild(s);
  });
}

// ─────────────────────────────────────────────────────────────────────────────
// Component
// ─────────────────────────────────────────────────────────────────────────────

interface Props {
  plan:      'pro' | 'premium' | 'topup';
  planName:  string;
  price:     number;   // INR
  credits?:  number;   // only for topup
  onClose:   () => void;
  onSuccess: () => void;
}

type Step = 'idle' | 'loading' | 'success' | 'failed';

const PAYMENT_METHODS = [
  { label: 'GPay',     image: '/assets/gpay_logo.jpg' },
  { label: 'PhonePe',  image: '/assets/phonepe.png' },
  { label: 'Paytm',    image: '/assets/paytm.svg' },
  { label: 'UPI',      image: '/assets/upi_logo.png' },
  { label: 'Cards',    image: '/assets/card_logo.svg' },
  { label: 'Netbank',  image: '/assets/bank_logo.svg' },
];

export default function PaymentModal({ plan, planName, price, credits, onClose, onSuccess }: Props) {
  const [step,       setStep]       = useState<Step>('idle');
  const [error,      setError]      = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [selectedMethod, setSelectedMethod] = useState<string>('PhonePe');
  const [vpa,            setVpa]            = useState<string>('');

  const isSubscription = plan === 'pro' || plan === 'premium';
  // Premium = Gold UI, Pro = Blue UI
  const isPremium = plan === 'premium';
  const isPro     = plan === 'pro';
  const planColor  = isPremium ? '#d4a017' : isPro ? 'var(--accent-primary)' : 'var(--accent-primary)';
  const planColor2 = isPremium ? '#f59e0b' : isPro ? '#6366f1' : 'var(--accent-muted)';
  const planBg     = isPremium ? 'rgba(212,160,23,0.09)'  : isPro ? 'rgba(59,130,246,0.08)'  : 'rgba(200,169,81,0.08)';
  const planBorder = isPremium ? 'rgba(212,160,23,0.28)'  : isPro ? 'rgba(59,130,246,0.25)'  : 'rgba(200,169,81,0.22)';
  const planIcon   = isPremium ? '👑' : plan === 'topup' ? '✨' : '⚡';
  const planCredits = isPremium ? 500 : isPro ? 100 : credits ?? 0;

  const includesText = plan === 'topup'
    ? `${credits?.toLocaleString()} AI credits added instantly`
    : plan === 'pro' ? '100 AI credits / month · auto-renews' : '500 AI credits / month · auto-renews';

  // ── Main payment handler ────────────────────────────────────────────────────
  const handlePay = async () => {
    setStep('loading');
    setError('');

    let methodPrefill: any = {};
    if (selectedMethod === 'Cards') {
      methodPrefill = { method: 'card' };
    } else if (selectedMethod === 'Netbank') {
      methodPrefill = { method: 'netbanking' };
    } else if (['GPay', 'PhonePe', 'Paytm', 'UPI'].includes(selectedMethod)) {
      methodPrefill = { method: 'upi' };
      if (vpa.trim()) {
        methodPrefill.vpa = vpa.trim();
      }
    }

    try {
      // 1. Authenticate
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        setError('Session expired. Please refresh and sign in again.');
        setStep('failed');
        return;
      }

      // 2. Load Razorpay checkout script
      const loaded = await loadRazorpayScript();
      if (!loaded) {
        setError('Payment gateway failed to load. Check your internet connection and try again.');
        setStep('failed');
        return;
      }

      // 3. Fetch user profile for prefill
      const { data: profile } = await supabase
        .from('profiles')
        .select('name')
        .eq('id', session.user.id)
        .single();

      const authHeader = { Authorization: `Bearer ${session.access_token}` };

      // ── PLAN PAYMENT FLOW (pro / premium) — uses Razorpay Orders ─────────────
      // NOTE: Subscriptions require special Razorpay approval.
      // We use one-time orders for plans too — webhook activates the plan.
      if (isSubscription) {
        const planRes = await fetch('/api/payment/create-subscription', {
          method:  'POST',
          headers: { 'Content-Type': 'application/json', ...authHeader },
          body:    JSON.stringify({ plan }),
        });

        if (!planRes.ok) {
          const body = await planRes.json().catch(() => ({}));
          throw new Error(body.error || 'Could not initiate payment. Please try again.');
        }

        const { orderId, amount: orderAmount, currency, keyId } = await planRes.json();

        const rzp = new window.Razorpay({
          key:         keyId,
          amount:      orderAmount,
          currency,
          order_id:    orderId,
          name:        'ReshireAI',
          description: `${planName} Plan — ₹${price}`,
          prefill: {
            email: session.user.email ?? '',
            name:  profile?.name ?? '',
            ...methodPrefill,
          },
          theme: { color: planColor },
          modal: {
            ondismiss: () => { setStep('idle'); setError(''); },
            confirm_close: true,
            escape: false,
            animation: true,
          },
          handler: async (response: RazorpayOrderResponse) => {
            try {
              const { data: { session: freshSession } } = await supabase.auth.getSession();
              const freshHeader = freshSession
                ? { Authorization: `Bearer ${freshSession.access_token}` }
                : authHeader;

              const verifyRes = await fetch('/api/payment/verify', {
                method:  'POST',
                headers: { 'Content-Type': 'application/json', ...freshHeader },
                body:    JSON.stringify({
                  razorpay_payment_id: response.razorpay_payment_id,
                  razorpay_order_id:   response.razorpay_order_id,
                  razorpay_signature:  response.razorpay_signature,
                  plan,
                  amount: orderAmount,
                }),
              });

              if (!verifyRes.ok) {
                const { error: msg } = await verifyRes.json();
                throw new Error(msg || 'Payment verification failed.');
              }

              const { message } = await verifyRes.json();
              setSuccessMsg(message);
              setStep('success');
            } catch (e: unknown) {
              setError(e instanceof Error ? e.message : 'Verification failed. Contact support.');
              setStep('failed');
            }
          },
        });

        rzp.on('payment.failed', (r: RazorpayErrorResponse) => {
          setError(r.error?.description || 'Payment failed. Please try again.');
          setStep('failed');
        });

        rzp.open();
        return;
      }

      // ── ONE-TIME FLOW (topup) ──────────────────────────────────────────────
      const orderRes = await fetch('/api/payment/create-order', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json', ...authHeader },
        body:    JSON.stringify({ plan, credits }),
      });

      if (!orderRes.ok) {
        const { error: msg } = await orderRes.json();
        throw new Error(msg || 'Could not create payment order.');
      }

      const { orderId, amount, currency, keyId } = await orderRes.json();

      const rzp = new window.Razorpay({
        key:         keyId,
        amount,
        currency,
        name:        'Reshire',
        description: `${credits?.toLocaleString()} AI Credits Top-up`,
        order_id:    orderId,
        prefill: {
          email: session.user.email ?? '',
          name:  profile?.name ?? '',
          ...methodPrefill,
        },
        theme:  { color: planColor },
        modal: {
          ondismiss:     () => { setStep('idle'); setError(''); },
          confirm_close: true,
          escape:        false,
          animation:     true,
        },
        handler: async (response: RazorpayOrderResponse) => {
          try {
            const { data: { session: freshSession } } = await supabase.auth.getSession();
            const freshHeader = freshSession
              ? { Authorization: `Bearer ${freshSession.access_token}` }
              : authHeader;

            const verifyRes = await fetch('/api/payment/verify', {
              method:  'POST',
              headers: { 'Content-Type': 'application/json', ...freshHeader },
              body:    JSON.stringify({
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_order_id:   response.razorpay_order_id,
                razorpay_signature:  response.razorpay_signature,
                plan,
                credits,
                amount,
              }),
            });

            if (!verifyRes.ok) {
              const { error: msg } = await verifyRes.json();
              throw new Error(msg || 'Payment verification failed.');
            }

            const { message } = await verifyRes.json();
            setSuccessMsg(message);
            setStep('success');
          } catch (e: unknown) {
            setError(e instanceof Error ? e.message : 'Verification failed. Contact support.');
            setStep('failed');
          }
        },
      });

      rzp.on('payment.failed', (r: RazorpayErrorResponse) => {
        setError(r.error?.description || 'Payment failed. Please try again.');
        setStep('failed');
      });

      rzp.open();
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Something went wrong. Please try again.');
      setStep('failed');
    }
  };

  const retry = () => { setError(''); setStep('idle'); };

  return (
    <div
      onClick={onClose}
      style={{
        position: 'fixed', inset: 0, zIndex: 2000,
        background: 'rgba(0,0,0,0.60)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        padding: 20, backdropFilter: 'blur(6px)',
        animation: 'pmFadeIn 0.22s ease',
      }}
    >
      <style>{`
        @keyframes pmFadeIn   { from{opacity:0;transform:scale(0.96)} to{opacity:1;transform:scale(1)} }
        @keyframes spin       { to{transform:rotate(360deg)} }
        @keyframes goldShimmer{ 0%{background-position:0% 50%} 50%{background-position:100% 50%} 100%{background-position:0% 50%} }
        @keyframes blueGlow   { 0%,100%{box-shadow:0 0 20px rgba(59,130,246,0.4),0 0 40px rgba(99,102,241,0.2)} 50%{box-shadow:0 0 40px rgba(59,130,246,0.7),0 0 80px rgba(99,102,241,0.4)} }
        @keyframes goldGlow   { 0%,100%{box-shadow:0 0 20px rgba(212,160,23,0.5),0 0 40px rgba(245,158,11,0.3)} 50%{box-shadow:0 0 50px rgba(212,160,23,0.8),0 0 90px rgba(245,158,11,0.5)} }
        @keyframes popIn      { 0%{transform:scale(0) rotate(-10deg)} 60%{transform:scale(1.15) rotate(4deg)} 100%{transform:scale(1) rotate(0deg)} }
        @keyframes floatUp    { 0%{transform:translateY(0) scale(1);opacity:1} 100%{transform:translateY(-80px) scale(0.4);opacity:0} }
        @keyframes pulse      { 0%,100%{transform:scale(1)} 50%{transform:scale(1.05)} }
        @keyframes starSpin   { 0%{transform:rotate(0deg)} 100%{transform:rotate(360deg)} }
        .pm-pay-btn {
          width:100%; padding:16px; border-radius:14px; font-size:16px; font-weight:700;
          border:none; cursor:pointer; font-family:'DM Sans',sans-serif;
          display:flex; align-items:center; justify-content:center; gap:10px;
          transition:all 0.2s;
        }
        .pm-pay-btn:hover:not(:disabled) { transform:translateY(-2px); filter:brightness(1.06); }
        .pm-pay-btn:disabled { opacity:0.65; cursor:not-allowed; }
        .pm-method { display:flex; flex-direction:column; align-items:center; justify-content:center; gap:6px;
          padding:10px 4px; border-radius:12px; background:var(--card); border:1px solid var(--border-subtle); height:62px; min-width:0; }
        .pm-grid { display: grid; grid-template-columns: repeat(6, 1fr); gap: 8px; margin-bottom: 22px; }
        @media (max-width: 480px) {
          .pm-grid { grid-template-columns: repeat(3, 1fr); gap: 6px; }
        }
        .pm-particle { position:absolute; border-radius:50%; pointer-events:none; animation:floatUp 1.4s ease-out forwards; }
      `}</style>

      <div
        onClick={e => e.stopPropagation()}
        style={{
          background: "var(--card)", borderRadius: 24, width: '100%', maxWidth: 480,
          boxShadow: '0 32px 80px rgba(0,0,0,0.26)', overflow: 'hidden',
        }}
      >

        {/* ── Header ── */}
        <div style={{ padding: '24px 28px 0', display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 16 }}>
          <div>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 7, padding: '4px 12px', borderRadius: 99, background: planBg, border: `1px solid ${planBorder}`, marginBottom: 10 }}>
              <span style={{ fontSize: 12, fontWeight: 700, color: planColor, fontFamily: 'DM Sans,sans-serif' }}>
                {planIcon} {planName}{plan !== 'topup' ? ' Plan' : ''}
              </span>
            </div>
            <h2 style={{ fontFamily: 'Syne,sans-serif', fontSize: 22, fontWeight: 800, color: 'var(--text-primary)', margin: 0, letterSpacing: '-0.02em' }}>
              Complete Payment
            </h2>
            <p style={{ fontSize: 13, color: 'var(--text-secondary)', fontFamily: 'DM Sans,sans-serif', marginTop: 5, marginBottom: 0 }}>
              Secured by Razorpay{isSubscription ? ' · Auto-renews monthly' : ' · One-time payment'}
            </p>
          </div>
          <button
            onClick={onClose}
            style={{ width: 34, height: 34, borderRadius: 10, background: 'var(--bg)', border: 'none', cursor: 'pointer', fontSize: 16, color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}
          >✕</button>
        </div>

        {/* ── Amount pill ── */}
        <div style={{ margin: '18px 28px 0', padding: '16px 20px', background: planBg, border: `1px solid ${planBorder}`, borderRadius: 16, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div>
            <p style={{ fontSize: 11, fontWeight: 700, color: planColor, fontFamily: 'DM Sans,sans-serif', textTransform: 'uppercase', letterSpacing: '0.08em', margin: '0 0 3px' }}>Amount</p>
            <p style={{ fontSize: 30, fontWeight: 800, color: 'var(--text-primary)', fontFamily: 'Syne,sans-serif', margin: 0, lineHeight: 1 }}>
              ₹{price}
              {isSubscription && (
                <span style={{ fontSize: 13, fontWeight: 400, color: 'var(--text-muted)', marginLeft: 5, fontFamily: 'DM Sans,sans-serif' }}>/month</span>
              )}
            </p>
          </div>
          <div style={{ textAlign: 'right' }}>
            <p style={{ fontSize: 11, color: 'var(--text-muted)', fontFamily: 'DM Sans,sans-serif', margin: '0 0 3px' }}>Includes</p>
            <p style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-primary)', fontFamily: 'DM Sans,sans-serif', margin: 0 }}>{includesText}</p>
          </div>
        </div>

        {/* ── Body ── */}
        <div style={{ padding: '24px 28px 28px' }}>

          {/* ── idle ── */}
          {step === 'idle' && (
            <>
              {isSubscription && (
                <div style={{ background: '#f0fdf4', border: '1px solid #86efac', borderRadius: 12, padding: '10px 14px', marginBottom: 18, fontFamily: 'DM Sans,sans-serif' }}>
                  <p style={{ fontSize: 12, color: '#166534', margin: 0, lineHeight: 1.6 }}>
                    🔄 <b>Auto-renewal:</b> ₹{price} charged every month automatically. Cancel anytime from Settings.
                  </p>
                </div>
              )}

              <p style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em', fontFamily: 'DM Sans,sans-serif', margin: '0 0 12px' }}>
                Pay with
              </p>
              <div className="pm-grid">
                {PAYMENT_METHODS.map(m => {
                  const isSelected = selectedMethod === m.label;
                  return (
                    <div
                      key={m.label}
                      className="pm-method"
                      onClick={() => { setSelectedMethod(m.label); if (m.label === 'Cards' || m.label === 'Netbank') setVpa(''); }}
                      style={{
                        cursor: 'pointer',
                        border: isSelected ? `2px solid ${planColor}` : '1px solid var(--border-subtle)',
                        background: isSelected ? 'rgba(200,169,81,0.04)' : 'var(--card)',
                        transform: isSelected ? 'scale(1.02)' : 'none',
                        transition: 'all 0.15s ease',
                      }}
                    >
                      {m.image && (
                        <div style={{ width: 24, height: 24, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src={m.image} alt={m.label} style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain', borderRadius: m.label === 'GPay' ? '50%' : '4px' }} />
                        </div>
                      )}
                      <span style={{ fontSize: 9, fontWeight: 600, color: 'var(--text-secondary)', fontFamily: 'DM Sans,sans-serif', whiteSpace: 'nowrap' }}>{m.label}</span>
                    </div>
                  );
                })}
              </div>

              {['GPay', 'PhonePe', 'Paytm', 'UPI'].includes(selectedMethod) && (
                <div style={{ marginTop: 12, marginBottom: 16 }}>
                  <label style={{ fontSize: 10, fontWeight: 700, color: 'var(--text-secondary)', display: 'block', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.05em', fontFamily: 'DM Sans, sans-serif' }}>
                    {selectedMethod === 'UPI' ? 'Enter UPI ID (Required)' : `Enter ${selectedMethod} UPI ID (Optional)`}
                  </label>
                  <input
                    type="text"
                    placeholder={
                      selectedMethod === 'PhonePe' ? 'mobile@ybl' :
                      selectedMethod === 'GPay' ? 'mobile@okaxis' :
                      selectedMethod === 'Paytm' ? 'mobile@paytm' : 'username@upi'
                    }
                    value={vpa}
                    onChange={(e) => setVpa(e.target.value)}
                    style={{
                      width: '100%',
                      padding: '12px 14px',
                      borderRadius: 10,
                      border: '1px solid var(--border-subtle)',
                      background: 'var(--card)',
                      color: 'var(--text-primary)',
                      fontSize: 13,
                      outline: 'none',
                      fontFamily: 'DM Sans, sans-serif',
                      transition: 'border-color 0.15s',
                    }}
                  />
                  {selectedMethod !== 'UPI' && (
                    <p style={{ fontSize: 10, color: 'var(--text-muted)', margin: '4px 0 0', fontFamily: 'DM Sans, sans-serif' }}>
                      💡 Leave blank to launch the {selectedMethod} app directly.
                    </p>
                  )}
                </div>
              )}

              <button
                className="pm-pay-btn"
                onClick={handlePay}
                disabled={selectedMethod === 'UPI' && !vpa.trim()}
                style={{
                  background: (selectedMethod === 'UPI' && !vpa.trim()) ? 'var(--border)' : planColor,
                  color: (selectedMethod === 'UPI' && !vpa.trim()) ? 'var(--text-muted)' : 'var(--text-primary)',
                  boxShadow: (selectedMethod === 'UPI' && !vpa.trim()) ? 'none' : `0 6px 20px ${planColor}44`,
                  cursor: (selectedMethod === 'UPI' && !vpa.trim()) ? 'not-allowed' : 'pointer',
                }}
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--text-primary)" strokeWidth="2.5"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
                Pay ₹{price}{isSubscription ? '/month' : ''} with Razorpay
              </button>

              <p style={{ fontSize: 11, color: 'var(--text-muted)', fontFamily: 'DM Sans,sans-serif', textAlign: 'center', marginTop: 14, lineHeight: 1.7 }}>
                🔒 256-bit SSL · PCI DSS compliant · No card data stored on our servers
              </p>
            </>
          )}

          {/* ── loading ── */}
          {step === 'loading' && (
            <div style={{ textAlign: 'center', padding: '28px 0' }}>
              <div style={{ width: 52, height: 52, border: `3px solid rgba(200,169,81,0.18)`, borderTopColor: planColor, borderRadius: '50%', animation: 'spin 0.75s linear infinite', margin: '0 auto 18px' }} />
              <p style={{ fontSize: 15, fontWeight: 700, color: 'var(--text-primary)', fontFamily: 'DM Sans,sans-serif', margin: '0 0 6px' }}>Opening Razorpay Checkout…</p>
              <p style={{ fontSize: 12, color: 'var(--text-muted)', fontFamily: 'DM Sans,sans-serif', margin: '0 0 12px' }}>A secure payment popup will appear shortly</p>
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '6px 14px', borderRadius: 99, background: '#f0fdf4', border: '1px solid #86efac' }}>
                <span style={{ fontSize: 10 }}>🔒</span>
                <span style={{ fontSize: 11, fontWeight: 600, color: '#166534', fontFamily: 'DM Sans,sans-serif' }}>256-bit SSL · Powered by Razorpay</span>
              </div>
            </div>
          )}

          {/* ── success ── */}
          {step === 'success' && (
            <div style={{ textAlign: 'center', padding: '8px 0 8px', position: 'relative', overflow: 'hidden' }}>
              {/* Floating particles */}
              {isPremium && [
                { left: '10%', delay: '0s', color: '#f59e0b', size: 8 },
                { left: '25%', delay: '0.2s', color: '#d4a017', size: 6 },
                { left: '50%', delay: '0.1s', color: '#fbbf24', size: 10 },
                { left: '70%', delay: '0.3s', color: '#f59e0b', size: 7 },
                { left: '85%', delay: '0.15s', color: '#d97706', size: 9 },
              ].map((p, i) => (
                <div key={i} className="pm-particle" style={{ left: p.left, bottom: 20, width: p.size, height: p.size, background: p.color, animationDelay: p.delay }} />
              ))}
              {isPro && [
                { left: '15%', delay: '0s', color: 'var(--accent-primary)', size: 8 },
                { left: '30%', delay: '0.25s', color: '#6366f1', size: 6 },
                { left: '55%', delay: '0.1s', color: 'var(--accent-muted)', size: 10 },
                { left: '75%', delay: '0.35s', color: 'var(--accent-primary)', size: 7 },
                { left: '90%', delay: '0.2s', color: 'var(--accent-primary)', size: 9 },
              ].map((p, i) => (
                <div key={i} className="pm-particle" style={{ left: p.left, bottom: 20, width: p.size, height: p.size, background: p.color, animationDelay: p.delay }} />
              ))}

              {/* Animated icon */}
              <div style={{
                width: 90, height: 90, borderRadius: 26, margin: '0 auto 20px',
                display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 40,
                animation: `popIn 0.5s cubic-bezier(0.34,1.56,0.64,1) both, ${isPremium ? 'goldGlow' : isPro ? 'blueGlow' : 'none'} 2s ease-in-out infinite`,
                background: isPremium
                  ? 'linear-gradient(135deg, #f59e0b, #d4a017, #fbbf24, #d97706)'
                  : isPro
                  ? 'linear-gradient(135deg, var(--accent-primary), #6366f1, var(--accent-muted), var(--accent-primary))'
                  : 'rgba(22,163,74,0.10)',
                backgroundSize: isPremium || isPro ? '300% 300%' : undefined,
                animationName: isPremium ? 'popIn, goldGlow, goldShimmer' : isPro ? 'popIn, blueGlow, goldShimmer' : 'popIn',
                animationDuration: isPremium || isPro ? '0.5s, 2s, 3s' : '0.5s',
                animationTimingFunction: isPremium || isPro ? 'cubic-bezier(0.34,1.56,0.64,1), ease-in-out, linear' : 'cubic-bezier(0.34,1.56,0.64,1)',
                animationIterationCount: isPremium || isPro ? '1, infinite, infinite' : '1',
                border: isPremium ? '2px solid rgba(245,158,11,0.5)' : isPro ? '2px solid rgba(99,102,241,0.5)' : '1px solid rgba(22,163,74,0.25)',
              }}>
                {isPremium ? '👑' : isPro ? '⚡' : '✅'}
              </div>

              <h3 style={{
                fontFamily: 'Syne,sans-serif', fontSize: 22, fontWeight: 800, margin: '0 0 6px',
                background: isPremium
                  ? 'linear-gradient(90deg, #d97706, #f59e0b, #d4a017)'
                  : isPro
                  ? 'linear-gradient(90deg, var(--accent-primary), #6366f1)'
                  : 'var(--text-primary)',
                WebkitBackgroundClip: isPremium || isPro ? 'text' : undefined,
                WebkitTextFillColor: isPremium || isPro ? 'transparent' : undefined,
                backgroundClip: isPremium || isPro ? 'text' : undefined,
              }}>
                {isPremium ? '🎉 Gold Plan Activated!' : isPro ? '🎉 Pro Plan Activated!' : 'Payment Successful!'}
              </h3>

              {/* Plan badge */}
              <div style={{
                display: 'inline-flex', alignItems: 'center', gap: 6,
                padding: '5px 16px', borderRadius: 99, margin: '0 0 12px',
                background: isPremium ? 'linear-gradient(90deg,rgba(217,119,6,0.1),#fde68a)' : isPro ? 'linear-gradient(90deg,rgba(200,169,81,0.1),#e0e7ff)' : 'rgba(200,169,81,0.1)',
                border: `1px solid ${isPremium ? '#f59e0b' : isPro ? '#6366f1' : 'var(--accent-primary)'}`,
                animation: 'pulse 2s ease-in-out infinite',
              }}>
                <span style={{ fontSize: 12, fontWeight: 800, color: isPremium ? '#92400e' : isPro ? 'var(--accent-secondary)' : 'var(--accent-primary)', fontFamily: 'DM Sans,sans-serif' }}>
                  {isPremium ? '✦ 500 AI Credits / month' : isPro ? '✦ 100 AI Credits / month' : `✦ ${credits?.toLocaleString()} AI Credits`}
                </span>
              </div>

              <p style={{ fontSize: 13, color: 'var(--text-secondary)', fontFamily: 'DM Sans,sans-serif', lineHeight: 1.7, margin: '0 0 20px', padding: '0 8px' }}>
                {successMsg}
              </p>

              <button
                onClick={() => { onSuccess(); onClose(); }}
                style={{
                  width: '100%', padding: '15px', borderRadius: 14,
                  background: isPremium
                    ? 'linear-gradient(90deg, #d97706, #f59e0b, #d4a017)'
                    : isPro
                    ? 'linear-gradient(90deg, var(--accent-primary), #6366f1)'
                    : '#16a34a',
                  color: 'var(--text-primary)', fontSize: 15, fontWeight: 700,
                  border: 'none', cursor: 'pointer',
                  fontFamily: 'DM Sans,sans-serif',
                  boxShadow: isPremium ? '0 6px 24px rgba(212,160,23,0.45)' : isPro ? '0 6px 24px rgba(59,130,246,0.40)' : '0 4px 16px rgba(22,163,74,0.30)',
                  transition: 'all 0.2s',
                }}
              >
                {isPremium ? '✦ Open Dashboard →' : isPro ? '⚡ Open Dashboard →' : 'Go to Dashboard →'}
              </button>
            </div>
          )}

          {/* ── failed ── */}
          {step === 'failed' && (
            <div style={{ textAlign: 'center', padding: '16px 0 8px' }}>
              <div style={{ width: 72, height: 72, borderRadius: 22, background: 'rgba(220,38,38,0.08)', border: '1px solid rgba(220,38,38,0.20)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 34, margin: '0 auto 18px' }}>
                ❌
              </div>
              <h3 style={{ fontFamily: 'Syne,sans-serif', fontSize: 20, fontWeight: 800, color: 'var(--text-primary)', margin: '0 0 10px' }}>
                Payment Failed
              </h3>
              {error && (
                <p style={{ fontSize: 13, color: '#dc2626', fontFamily: 'DM Sans,sans-serif', lineHeight: 1.6, margin: '0 0 20px', padding: '10px 14px', background: 'rgba(220,38,38,0.06)', borderRadius: 10, border: '1px solid rgba(220,38,38,0.18)' }}>
                  {error}
                </p>
              )}
              <div style={{ display: 'flex', gap: 10 }}>
                <button
                  onClick={retry}
                  style={{ flex: 1, padding: '13px', borderRadius: 12, background: planColor, color: 'var(--text-primary)', fontSize: 14, fontWeight: 700, border: 'none', cursor: 'pointer', fontFamily: 'DM Sans,sans-serif', boxShadow: `0 4px 14px ${planColor}40`, transition: 'all 0.2s' }}
                >
                  Try Again
                </button>
                <button
                  onClick={onClose}
                  style={{ flex: 1, padding: '13px', borderRadius: 12, background: 'var(--bg)', color: 'var(--text-secondary)', fontSize: 14, fontWeight: 600, border: '1px solid var(--border)', cursor: 'pointer', fontFamily: 'DM Sans,sans-serif' }}
                >
                  Cancel
                </button>
              </div>
              <p style={{ fontSize: 11, color: 'var(--text-muted)', fontFamily: 'DM Sans,sans-serif', marginTop: 14 }}>
                Need help? Contact <a href="mailto:admin@reshire.in" style={{ color: 'var(--accent-primary)', textDecoration: 'none', fontWeight: 600 }}>admin@reshire.in</a>
              </p>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}

