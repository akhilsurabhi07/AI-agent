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

export default function SignupPage() {
  const [name, setName]           = useState('');
  const [email, setEmail]         = useState('');
  const [password, setPassword]   = useState('');
  const [loading, setLoading]     = useState(false);
  const [ghLoading, setGhLoading] = useState(false);
  const [error, setError]         = useState('');
  const [success, setSuccess]     = useState(false);
  const router = useRouter();

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session) router.replace('/dashboard');
    });
  }, [router]);

  const handleGitHub = async () => {
    setError('');
    setGhLoading(true);
    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'github',
        options: { redirectTo: `${window.location.origin}/auth/callback?next=/dashboard` },
      });
      if (error) throw error;
    } catch (e: any) {
      setError(e.message || 'GitHub sign-in failed');
      setGhLoading(false);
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
      setError(e.message || 'Signup failed');
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <>
        <style>{`body{margin:0}*,*::before,*::after{box-sizing:border-box}`}</style>
        <div style={{ minHeight: '100vh', background: '#efece7', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px' }}>
          <div style={{ textAlign: 'center', maxWidth: 400, width: '100%' }}>
            <div style={{ width: 68, height: 68, borderRadius: '50%', background: 'rgba(22,163,74,0.1)', border: '1px solid rgba(22,163,74,0.25)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 24px' }}>
              <CheckCircle size={30} style={{ color: '#16a34a' }} />
            </div>
            <h2 style={{ fontFamily: 'Syne, sans-serif', fontSize: 26, fontWeight: 700, color: '#1c1917', marginBottom: 12 }}>Check your email</h2>
            <p style={{ fontSize: 15, color: '#57534e', lineHeight: 1.7, marginBottom: 28 }}>
              We sent a confirmation link to <strong style={{ color: '#1c1917' }}>{email}</strong>. Click it to activate your account.
            </p>
            <Link href="/auth/login" style={{ fontSize: 14, fontWeight: 600, color: '#5b52e8', textDecoration: 'none' }}>← Back to sign in</Link>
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
        .su-input { transition: border-color 0.2s, box-shadow 0.2s; width: 100%; }
        .su-input:focus { border-color: #5b52e8 !important; box-shadow: 0 0 0 3px rgba(91,82,232,0.12) !important; outline: none; }
        .su-input::placeholder { color: #a8a29e; }
        .su-btn:hover:not(:disabled) { transform: translateY(-1px); box-shadow: 0 6px 20px rgba(91,82,232,0.38) !important; }
        .gh-signup-btn:hover:not(:disabled) { background: #2d333b !important; }

        .signup-outer {
          min-height: 100vh;
          background: #efece7;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 48px 20px;
          position: relative;
        }
        .signup-card {
          background: #faf7f4;
          border: 1px solid #cdc8c0;
          border-radius: 20px;
          padding: 36px 36px 28px;
          box-shadow: 0 4px 24px rgba(0,0,0,0.07), 0 1px 4px rgba(0,0,0,0.05);
        }
        @media (max-width: 480px) {
          .signup-outer { padding: 24px 16px; align-items: flex-start; }
          .signup-card { padding: 24px 18px 20px; border-radius: 16px; }
        }
      `}</style>

      <div className="signup-outer">
        <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', backgroundImage: 'radial-gradient(circle, #cdc8c0 1px, transparent 1px)', backgroundSize: '28px 28px', opacity: 0.6 }} />
        <div style={{ position: 'absolute', top: -60, left: '50%', transform: 'translateX(-50%)', width: 600, height: 300, borderRadius: '50%', background: 'radial-gradient(ellipse, rgba(91,82,232,0.08) 0%, transparent 70%)', pointerEvents: 'none' }} />

        <div style={{ position: 'relative', width: '100%', maxWidth: 460 }}>

          {/* Logo */}
          <div style={{ textAlign: 'center', marginBottom: 28 }}>
            <Link href="/" style={{ display: 'inline-flex', alignItems: 'center', gap: 10, textDecoration: 'none', marginBottom: 24 }}>
              <div style={{ width: 44, height: 44, borderRadius: 13, background: 'linear-gradient(135deg, #5b52e8, #a78bfa)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 14px rgba(91,82,232,0.30)' }}>
                <Zap size={20} fill="white" stroke="none" />
              </div>
              <span style={{ fontFamily: 'Syne, sans-serif', fontSize: 22, fontWeight: 700, color: '#1c1917' }}>Resume<span style={{ color: '#5b52e8' }}>AI</span></span>
            </Link>
            <h1 style={{ fontFamily: 'Syne, sans-serif', fontSize: 28, fontWeight: 700, color: '#1c1917', marginBottom: 8, letterSpacing: '-0.02em' }}>Create your account</h1>
            <p style={{ fontSize: 15, color: '#57534e', margin: 0 }}>Free forever. No credit card needed.</p>
          </div>

          <div className="signup-card">
            {error && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '13px 16px', borderRadius: 12, background: 'rgba(220,38,38,0.08)', border: '1px solid rgba(220,38,38,0.2)', color: '#dc2626', fontSize: 14, marginBottom: 20 }}>
                <AlertCircle size={15} style={{ flexShrink: 0 }} />{error}
              </div>
            )}

            {/* GitHub — primary social */}
            <button type="button" onClick={handleGitHub} disabled={ghLoading || loading} className="gh-signup-btn"
              style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, padding: '14px 16px', borderRadius: 12, background: '#24292f', color: '#fff', fontSize: 14, fontWeight: 600, border: '1px solid #24292f', cursor: (ghLoading || loading) ? 'not-allowed' : 'pointer', opacity: (ghLoading || loading) ? 0.7 : 1, fontFamily: 'DM Sans, sans-serif', marginBottom: 20, transition: 'all 0.2s' }}>
              {ghLoading
                ? <div style={{ width: 18, height: 18, border: '2px solid rgba(255,255,255,0.3)', borderTopColor: 'white', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
                : <GitHubIcon />}
              Sign up with GitHub
            </button>

            <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 20 }}>
              <div style={{ flex: 1, height: 1, background: '#cdc8c0' }} />
              <span style={{ fontSize: 13, color: '#a8a29e' }}>or with email</span>
              <div style={{ flex: 1, height: 1, background: '#cdc8c0' }} />
            </div>

            <form onSubmit={handle}>
              <div style={{ marginBottom: 18 }}>
                <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: '#57534e', marginBottom: 8 }}>Full name</label>
                <div style={{ position: 'relative' }}>
                  <User size={15} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: '#a8a29e', pointerEvents: 'none' }} />
                  <input type="text" value={name} onChange={e => setName(e.target.value)} placeholder="Arjun Sharma" required className="su-input"
                    style={{ paddingLeft: 44, paddingRight: 16, paddingTop: 14, paddingBottom: 14, borderRadius: 12, border: '1px solid #cdc8c0', background: '#efece7', color: '#1c1917', fontSize: 14, fontFamily: 'DM Sans, sans-serif' }} />
                </div>
              </div>

              <div style={{ marginBottom: 18 }}>
                <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: '#57534e', marginBottom: 8 }}>Email address</label>
                <div style={{ position: 'relative' }}>
                  <Mail size={15} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: '#a8a29e', pointerEvents: 'none' }} />
                  <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com" required className="su-input"
                    style={{ paddingLeft: 44, paddingRight: 16, paddingTop: 14, paddingBottom: 14, borderRadius: 12, border: '1px solid #cdc8c0', background: '#efece7', color: '#1c1917', fontSize: 14, fontFamily: 'DM Sans, sans-serif' }} />
                </div>
              </div>

              <div style={{ marginBottom: 28 }}>
                <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: '#57534e', marginBottom: 8 }}>Password</label>
                <div style={{ position: 'relative' }}>
                  <Lock size={15} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: '#a8a29e', pointerEvents: 'none' }} />
                  <input type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="Minimum 8 characters" required className="su-input"
                    style={{ paddingLeft: 44, paddingRight: 16, paddingTop: 14, paddingBottom: 14, borderRadius: 12, border: '1px solid #cdc8c0', background: '#efece7', color: '#1c1917', fontSize: 14, fontFamily: 'DM Sans, sans-serif' }} />
                </div>
                <p style={{ fontSize: 12, color: '#a8a29e', marginTop: 6, paddingLeft: 2 }}>Use at least 8 characters with letters and numbers</p>
              </div>

              <button type="submit" disabled={loading} className="su-btn"
                style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, padding: '16px', borderRadius: 12, background: '#5b52e8', color: 'white', fontSize: 15, fontWeight: 600, border: 'none', cursor: loading ? 'not-allowed' : 'pointer', boxShadow: '0 4px 16px rgba(91,82,232,0.30)', fontFamily: 'DM Sans, sans-serif', opacity: loading ? 0.7 : 1, transition: 'all 0.2s' }}>
                {loading
                  ? <div style={{ width: 18, height: 18, border: '2px solid rgba(255,255,255,0.3)', borderTopColor: 'white', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
                  : <>Create account <ArrowRight size={16} /></>}
              </button>
            </form>

            <p style={{ textAlign: 'center', fontSize: 12, color: '#a8a29e', marginTop: 20, lineHeight: 1.7 }}>
              By signing up you agree to our{' '}
              <Link href="/terms" style={{ color: '#5b52e8', fontWeight: 600, textDecoration: 'none' }}>Terms</Link> and{' '}
              <Link href="/privacy" style={{ color: '#5b52e8', fontWeight: 600, textDecoration: 'none' }}>Privacy Policy</Link>
            </p>
          </div>

          <p style={{ textAlign: 'center', fontSize: 14, color: '#57534e', marginTop: 24 }}>
            Already have an account?{' '}
            <Link href="/auth/login" style={{ color: '#5b52e8', fontWeight: 600, textDecoration: 'none' }}>Sign in</Link>
          </p>
        </div>
      </div>
    </>
  );
}
