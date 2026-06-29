'use client';
import Link from 'next/link';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Zap, Mail, Lock, User, ArrowRight, AlertCircle, CheckCircle } from 'lucide-react';
import { supabase } from '@/lib/supabase';

function GitHubIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 0C5.374 0 0 5.373 0 12c0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23A11.509 11.509 0 0112 5.803c.957.004 1.983.131 3.003.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576C20.566 21.797 24 17.3 24 12c0-6.627-5.373-12-12-12z" />
    </svg>
  );
}

function GoogleIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24">
      <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
      <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
      <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
    </svg>
  );
}

export default function SignupPage() {
  const [name, setName]           = useState('');
  const [email, setEmail]         = useState('');
  const [password, setPassword]   = useState('');
  const [loading, setLoading]     = useState(false);
  const [ghLoading, setGhLoading] = useState(false);
  const [gLoading, setGLoading]   = useState(false);
  const [error, setError]         = useState('');
  const [success, setSuccess]     = useState(false);
  const router = useRouter();

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session) router.replace('/dashboard');
    });
  }, [router]);

  const getRedirectUrl = () =>
    `${window.location.origin}/auth/callback?next=${encodeURIComponent('/dashboard')}`;

  const handleGitHub = async () => {
    setError('');
    setGhLoading(true);
    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'github',
        options: { redirectTo: getRedirectUrl() },
      });
      if (error) throw error;
    } catch (e: any) {
      setError(e.message || 'GitHub sign-in failed. Please try again.');
      setGhLoading(false);
    }
  };

  const handleGoogle = async () => {
    setError('');
    setGLoading(true);
    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: getRedirectUrl(),
          scopes: 'email profile',
        },
      });
      if (error) throw error;
    } catch (e: any) {
      setError(e.message || 'Google sign-in failed. Please try again.');
      setGLoading(false);
    }
  };

  const handle = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (password.length < 8) { setError('Password must be at least 8 characters'); return; }
    setError('');
    setLoading(true);
    try {
      const { error } = await supabase.auth.signUp({
        email, password, options: { data: { full_name: name } },
      });
      if (error) throw error;
      setSuccess(true);
    } catch (e: any) {
      setError(e.message || 'Signup failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const anyLoading = loading || ghLoading || gLoading;

  // ── Success screen ────────────────────────────────────────────────────────
  if (success) {
    return (
      <>
        <style>{`body{margin:0}*,*::before,*::after{box-sizing:border-box}@keyframes popIn{0%{transform:scale(0)}60%{transform:scale(1.1)}100%{transform:scale(1)}}`}</style>
        <div style={{ minHeight: '100vh', background: 'var(--bg)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24 }}>
          <div style={{ textAlign: 'center', maxWidth: 380, width: '100%', background: 'var(--card)', border: '1px solid var(--border-subtle)', borderRadius: 24, padding: '48px 36px', boxShadow: '0 8px 40px rgba(0,0,0,0.08)' }}>
            <div style={{ width: 72, height: 72, borderRadius: '50%', background: 'linear-gradient(135deg,rgba(22,163,74,0.1),#f0fdf4)', border: '2px solid #86efac', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 24px', animation: 'popIn 0.5s cubic-bezier(0.34,1.56,0.64,1) both' }}>
              <CheckCircle size={32} style={{ color: '#16a34a' }} />
            </div>
            <h2 style={{ fontFamily: 'Syne, sans-serif', fontSize: 24, fontWeight: 800, color: 'var(--text-primary)', margin: '0 0 12px' }}>Check your inbox!</h2>
            <p style={{ fontSize: 14, color: 'var(--text-secondary)', lineHeight: 1.7, margin: '0 0 8px' }}>
              We sent a confirmation link to
            </p>
            <p style={{ fontSize: 15, fontWeight: 700, color: 'var(--text-primary)', margin: '0 0 28px' }}>{email}</p>
            <p style={{ fontSize: 13, color: 'var(--text-muted)', margin: '0 0 28px', lineHeight: 1.6 }}>
              Click the link in the email to activate your account. Check spam if you don&apos;t see it.
            </p>
            <Link href="/auth/login" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 13, fontWeight: 700, color: 'var(--accent-primary)', textDecoration: 'none', padding: '10px 20px', border: '1.5px solid rgba(200,169,81,0.3)', borderRadius: 10 }}>
              ← Back to sign in
            </Link>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <style>{`
        *, *::before, *::after { box-sizing: border-box; }
        body { margin: 0; }
        @keyframes spin { to { transform: rotate(360deg); } }
        @keyframes fadeUp { from{opacity:0;transform:translateY(10px)} to{opacity:1;transform:translateY(0)} }

        .su-input { transition: border-color 0.2s, box-shadow 0.2s; width: 100%; }
        .su-input:focus { border-color: var(--accent-primary) !important; box-shadow: 0 0 0 3px rgba(200,169,81,0.12) !important; outline: none; }
        .su-btn { transition: all 0.2s; }
        .su-btn:hover:not(:disabled) { transform: translateY(-1px); box-shadow: 0 8px 24px rgba(200,169,81,0.38) !important; }
        .oauth-btn {
          transition: all 0.18s; border: 1.5px solid var(--border-subtle); background: var(--card);
          border-radius: 12px; cursor: pointer; display: flex; align-items: center;
          justify-content: center; gap: 9px; padding: 13px 16px; font-size: 14px;
          font-weight: 600; font-family: 'DM Sans', sans-serif; width: 100%;
        }
        .oauth-btn:hover:not(:disabled) { border-color: var(--accent-primary); background: #f8f6ff; transform: translateY(-1px); box-shadow: 0 4px 14px rgba(200,169,81,0.10); }
        .oauth-btn:disabled { opacity: 0.6; cursor: not-allowed; }
        .form-fade { animation: fadeUp 0.3s ease both; }

        .signup-outer {
          min-height: 100vh; background: var(--bg);
          display: flex; align-items: center; justify-content: center;
          padding: 48px 20px; position: relative;
        }
        .signup-card {
          background: var(--card); border: 1px solid var(--border);
          border-radius: 22px; padding: 36px 36px 28px;
          box-shadow: 0 8px 40px rgba(0,0,0,0.07), 0 1px 4px rgba(0,0,0,0.04);
        }
        @media (max-width: 480px) {
          .signup-outer { padding: 24px 16px; align-items: flex-start; }
          .signup-card { padding: 24px 18px 20px; border-radius: 18px; }
        }
      `}</style>

      <div className="signup-outer">
        {/* Background pattern */}
        <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', backgroundImage: 'radial-gradient(circle, var(--border) 1px, transparent 1px)', backgroundSize: '28px 28px', opacity: 0.45 }} />
        <div style={{ position: 'absolute', top: -80, left: '50%', transform: 'translateX(-50%)', width: 700, height: 360, borderRadius: '50%', background: 'radial-gradient(ellipse, rgba(200,169,81,0.07) 0%, transparent 70%)', pointerEvents: 'none' }} />

        <div style={{ position: 'relative', width: '100%', maxWidth: 460 }} className="form-fade">

          {/* Logo */}
          <div style={{ textAlign: 'center', marginBottom: 24 }}>
            <Link href="/" style={{ display: 'inline-flex', alignItems: 'center', gap: 10, textDecoration: 'none', marginBottom: 20 }}>
              <div style={{ width: 44, height: 44, borderRadius: 13, background: 'linear-gradient(135deg, var(--accent-primary), var(--accent-muted))', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 14px rgba(200,169,81,0.30)' }}>
                <Zap size={20} fill="var(--text-primary)" stroke="none" />
              </div>
              <span style={{ fontFamily: 'Syne, sans-serif', fontSize: 22, fontWeight: 700, color: 'var(--text-primary)' }}>Resume<span style={{ color: 'var(--accent-primary)' }}>AI</span></span>
            </Link>
            <h1 style={{ fontFamily: 'Syne, sans-serif', fontSize: 26, fontWeight: 800, color: 'var(--text-primary)', margin: '0 0 6px', letterSpacing: '-0.02em' }}>Create your account</h1>
            <p style={{ fontSize: 13, color: 'var(--text-secondary)', margin: 0 }}>Free forever · No credit card needed</p>
          </div>

          <div className="signup-card">
            {error && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '12px 16px', borderRadius: 12, background: 'rgba(220,38,38,0.08)', border: '1px solid rgba(220,38,38,0.2)', color: '#dc2626', fontSize: 13, marginBottom: 18 }}>
                <AlertCircle size={14} style={{ flexShrink: 0 }} />{error}
              </div>
            )}

            {/* ── Social buttons ── */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 20 }}>
              <button className="oauth-btn" onClick={handleGoogle} disabled={anyLoading} style={{ color: 'var(--text-primary)' }}>
                {gLoading
                  ? <div style={{ width: 16, height: 16, border: '2px solid var(--border-subtle)', borderTopColor: '#4285F4', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
                  : <GoogleIcon />}
                Google
              </button>
              <button className="oauth-btn" onClick={handleGitHub} disabled={anyLoading} style={{ color: 'var(--text-primary)' }}>
                {ghLoading
                  ? <div style={{ width: 16, height: 16, border: '2px solid var(--border-subtle)', borderTopColor: 'var(--text-primary)', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
                  : <GitHubIcon />}
                GitHub
              </button>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 20 }}>
              <div style={{ flex: 1, height: 1, background: 'var(--border-subtle)' }} />
              <span style={{ fontSize: 12, color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>or sign up with email</span>
              <div style={{ flex: 1, height: 1, background: 'var(--border-subtle)' }} />
            </div>

            <form onSubmit={handle}>
              <div style={{ marginBottom: 14 }}>
                <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: 'var(--text-secondary)', marginBottom: 7, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Full name</label>
                <div style={{ position: 'relative' }}>
                  <User size={14} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)', pointerEvents: 'none' }} />
                  <input type="text" value={name} onChange={e => setName(e.target.value)} placeholder="Arjun Sharma" required className="su-input"
                    style={{ paddingLeft: 42, paddingRight: 16, paddingTop: 13, paddingBottom: 13, borderRadius: 12, border: '1.5px solid var(--border)', background: 'var(--bg)', color: 'var(--text-primary)', fontSize: 14, fontFamily: 'DM Sans, sans-serif' }} />
                </div>
              </div>

              <div style={{ marginBottom: 14 }}>
                <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: 'var(--text-secondary)', marginBottom: 7, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Email address</label>
                <div style={{ position: 'relative' }}>
                  <Mail size={14} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)', pointerEvents: 'none' }} />
                  <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com" required className="su-input"
                    style={{ paddingLeft: 42, paddingRight: 16, paddingTop: 13, paddingBottom: 13, borderRadius: 12, border: '1.5px solid var(--border)', background: 'var(--bg)', color: 'var(--text-primary)', fontSize: 14, fontFamily: 'DM Sans, sans-serif' }} />
                </div>
              </div>

              <div style={{ marginBottom: 22 }}>
                <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: 'var(--text-secondary)', marginBottom: 7, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Password</label>
                <div style={{ position: 'relative' }}>
                  <Lock size={14} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)', pointerEvents: 'none' }} />
                  <input type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="Min. 8 characters" required className="su-input"
                    style={{ paddingLeft: 42, paddingRight: 16, paddingTop: 13, paddingBottom: 13, borderRadius: 12, border: '1.5px solid var(--border)', background: 'var(--bg)', color: 'var(--text-primary)', fontSize: 14, fontFamily: 'DM Sans, sans-serif' }} />
                </div>
                {/* Password strength bar */}
                {password.length > 0 && (
                  <div style={{ marginTop: 8 }}>
                    <div style={{ height: 3, borderRadius: 99, background: 'var(--border-subtle)', overflow: 'hidden' }}>
                      <div style={{ height: '100%', borderRadius: 99, transition: 'width 0.3s, background 0.3s', width: password.length >= 8 ? (password.length >= 12 ? '100%' : '66%') : '33%', background: password.length >= 8 ? (password.length >= 12 ? '#16a34a' : '#d97706') : '#ef4444' }} />
                    </div>
                    <p style={{ fontSize: 11, color: password.length >= 8 ? 'var(--text-secondary)' : '#ef4444', margin: '4px 0 0' }}>
                      {password.length >= 12 ? '✓ Strong password' : password.length >= 8 ? '⚠ Good — try adding numbers or symbols' : `${8 - password.length} more characters needed`}
                    </p>
                  </div>
                )}
              </div>

              <button type="submit" disabled={anyLoading} className="su-btn"
                style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, padding: '15px', borderRadius: 12, background: 'linear-gradient(135deg,var(--accent-primary),var(--accent-primary))', color: 'var(--text-primary)', fontSize: 14, fontWeight: 700, border: 'none', cursor: anyLoading ? 'not-allowed' : 'pointer', boxShadow: '0 4px 16px rgba(200,169,81,0.30)', fontFamily: 'DM Sans, sans-serif', opacity: anyLoading ? 0.7 : 1 }}>
                {loading
                  ? <div style={{ width: 18, height: 18, border: '2px solid rgba(255,255,255,0.3)', borderTopColor: 'var(--text-primary)', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
                  : <>Create free account <ArrowRight size={15} /></>}
              </button>
            </form>

            <p style={{ textAlign: 'center', fontSize: 11, color: 'var(--text-muted)', marginTop: 16, lineHeight: 1.7 }}>
              By signing up you agree to our{' '}
              <Link href="/terms" style={{ color: 'var(--accent-primary)', fontWeight: 600, textDecoration: 'none' }}>Terms</Link> and{' '}
              <Link href="/privacy" style={{ color: 'var(--accent-primary)', fontWeight: 600, textDecoration: 'none' }}>Privacy Policy</Link>
            </p>
          </div>

          <p style={{ textAlign: 'center', fontSize: 13, color: 'var(--text-secondary)', marginTop: 20 }}>
            Already have an account?{' '}
            <Link href="/auth/login" style={{ color: 'var(--accent-primary)', fontWeight: 700, textDecoration: 'none' }}>Sign in →</Link>
          </p>
        </div>
      </div>
    </>
  );
}

