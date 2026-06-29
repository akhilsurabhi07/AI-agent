'use client';
import Link from 'next/link';
import { useState } from 'react';
import { Zap, Mail, Lock, ArrowRight, Eye, EyeOff, AlertCircle, Key, ArrowLeft } from 'lucide-react';
import { useRouter } from 'next/navigation';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  
  const [step, setStep] = useState<1 | 2>(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  
  const router = useRouter();

  const handleRequestOTP = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      const res = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email })
      });
      const data = await res.json();

      if (!res.ok) throw new Error(data.error || 'Failed to send OTP.');

      setSuccess('A 6-digit verification code has been sent to your email.');
      setStep(2);
    } catch (e: any) {
      setError(e.message || 'Something went wrong.');
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!otp || otp.trim().length !== 6) {
      setError('Please enter the 6-digit verification code');
      return;
    }

    if (newPassword !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    if (newPassword.length < 6) {
      setError('Password must be at least 6 characters long');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/auth/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, otp, newPassword })
      });
      const data = await res.json();

      if (!res.ok) throw new Error(data.error || 'Failed to reset password.');

      setSuccess('Your password has been reset successfully. Redirecting to login...');
      setTimeout(() => {
        router.push('/auth/login');
      }, 2000);
    } catch (e: any) {
      setError(e.message || 'Something went wrong.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <style>{`
        *, *::before, *::after { box-sizing: border-box; }
        body { margin: 0; }
        @keyframes fadeUp { from{opacity:0;transform:translateY(10px)} to{opacity:1;transform:translateY(0)} }

        .login-wrap { min-height: 100vh; display: flex; background: var(--bg); }

        .login-panel-left {
          width: 44%; min-height: 100vh;
          background: linear-gradient(150deg, var(--text-primary) 0%, #292524 50%, var(--text-primary) 100%);
          display: flex; flex-direction: column; justify-content: space-between;
          padding: 48px 52px; position: relative; overflow: hidden; flex-shrink: 0;
        }
        .login-panel-right {
          flex: 1; display: flex; align-items: center; justify-content: center;
          padding: 48px 32px; background: var(--bg);
        }

        .login-input { transition: border-color 0.2s, box-shadow 0.2s; }
        .login-input:focus {
          border-color: var(--accent-primary) !important;
          box-shadow: 0 0 0 3px rgba(200,169,81,0.12) !important;
          outline: none;
        }
        .login-btn { transition: all 0.2s; }
        .login-btn:hover:not(:disabled) {
          transform: translateY(-1px);
          box-shadow: 0 8px 24px rgba(200,169,81,0.38) !important;
        }

        .form-fade { animation: fadeUp 0.3s ease both; }

        @media (max-width: 768px) {
          .login-panel-left { display: none !important; }
          .login-panel-right { padding: 32px 20px; align-items: flex-start; padding-top: 48px; }
        }
      `}</style>

      <div className="login-wrap">
        {/* ── Dark left panel ── */}
        <div className="login-panel-left">
          <div style={{ position: 'absolute', inset: 0, backgroundImage: 'radial-gradient(circle, rgba(255,255,255,0.06) 1.5px, transparent 1.5px)', backgroundSize: '22px 22px' }} />
          <div style={{ position: 'absolute', top: '30%', left: '50%', transform: 'translate(-50%,-50%)', width: 320, height: 320, borderRadius: '50%', background: 'radial-gradient(circle, rgba(200,169,81,0.25) 0%, transparent 70%)', pointerEvents: 'none' }} />

          {/* Logo */}
          <Link href="/" style={{ position: 'relative', zIndex: 2, display: 'flex', alignItems: 'center', gap: 10, textDecoration: 'none' }}>
            <div style={{ width: 42, height: 42, borderRadius: 12, background: 'rgba(200,169,81,0.3)', border: '1px solid rgba(200,169,81,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Zap size={18} fill="var(--text-primary)" stroke="none" />
            </div>
            <span style={{ fontFamily: 'Syne, sans-serif', fontSize: 20, fontWeight: 700, color: 'var(--text-primary)' }}>ReshireAI</span>
          </Link>

          {/* Value prop */}
          <div style={{ position: 'relative', zIndex: 2 }}>
            <h2 style={{ fontFamily: 'Syne, sans-serif', fontSize: 28, fontWeight: 700, lineHeight: 1.35, color: 'var(--card)', margin: '0 0 16px' }}>
              Secure & Fast Account Recovery
            </h2>
            <p style={{ fontSize: 15, color: 'rgba(255,255,255,0.7)', lineHeight: 1.6, margin: 0 }}>
              Verify your identity via email OTP and choose a strong new password to regain access to your ATS portfolios and AI agents.
            </p>
          </div>

          {/* Footer branding */}
          <div style={{ position: 'relative', zIndex: 2, color: 'rgba(255,255,255,0.4)', fontSize: 13 }}>
            © 2026 ReshireAI. All rights reserved.
          </div>
        </div>

        {/* ── Right form panel ── */}
        <div className="login-panel-right">
          <div style={{ width: '100%', maxWidth: 420 }} className="form-fade">
            {/* Logo (mobile) */}
            <div style={{ alignItems: 'center', gap: 10, marginBottom: 36 }} className="mobile-logo">
              <div style={{ width: 36, height: 36, borderRadius: 10, background: 'linear-gradient(135deg,var(--accent-primary),var(--accent-muted))', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Zap size={15} fill="var(--text-primary)" stroke="none" />
              </div>
              <span style={{ fontFamily: 'Syne, sans-serif', fontSize: 18, fontWeight: 700, color: 'var(--text-primary)' }}>
                Reshire<span style={{ color: 'var(--accent-primary)' }}>AI</span>
              </span>
            </div>

            <style>{`
              .mobile-logo { display: none; }
              @media (max-width: 768px) {
                .mobile-logo { display: flex !important; }
              }
            `}</style>

            <Link href="/auth/login" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 13, fontWeight: 600, color: 'var(--accent-primary)', textDecoration: 'none', marginBottom: 20 }}>
              <ArrowLeft size={14} /> Back to Sign In
            </Link>

            <h1 style={{ fontFamily: 'Syne, sans-serif', fontSize: 30, fontWeight: 800, color: 'var(--text-primary)', margin: '0 0 6px', letterSpacing: '-0.02em' }}>
              Reset Password
            </h1>
            <p style={{ fontSize: 14, color: 'var(--text-secondary)', margin: '0 0 28px' }}>
              {step === 1 ? 'Enter your email to receive a password reset OTP code' : `We've sent a 6-digit code to ${email}`}
            </p>

            {error && (
              <div style={{ display: 'flex', gap: 10, background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.15)', borderRadius: 12, padding: '12px 14px', marginBottom: 20 }}>
                <AlertCircle size={18} style={{ color: '#ef4444', flexShrink: 0, marginTop: 1 }} />
                <p style={{ fontSize: 13, color: '#ef4444', margin: 0, lineHeight: 1.5 }}>{error}</p>
              </div>
            )}

            {success && (
              <div style={{ display: 'flex', gap: 10, background: 'rgba(22,163,74,0.1)', border: '1px solid rgba(22,163,74,0.15)', borderRadius: 12, padding: '12px 14px', marginBottom: 20 }}>
                <span style={{ fontSize: 16, marginTop: -1 }}>✓</span>
                <p style={{ fontSize: 13, color: '#16a34a', margin: 0, lineHeight: 1.5 }}>{success}</p>
              </div>
            )}

            {step === 1 ? (
              <form onSubmit={handleRequestOTP}>
                <div style={{ marginBottom: 20 }}>
                  <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: 'var(--text-secondary)', marginBottom: 7, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Email Address</label>
                  <div style={{ position: 'relative' }}>
                    <Mail size={14} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)', pointerEvents: 'none' }} />
                    <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com" required className="login-input"
                      style={{ width: '100%', paddingLeft: 42, paddingRight: 16, paddingTop: 13, paddingBottom: 13, borderRadius: 12, border: '1.5px solid var(--border)', background: 'var(--card)', color: 'var(--text-primary)', fontSize: 14, fontFamily: 'DM Sans, sans-serif' }} />
                  </div>
                </div>

                <button type="submit" disabled={loading || !email} className="login-btn"
                  style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, padding: '14px', borderRadius: 12, background: 'linear-gradient(135deg,var(--accent-primary),var(--accent-primary))', color: 'var(--text-primary)', fontSize: 14, fontWeight: 700, border: 'none', cursor: (loading || !email) ? 'not-allowed' : 'pointer', boxShadow: '0 4px 16px rgba(200,169,81,0.30)', fontFamily: 'DM Sans, sans-serif', opacity: (loading || !email) ? 0.7 : 1 }}>
                  {loading ? 'Sending Code...' : 'Send Verification OTP'} <ArrowRight size={14} />
                </button>
              </form>
            ) : (
              <form onSubmit={handleResetPassword}>
                <div style={{ marginBottom: 16 }}>
                  <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: 'var(--text-secondary)', marginBottom: 7, textTransform: 'uppercase', letterSpacing: '0.05em' }}>6-Digit OTP Code</label>
                  <div style={{ position: 'relative' }}>
                    <Key size={14} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)', pointerEvents: 'none' }} />
                    <input type="text" maxLength={6} pattern="[0-9]{6}" value={otp} onChange={e => setOtp(e.target.value.replace(/[^0-9]/g, ''))} placeholder="123456" required className="login-input"
                      style={{ width: '100%', paddingLeft: 42, paddingRight: 16, paddingTop: 13, paddingBottom: 13, borderRadius: 12, border: '1.5px solid var(--border)', background: 'var(--card)', color: 'var(--text-primary)', fontSize: 14, fontFamily: 'DM Sans, sans-serif', letterSpacing: '4px', fontWeight: 'bold' }} />
                  </div>
                </div>

                <div style={{ marginBottom: 16 }}>
                  <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: 'var(--text-secondary)', marginBottom: 7, textTransform: 'uppercase', letterSpacing: '0.05em' }}>New Password</label>
                  <div style={{ position: 'relative' }}>
                    <Lock size={14} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)', pointerEvents: 'none' }} />
                    <input type={showPw ? 'text' : 'password'} value={newPassword} onChange={e => setNewPassword(e.target.value)} placeholder="••••••••" required className="login-input"
                      style={{ width: '100%', paddingLeft: 42, paddingRight: 46, paddingTop: 13, paddingBottom: 13, borderRadius: 12, border: '1.5px solid var(--border)', background: 'var(--card)', color: 'var(--text-primary)', fontSize: 14, fontFamily: 'DM Sans, sans-serif' }} />
                    <button type="button" onClick={() => setShowPw(!showPw)} style={{ position: 'absolute', right: 13, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', display: 'flex', padding: 0 }}>
                      {showPw ? <EyeOff size={14} /> : <Eye size={14} />}
                    </button>
                  </div>
                </div>

                <div style={{ marginBottom: 20 }}>
                  <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: 'var(--text-secondary)', marginBottom: 7, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Confirm New Password</label>
                  <div style={{ position: 'relative' }}>
                    <Lock size={14} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)', pointerEvents: 'none' }} />
                    <input type={showPw ? 'text' : 'password'} value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} placeholder="••••••••" required className="login-input"
                      style={{ width: '100%', paddingLeft: 42, paddingRight: 46, paddingTop: 13, paddingBottom: 13, borderRadius: 12, border: '1.5px solid var(--border)', background: 'var(--card)', color: 'var(--text-primary)', fontSize: 14, fontFamily: 'DM Sans, sans-serif' }} />
                  </div>
                </div>

                <button type="submit" disabled={loading} className="login-btn"
                  style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, padding: '14px', borderRadius: 12, background: 'linear-gradient(135deg,var(--accent-primary),var(--accent-primary))', color: 'var(--text-primary)', fontSize: 14, fontWeight: 700, border: 'none', cursor: loading ? 'not-allowed' : 'pointer', boxShadow: '0 4px 16px rgba(200,169,81,0.30)', fontFamily: 'DM Sans, sans-serif', opacity: loading ? 0.7 : 1 }}>
                  {loading ? 'Resetting Password...' : 'Save New Password'}
                </button>
              </form>
            )}

            <div style={{ textAlign: 'center', marginTop: 24 }}>
              <span style={{ fontSize: 13, color: 'var(--text-secondary)' }}>Did you remember? </span>
              <Link href="/auth/login" style={{ fontSize: 13, fontWeight: 700, color: 'var(--accent-primary)', textDecoration: 'none' }}>Sign In</Link>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
