'use client';
import { useState, useEffect } from 'react';
import {
  X, CreditCard, Lock, CheckCircle2, AlertCircle, Zap, Crown,
  ChevronRight, ArrowLeft, Shield, Sparkles,
} from 'lucide-react';
import { pricingPlans } from '@/lib/data';
import { PricingPlan } from '@/types';

interface PaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultPlan?: string; // plan id
}

type Step = 'select' | 'checkout' | 'processing' | 'success' | 'error';

function formatCardNumber(value: string) {
  return value.replace(/\D/g, '').slice(0, 16).replace(/(.{4})/g, '$1 ').trim();
}
function formatExpiry(value: string) {
  const digits = value.replace(/\D/g, '').slice(0, 4);
  if (digits.length >= 3) return `${digits.slice(0, 2)}/${digits.slice(2)}`;
  return digits;
}

export default function PaymentModal({ isOpen, onClose, defaultPlan }: PaymentModalProps) {
  const paidPlans = pricingPlans.filter(p => p.price > 0);
  const [step, setStep] = useState<Step>('select');
  const [selectedPlan, setSelectedPlan] = useState<PricingPlan>(
    paidPlans.find(p => p.id === defaultPlan) || paidPlans[0]
  );
  const [billing, setBilling] = useState<'monthly' | 'annual'>('monthly');

  // Card fields
  const [cardName, setCardName] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvv, setCvv] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [cardType, setCardType] = useState('');

  // Reset on open
  useEffect(() => {
    if (isOpen) {
      setStep('select');
      setCardName(''); setCardNumber(''); setExpiry(''); setCvv('');
      setErrors({});
      if (defaultPlan) {
        const plan = paidPlans.find(p => p.id === defaultPlan);
        if (plan) setSelectedPlan(plan);
      }
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, defaultPlan]);

  // Detect card type
  useEffect(() => {
    const raw = cardNumber.replace(/\s/g, '');
    if (raw.startsWith('4')) setCardType('visa');
    else if (/^5[1-5]/.test(raw)) setCardType('mastercard');
    else if (/^3[47]/.test(raw)) setCardType('amex');
    else setCardType('');
  }, [cardNumber]);

  if (!isOpen) return null;

  const effectivePrice = billing === 'annual'
    ? Math.round(selectedPlan.price * 12 * 0.8)
    : selectedPlan.price;

  const validate = () => {
    const errs: Record<string, string> = {};
    if (!cardName.trim()) errs.cardName = 'Name on card is required';
    const rawCard = cardNumber.replace(/\s/g, '');
    if (rawCard.length < 16) errs.cardNumber = 'Enter a valid 16-digit card number';
    if (expiry.length < 5) errs.expiry = 'Enter a valid expiry date';
    else {
      const [mm, yy] = expiry.split('/');
      const now = new Date();
      const expDate = new Date(2000 + parseInt(yy), parseInt(mm) - 1);
      if (expDate < now) errs.expiry = 'Card has expired';
    }
    if (cvv.length < 3) errs.cvv = 'Enter a valid CVV';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handlePay = () => {
    if (!validate()) return;
    setStep('processing');
    // Simulate payment gateway call
    setTimeout(() => {
      // 90% success rate in demo
      const success = Math.random() > 0.1;
      setStep(success ? 'success' : 'error');
    }, 2800);
  };

  const handleClose = () => {
    setStep('select');
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(8px)' }}
      onClick={(e) => { if (e.target === e.currentTarget) handleClose(); }}
    >
      <div
        className="relative w-full max-w-lg rounded-3xl overflow-hidden shadow-2xl"
        style={{ background: 'var(--card)', border: '1px solid var(--border)', maxHeight: '90vh', overflowY: 'auto' }}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b" style={{ borderColor: 'var(--border)' }}>
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: 'linear-gradient(135deg, var(--accent), #a78bfa)' }}>
              <Zap size={15} fill="white" stroke="none" />
            </div>
            <span className="font-display font-700 text-base" style={{ color: 'var(--text)' }}>
              Resume<span style={{ color: 'var(--accent-bright)' }}>AI</span>
            </span>
          </div>
          <button onClick={handleClose} className="w-8 h-8 flex items-center justify-center rounded-full transition-colors hover:opacity-70" style={{ background: 'var(--bg-muted)', color: 'var(--text-muted)' }}>
            <X size={15} />
          </button>
        </div>

        {/* ── Step: Plan Selection ── */}
        {step === 'select' && (
          <div className="p-6">
            <h2 className="text-xl font-display font-700 mb-1" style={{ color: 'var(--text)' }}>Upgrade your plan</h2>
            <p className="text-sm mb-5" style={{ color: 'var(--text-muted)' }}>Unlock unlimited AI features and premium templates</p>

            {/* Billing toggle */}
            <div className="flex items-center gap-3 mb-5 p-1 rounded-xl w-fit" style={{ background: 'var(--bg-muted)', border: '1px solid var(--border)' }}>
              {(['monthly', 'annual'] as const).map(b => (
                <button
                  key={b}
                  onClick={() => setBilling(b)}
                  className="px-4 py-1.5 rounded-lg text-sm font-medium transition-all capitalize"
                  style={{
                    background: billing === b ? 'var(--accent)' : 'transparent',
                    color: billing === b ? 'white' : 'var(--text-muted)',
                  }}
                >
                  {b}
                  {b === 'annual' && <span className="ml-1.5 text-xs px-1.5 py-0.5 rounded-full" style={{ background: 'rgba(255,255,255,0.2)', color: billing === 'annual' ? 'white' : 'var(--green)' }}>-20%</span>}
                </button>
              ))}
            </div>

            {/* Plans */}
            <div className="space-y-3 mb-6">
              {paidPlans.map(plan => {
                const price = billing === 'annual' ? Math.round(plan.price * 0.8) : plan.price;
                const isSelected = selectedPlan.id === plan.id;
                return (
                  <button
                    key={plan.id}
                    onClick={() => setSelectedPlan(plan)}
                    className="w-full text-left p-4 rounded-2xl transition-all"
                    style={{
                      background: isSelected ? 'var(--accent-glow)' : 'var(--bg-muted)',
                      border: `2px solid ${isSelected ? 'rgba(108,99,255,0.5)' : 'var(--border)'}`,
                    }}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-lg flex items-center justify-center" style={{ background: isSelected ? 'var(--accent)' : 'var(--border)', color: 'white' }}>
                          {plan.id === 'pro' ? <Zap size={15} /> : <Crown size={15} />}
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <p className="text-sm font-display font-600" style={{ color: 'var(--text)' }}>{plan.name}</p>
                            {plan.highlighted && <span className="text-xs px-2 py-0.5 rounded-full font-medium" style={{ background: 'var(--accent)', color: 'white' }}>Popular</span>}
                          </div>
                          <p className="text-xs" style={{ color: 'var(--text-muted)' }}>{plan.features[0]}</p>
                        </div>
                      </div>
                      <div className="text-right flex flex-col items-end">
                        {plan.originalPrice && (
                          <div className="flex items-center gap-1.5 mb-0.5">
                            <span className="text-xs line-through" style={{ color: 'var(--text-muted)' }}>
                              {plan.currency}{billing === 'annual' ? Math.round(plan.originalPrice * 0.8) : plan.originalPrice}
                            </span>
                            <span className="text-[8px] font-bold px-1 py-0.5 rounded" style={{ background: 'rgba(220,38,38,0.1)', color: '#dc2626' }}>
                              20d Offer
                            </span>
                          </div>
                        )}
                        <p className="text-lg font-display font-700" style={{ color: isSelected ? 'var(--accent-bright)' : 'var(--text)', margin: 0, lineHeight: 1 }}>
                          {plan.currency}{price}
                        </p>
                        <p className="text-xs" style={{ color: 'var(--text-subtle)', margin: 0 }}>/month</p>
                      </div>
                    </div>
                    {isSelected && (
                      <ul className="mt-3 space-y-1.5 border-t pt-3" style={{ borderColor: 'rgba(108,99,255,0.2)' }}>
                        {plan.features.slice(0, 4).map((f, i) => (
                          <li key={i} className="flex items-center gap-2 text-xs" style={{ color: 'var(--text-muted)' }}>
                            <CheckCircle2 size={12} style={{ color: 'var(--accent-bright)', flexShrink: 0 }} />
                            {f}
                          </li>
                        ))}
                      </ul>
                    )}
                  </button>
                );
              })}
            </div>

            <button
              onClick={() => setStep('checkout')}
              className="w-full flex items-center justify-center gap-2 py-3.5 rounded-xl font-medium text-sm transition-all hover:opacity-90 hover:scale-[1.01]"
              style={{ background: 'linear-gradient(135deg, var(--accent), #a78bfa)', color: 'white' }}
            >
              Continue to Checkout
              <ChevronRight size={16} />
            </button>
          </div>
        )}

        {/* ── Step: Checkout ── */}
        {step === 'checkout' && (
          <div className="p-6">
            <button onClick={() => setStep('select')} className="flex items-center gap-1 text-xs mb-4 transition-opacity hover:opacity-70" style={{ color: 'var(--text-muted)' }}>
              <ArrowLeft size={13} /> Back to plans
            </button>

            {/* Order summary */}
            <div className="p-4 rounded-xl mb-5" style={{ background: 'var(--accent-glow)', border: '1px solid rgba(108,99,255,0.2)' }}>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-medium uppercase tracking-wider mb-0.5" style={{ color: 'var(--text-muted)' }}>Order Summary</p>
                  <p className="font-display font-700" style={{ color: 'var(--text)' }}>
                    ReshireAI {selectedPlan.name} — {billing === 'annual' ? 'Annual' : 'Monthly'}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-2xl font-display font-700" style={{ color: 'var(--accent-bright)' }}>
                    ₹{effectivePrice}
                  </p>
                  <p className="text-xs" style={{ color: 'var(--text-subtle)' }}>
                    {billing === 'annual' ? 'billed annually' : 'per month'}
                  </p>
                </div>
              </div>
            </div>

            {/* Card form */}
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--text-muted)' }}>Name on card</label>
                <input
                  value={cardName}
                  onChange={e => { setCardName(e.target.value); if (errors.cardName) setErrors(p => ({ ...p, cardName: '' })); }}
                  placeholder="Arjun Sharma"
                  className="w-full px-4 py-3 rounded-xl text-sm outline-none transition-all"
                  style={{
                    background: 'var(--bg-muted)',
                    border: `1px solid ${errors.cardName ? 'var(--red)' : 'var(--border)'}`,
                    color: 'var(--text)',
                  }}
                />
                {errors.cardName && <p className="text-xs mt-1" style={{ color: 'var(--red)' }}>{errors.cardName}</p>}
              </div>

              <div>
                <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--text-muted)' }}>Card number</label>
                <div className="relative">
                  <input
                    value={cardNumber}
                    onChange={e => { setCardNumber(formatCardNumber(e.target.value)); if (errors.cardNumber) setErrors(p => ({ ...p, cardNumber: '' })); }}
                    placeholder="4242 4242 4242 4242"
                    className="w-full px-4 py-3 pr-16 rounded-xl text-sm outline-none transition-all font-mono"
                    style={{
                      background: 'var(--bg-muted)',
                      border: `1px solid ${errors.cardNumber ? 'var(--red)' : 'var(--border)'}`,
                      color: 'var(--text)',
                    }}
                  />
                  <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-1">
                    {cardType === 'visa' && <span className="text-xs font-bold px-2 py-0.5 rounded" style={{ background: '#1A1F71', color: 'white' }}>VISA</span>}
                    {cardType === 'mastercard' && <span className="text-xs font-bold px-2 py-0.5 rounded" style={{ background: '#EB001B', color: 'white' }}>MC</span>}
                    {cardType === 'amex' && <span className="text-xs font-bold px-2 py-0.5 rounded" style={{ background: '#007BC1', color: 'white' }}>AMEX</span>}
                    {!cardType && <CreditCard size={16} style={{ color: 'var(--text-subtle)' }} />}
                  </div>
                </div>
                {errors.cardNumber && <p className="text-xs mt-1" style={{ color: 'var(--red)' }}>{errors.cardNumber}</p>}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--text-muted)' }}>Expiry date</label>
                  <input
                    value={expiry}
                    onChange={e => { setExpiry(formatExpiry(e.target.value)); if (errors.expiry) setErrors(p => ({ ...p, expiry: '' })); }}
                    placeholder="MM/YY"
                    className="w-full px-4 py-3 rounded-xl text-sm outline-none transition-all font-mono"
                    style={{
                      background: 'var(--bg-muted)',
                      border: `1px solid ${errors.expiry ? 'var(--red)' : 'var(--border)'}`,
                      color: 'var(--text)',
                    }}
                  />
                  {errors.expiry && <p className="text-xs mt-1" style={{ color: 'var(--red)' }}>{errors.expiry}</p>}
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--text-muted)' }}>CVV</label>
                  <input
                    value={cvv}
                    onChange={e => { setCvv(e.target.value.replace(/\D/g, '').slice(0, 4)); if (errors.cvv) setErrors(p => ({ ...p, cvv: '' })); }}
                    placeholder="•••"
                    type="password"
                    className="w-full px-4 py-3 rounded-xl text-sm outline-none transition-all font-mono"
                    style={{
                      background: 'var(--bg-muted)',
                      border: `1px solid ${errors.cvv ? 'var(--red)' : 'var(--border)'}`,
                      color: 'var(--text)',
                    }}
                  />
                  {errors.cvv && <p className="text-xs mt-1" style={{ color: 'var(--red)' }}>{errors.cvv}</p>}
                </div>
              </div>
            </div>

            {/* Security badge */}
            <div className="flex items-center gap-2 mt-4 p-3 rounded-xl" style={{ background: 'var(--bg-muted)' }}>
              <Shield size={14} style={{ color: 'var(--green)', flexShrink: 0 }} />
              <p className="text-xs" style={{ color: 'var(--text-subtle)' }}>
                Your payment is secured with 256-bit SSL encryption. We never store your card details.
              </p>
            </div>

            <button
              onClick={handlePay}
              className="w-full flex items-center justify-center gap-2 py-3.5 rounded-xl font-medium text-sm mt-4 transition-all hover:opacity-90 hover:scale-[1.01]"
              style={{ background: 'linear-gradient(135deg, var(--accent), #a78bfa)', color: 'white' }}
            >
              <Lock size={15} />
              Pay ₹{effectivePrice} Securely
            </button>

            <p className="text-center text-xs mt-3" style={{ color: 'var(--text-subtle)' }}>
              14-day money-back guarantee · Cancel anytime
            </p>
          </div>
        )}

        {/* ── Step: Processing ── */}
        {step === 'processing' && (
          <div className="p-10 flex flex-col items-center justify-center gap-5 min-h-[340px]">
            <div className="relative">
              <div
                className="w-20 h-20 rounded-full border-4 border-t-transparent animate-spin"
                style={{ borderColor: 'rgba(108,99,255,0.2)', borderTopColor: 'var(--accent)' }}
              />
              <div className="absolute inset-0 flex items-center justify-center">
                <Lock size={22} style={{ color: 'var(--accent-bright)' }} />
              </div>
            </div>
            <div className="text-center">
              <p className="font-display font-700 text-lg mb-1" style={{ color: 'var(--text)' }}>Processing payment…</p>
              <p className="text-sm" style={{ color: 'var(--text-muted)' }}>Please don't close this window</p>
            </div>
            <div className="flex gap-2">
              {['Verifying card', 'Authorizing', 'Confirming'].map((label, i) => (
                <div key={label} className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-full" style={{ background: 'var(--bg-muted)', color: 'var(--text-subtle)' }}>
                  <div className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ background: 'var(--accent)', animationDelay: `${i * 0.3}s` }} />
                  {label}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── Step: Success ── */}
        {step === 'success' && (
          <div className="p-10 flex flex-col items-center justify-center gap-4 min-h-[360px] text-center">
            <div className="w-20 h-20 rounded-full flex items-center justify-center" style={{ background: 'rgba(0,214,143,0.1)' }}>
              <CheckCircle2 size={44} style={{ color: 'var(--green)' }} />
            </div>
            <div>
              <p className="font-display font-700 text-2xl mb-2" style={{ color: 'var(--text)' }}>Payment Successful! 🎉</p>
              <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
                Welcome to <strong>ReshireAI {selectedPlan.name}</strong>! Your account has been upgraded.
              </p>
            </div>
            <div className="p-4 rounded-2xl w-full" style={{ background: 'var(--accent-glow)', border: '1px solid rgba(108,99,255,0.2)' }}>
              <div className="flex justify-between text-sm mb-2">
                <span style={{ color: 'var(--text-muted)' }}>Plan</span>
                <span className="font-medium" style={{ color: 'var(--text)' }}>ReshireAI {selectedPlan.name}</span>
              </div>
              <div className="flex justify-between text-sm mb-2">
                <span style={{ color: 'var(--text-muted)' }}>Amount paid</span>
                <span className="font-medium" style={{ color: 'var(--green)' }}>₹{effectivePrice}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span style={{ color: 'var(--text-muted)' }}>Card</span>
                <span className="font-mono text-xs" style={{ color: 'var(--text-muted)' }}>•••• {cardNumber.slice(-4)}</span>
              </div>
            </div>
            <div className="flex gap-3 w-full">
              <button
                onClick={handleClose}
                className="flex-1 py-3 rounded-xl text-sm font-medium transition-all hover:opacity-80"
                style={{ background: 'var(--bg-muted)', color: 'var(--text-muted)', border: '1px solid var(--border)' }}
              >
                Close
              </button>
              <button
                onClick={handleClose}
                className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-medium transition-all hover:opacity-90"
                style={{ background: 'linear-gradient(135deg, var(--accent), #a78bfa)', color: 'white' }}
              >
                <Sparkles size={14} />
                Go to Dashboard
              </button>
            </div>
          </div>
        )}

        {/* ── Step: Error ── */}
        {step === 'error' && (
          <div className="p-10 flex flex-col items-center justify-center gap-4 min-h-[340px] text-center">
            <div className="w-20 h-20 rounded-full flex items-center justify-center" style={{ background: 'rgba(239,68,68,0.1)' }}>
              <AlertCircle size={44} style={{ color: 'var(--red)' }} />
            </div>
            <div>
              <p className="font-display font-700 text-xl mb-2" style={{ color: 'var(--text)' }}>Payment Failed</p>
              <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
                Your card was declined. Please check your card details or try a different payment method.
              </p>
            </div>
            <div className="flex gap-3 w-full">
              <button
                onClick={handleClose}
                className="flex-1 py-3 rounded-xl text-sm font-medium transition-all hover:opacity-80"
                style={{ background: 'var(--bg-muted)', color: 'var(--text-muted)', border: '1px solid var(--border)' }}
              >
                Cancel
              </button>
              <button
                onClick={() => setStep('checkout')}
                className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-medium transition-all hover:opacity-90"
                style={{ background: 'var(--accent)', color: 'white' }}
              >
                Try Again
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
