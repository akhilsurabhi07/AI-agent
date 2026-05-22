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
  { label: 'GPay',     emoji: '🟢' },
  { label: 'PhonePe',  emoji: '💜' },
  { label: 'Paytm',    emoji: '💙' },
  { label: 'UPI',      emoji: '🏦' },
  { label: 'Cards',    emoji: '💳' },
  { label: 'Netbank',  emoji: '🏛️' },
];

export default function PaymentModal({ plan, planName, price, credits, onClose, onSuccess }: Props) {
  const [step,       setStep]       = useState<Step>('idle');
  const [error,      setError]      = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const isSubscription = plan === 'pro' || plan === 'premium';
  const planColor = plan === 'premium' ? '#d97706' : '#5b52e8';
  const planBg    = plan === 'premium' ? 'rgba(217,119,6,0.08)'  : 'rgba(91,82,232,0.08)';
  const planBorder= plan === 'premium' ? 'rgba(217,119,6,0.22)'  : 'rgba(91,82,232,0.22)';
  const planIcon  = plan === 'premium' ? '👑' : plan === 'topup' ? '✨' : '⚡';

  const includesText = plan === 'topup'
    ? `${credits} AI credits added instantly`
    : plan === 'pro' ? '100 AI credits / month · auto-renews' : '500 AI credits / month · auto-renews';

  // ── Main payment handler ────────────────────────────────────────────────────
  const handlePay = async () => {
    setStep('loading');
    setError('');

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

      // ── SUBSCRIPTION FLOW (pro / premium) ──────────────────────────────────
      if (isSubscription) {
        const subRes = await fetch('/api/payment/create-subscription', {
          method:  'POST',
          headers: { 'Content-Type': 'application/json', ...authHeader },
          body:    JSON.stringify({ plan }),
        });

        if (!subRes.ok) {
          const { error: msg } = await subRes.json();
          throw new Error(msg || 'Could not create subscription.');
        }

        const { subscriptionId, keyId } = await subRes.json();

        const rzp = new window.Razorpay({
          key:             keyId,
          subscription_id: subscriptionId,
          name:            'ResumeAI',
          description:     `${planName} Plan — ₹${price}/month, auto-renews`,
          prefill: {
            email: session.user.email ?? '',
            name:  profile?.name ?? '',
          },
          theme:  { color: planColor },
          modal: {
            ondismiss:     () => setStep('idle'),
            confirm_close: true,
            escape:        false,
          },
          handler: async (response: RazorpaySubscriptionResponse) => {
            try {
              // Re-fetch session — the original token may have expired while
              // the user was going through the Razorpay payment UI.
              const { data: { session: freshSession } } = await supabase.auth.getSession();
              const freshHeader = freshSession
                ? { Authorization: `Bearer ${freshSession.access_token}` }
                : authHeader;

              const verifyRes = await fetch('/api/payment/verify-subscription', {
                method:  'POST',
                headers: { 'Content-Type': 'application/json', ...freshHeader },
                body:    JSON.stringify({
                  razorpay_payment_id:      response.razorpay_payment_id,
                  razorpay_subscription_id: response.razorpay_subscription_id,
                  razorpay_signature:       response.razorpay_signature,
                  plan,
                }),
              });

              if (!verifyRes.ok) {
                const { error: msg } = await verifyRes.json();
                throw new Error(msg || 'Subscription verification failed.');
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
        name:        'ResumeAI',
        description: `${credits} AI Credits Top-up`,
        order_id:    orderId,
        prefill: {
          email: session.user.email ?? '',
          name:  profile?.name ?? '',
        },
        theme:  { color: planColor },
        modal: {
          ondismiss:     () => setStep('idle'),
          confirm_close: true,
          escape:        false,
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
        @keyframes pmFadeIn { from{opacity:0;transform:scale(0.96)} to{opacity:1;transform:scale(1)} }
        @keyframes spin      { to{transform:rotate(360deg)} }
        .pm-pay-btn {
          width:100%; padding:16px; border-radius:14px; font-size:16px; font-weight:700;
          border:none; cursor:pointer; font-family:'DM Sans',sans-serif;
          display:flex; align-items:center; justify-content:center; gap:10px;
          transition:all 0.2s;
        }
        .pm-pay-btn:hover:not(:disabled) { transform:translateY(-2px); filter:brightness(1.06); }
        .pm-pay-btn:disabled { opacity:0.65; cursor:not-allowed; }
        .pm-method { display:flex; flex-direction:column; align-items:center; gap:5px;
          padding:10px 12px; border-radius:12px; background:#faf7f4; border:1px solid #e0dbd3; }
      `}</style>

      <div
        onClick={e => e.stopPropagation()}
        style={{
          background: 'white', borderRadius: 24, width: '100%', maxWidth: 480,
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
            <h2 style={{ fontFamily: 'Syne,sans-serif', fontSize: 22, fontWeight: 800, color: '#1c1917', margin: 0, letterSpacing: '-0.02em' }}>
              Complete Payment
            </h2>
            <p style={{ fontSize: 13, color: '#57534e', fontFamily: 'DM Sans,sans-serif', marginTop: 5, marginBottom: 0 }}>
              Secured by Razorpay{isSubscription ? ' · Auto-renews monthly' : ' · One-time payment'}
            </p>
          </div>
          <button
            onClick={onClose}
            style={{ width: 34, height: 34, borderRadius: 10, background: '#efece7', border: 'none', cursor: 'pointer', fontSize: 16, color: '#57534e', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}
          >✕</button>
        </div>

        {/* ── Amount pill ── */}
        <div style={{ margin: '18px 28px 0', padding: '16px 20px', background: planBg, border: `1px solid ${planBorder}`, borderRadius: 16, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div>
            <p style={{ fontSize: 11, fontWeight: 700, color: planColor, fontFamily: 'DM Sans,sans-serif', textTransform: 'uppercase', letterSpacing: '0.08em', margin: '0 0 3px' }}>Amount</p>
            <p style={{ fontSize: 30, fontWeight: 800, color: '#1c1917', fontFamily: 'Syne,sans-serif', margin: 0, lineHeight: 1 }}>
              ₹{price}
              {isSubscription && (
                <span style={{ fontSize: 13, fontWeight: 400, color: '#a8a29e', marginLeft: 5, fontFamily: 'DM Sans,sans-serif' }}>/month</span>
              )}
            </p>
          </div>
          <div style={{ textAlign: 'right' }}>
            <p style={{ fontSize: 11, color: '#a8a29e', fontFamily: 'DM Sans,sans-serif', margin: '0 0 3px' }}>Includes</p>
            <p style={{ fontSize: 12, fontWeight: 600, color: '#374151', fontFamily: 'DM Sans,sans-serif', margin: 0 }}>{includesText}</p>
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

              <p style={{ fontSize: 11, fontWeight: 700, color: '#a8a29e', textTransform: 'uppercase', letterSpacing: '0.08em', fontFamily: 'DM Sans,sans-serif', margin: '0 0 12px' }}>
                Pay with
              </p>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: 8, marginBottom: 22 }}>
                {PAYMENT_METHODS.map(m => (
                  <div key={m.label} className="pm-method">
                    <span style={{ fontSize: 20 }}>{m.emoji}</span>
                    <span style={{ fontSize: 9, fontWeight: 600, color: '#57534e', fontFamily: 'DM Sans,sans-serif' }}>{m.label}</span>
                  </div>
                ))}
              </div>

              <button
                className="pm-pay-btn"
                onClick={handlePay}
                style={{ background: planColor, color: 'white', boxShadow: `0 6px 20px ${planColor}44` }}
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
                Pay ₹{price}{isSubscription ? '/month' : ''} with Razorpay
              </button>

              <p style={{ fontSize: 11, color: '#a8a29e', fontFamily: 'DM Sans,sans-serif', textAlign: 'center', marginTop: 14, lineHeight: 1.7 }}>
                🔒 256-bit SSL · PCI DSS compliant · No card data stored on our servers
              </p>
            </>
          )}

          {/* ── loading ── */}
          {step === 'loading' && (
            <div style={{ textAlign: 'center', padding: '32px 0' }}>
              <div style={{ width: 48, height: 48, border: `3px solid rgba(91,82,232,0.18)`, borderTopColor: planColor, borderRadius: '50%', animation: 'spin 0.75s linear infinite', margin: '0 auto 18px' }} />
              <p style={{ fontSize: 15, fontWeight: 600, color: '#1c1917', fontFamily: 'DM Sans,sans-serif', margin: '0 0 5px' }}>Opening Razorpay…</p>
              <p style={{ fontSize: 13, color: '#a8a29e', fontFamily: 'DM Sans,sans-serif', margin: 0 }}>Please do not refresh the page</p>
            </div>
          )}

          {/* ── success ── */}
          {step === 'success' && (
            <div style={{ textAlign: 'center', padding: '16px 0 8px' }}>
              <div style={{ width: 72, height: 72, borderRadius: 22, background: 'rgba(22,163,74,0.10)', border: '1px solid rgba(22,163,74,0.25)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 34, margin: '0 auto 18px' }}>
                ✅
              </div>
              <h3 style={{ fontFamily: 'Syne,sans-serif', fontSize: 20, fontWeight: 800, color: '#1c1917', margin: '0 0 10px' }}>
                Payment Successful!
              </h3>
              <p style={{ fontSize: 14, color: '#57534e', fontFamily: 'DM Sans,sans-serif', lineHeight: 1.7, margin: '0 0 24px' }}>
                {successMsg}
              </p>
              <button
                onClick={() => { onSuccess(); onClose(); }}
                style={{ width: '100%', padding: '14px', borderRadius: 13, background: '#16a34a', color: 'white', fontSize: 15, fontWeight: 700, border: 'none', cursor: 'pointer', fontFamily: 'DM Sans,sans-serif', boxShadow: '0 4px 16px rgba(22,163,74,0.30)', transition: 'all 0.2s' }}
              >
                Go to Dashboard →
              </button>
            </div>
          )}

          {/* ── failed ── */}
          {step === 'failed' && (
            <div style={{ textAlign: 'center', padding: '16px 0 8px' }}>
              <div style={{ width: 72, height: 72, borderRadius: 22, background: 'rgba(220,38,38,0.08)', border: '1px solid rgba(220,38,38,0.20)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 34, margin: '0 auto 18px' }}>
                ❌
              </div>
              <h3 style={{ fontFamily: 'Syne,sans-serif', fontSize: 20, fontWeight: 800, color: '#1c1917', margin: '0 0 10px' }}>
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
                  style={{ flex: 1, padding: '13px', borderRadius: 12, background: planColor, color: 'white', fontSize: 14, fontWeight: 700, border: 'none', cursor: 'pointer', fontFamily: 'DM Sans,sans-serif', boxShadow: `0 4px 14px ${planColor}40`, transition: 'all 0.2s' }}
                >
                  Try Again
                </button>
                <button
                  onClick={onClose}
                  style={{ flex: 1, padding: '13px', borderRadius: 12, background: '#efece7', color: '#57534e', fontSize: 14, fontWeight: 600, border: '1px solid #dedad3', cursor: 'pointer', fontFamily: 'DM Sans,sans-serif' }}
                >
                  Cancel
                </button>
              </div>
              <p style={{ fontSize: 11, color: '#a8a29e', fontFamily: 'DM Sans,sans-serif', marginTop: 14 }}>
                Need help? Contact <a href="mailto:harshavarun872@gmail.com" style={{ color: '#5b52e8', textDecoration: 'none', fontWeight: 600 }}>harshavarun872@gmail.com</a>
              </p>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}
