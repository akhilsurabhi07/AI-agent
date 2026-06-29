'use client';
import Link from 'next/link';
import { useState, useEffect } from 'react';
import { Zap, Mail, Lock, ArrowRight, Eye, EyeOff, AlertCircle } from 'lucide-react';
import { useRouter } from 'next/navigation';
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

export default function LoginPage() {
  const [email, setEmail]           = useState('');
  const [password, setPassword]     = useState('');
  const [showPw, setShowPw]         = useState(false);
  const [loading, setLoading]       = useState(false);
  const [ghLoading, setGhLoading]   = useState(false);
  const [gLoading, setGLoading]     = useState(false);
  const [error, setError]           = useState('');
  const router = useRouter();

  useEffect(() => {
    // Show error from callback if any
    const params = new URLSearchParams(window.location.search);
    if (params.get('error') === 'oauth_failed') setError('Sign-in failed. Please try again.');
    
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session) {
        const next = (typeof window !== 'undefined' && localStorage.getItem('auth_next')) || '/dashboard';
        const isNextAdmin = next.startsWith('/admin');
        const isAdminUser = session.user?.email === 'admin@reshire.in';

        if (isNextAdmin && !isAdminUser) {
          // If logged in as non-admin but trying to access admin, sign out to allow logging in as admin
          supabase.auth.signOut().then(() => {
            if (typeof window !== 'undefined') {
              localStorage.setItem('auth_next', next);
            }
            router.refresh();
          });
        } else {
          if (typeof window !== 'undefined') localStorage.removeItem('auth_next');
          router.replace('/dashboard');
        }
      }
    });
  }, [router]);

  const handle = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) throw error;
      
      if (typeof window !== 'undefined') localStorage.removeItem('auth_next');
      router.push('/dashboard');
    } catch (e: any) {
      setError(e.message || 'Invalid email or password');
    } finally {
      setLoading(false);
    }
  };

  const getRedirectUrl = () => {
    if (typeof window !== 'undefined') localStorage.removeItem('auth_next');
    return `${window.location.origin}/auth/callback?next=${encodeURIComponent('/dashboard')}`;
  };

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

  const anyLoading = loading || ghLoading || gLoading;

  return (
    <>
      <style>{`
        *, *::before, *::after { box-sizing: border-box; }
        body { margin: 0; }
        @keyframes spin { to { transform: rotate(360deg); } }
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
        .oauth-btn { transition: all 0.18s; border: 1.5px solid var(--border-subtle); background: var(--card); border-radius: 12px; cursor: pointer; display: flex; align-items: center; justify-content: center; gap: 9px; padding: 13px 16px; font-size: 14px; font-weight: 600; font-family: 'DM Sans', sans-serif; width: 100%; }
        .oauth-btn:hover:not(:disabled) { border-color: var(--accent-primary); background: #f8f6ff; transform: translateY(-1px); box-shadow: 0 4px 14px rgba(200,169,81,0.10); }
        .oauth-btn:disabled { opacity: 0.6; cursor: not-allowed; }

        .form-fade { animation: fadeUp 0.3s ease both; }

        @media (max-width: 768px) {
          .login-panel-left { display: none !important; }
          .login-panel-right { padding: 32px 20px; align-items: flex-start; padding-top: 48px; }
        }
      `}</style>

      <div className="login-wrap">

        {/* ── Dark left panel ── */}
        <div className="login-panel-left">
          {/* Pattern */}
          <div style={{ position: 'absolute', inset: 0, backgroundImage: 'radial-gradient(circle, rgba(255,255,255,0.06) 1.5px, transparent 1.5px)', backgroundSize: '22px 22px' }} />
          {/* Purple glow */}
          <div style={{ position: 'absolute', top: '30%', left: '50%', transform: 'translate(-50%,-50%)', width: 320, height: 320, borderRadius: '50%', background: 'radial-gradient(circle, rgba(200,169,81,0.25) 0%, transparent 70%)', pointerEvents: 'none' }} />

          {/* Logo */}
          <Link href="/" style={{ position: 'relative', zIndex: 2, display: 'flex', alignItems: 'center', gap: 10, textDecoration: 'none' }}>
            <div style={{ width: 42, height: 42, borderRadius: 12, background: 'rgba(200,169,81,0.3)', border: '1px solid rgba(200,169,81,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Zap size={18} fill="var(--text-primary)" stroke="none" />
            </div>
            <span style={{ fontFamily: 'Syne, sans-serif', fontSize: 20, fontWeight: 700, color: 'var(--text-primary)' }}>ReshireAI</span>
          </Link>

          {/* Testimonial */}
          <div style={{ position: 'relative', zIndex: 2 }}>
            <div style={{ display: 'flex', gap: 3, marginBottom: 20 }}>
              {[1,2,3,4,5].map(i => (
                <svg key={i} width="16" height="16" viewBox="0 0 24 24" fill="#f59e0b">
                  <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.86L12 18.56l-6.18 3.37L7 14.14 2 9.27l6.91-1.01L12 2z" />
                </svg>
              ))}
            </div>
            <blockquote style={{ fontFamily: 'Syne, sans-serif', fontSize: 18, fontWeight: 500, lineHeight: 1.65, color: 'rgba(255,255,255,0.92)', marginBottom: 28, fontStyle: 'italic' }}>
              "ReshireAI helped me get 5 interview calls in a week after months of silence."
            </blockquote>
            <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
              <div style={{ width: 44, height: 44, borderRadius: '50%', background: 'linear-gradient(135deg,var(--accent-primary),var(--accent-muted))', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Syne, sans-serif', fontSize: 14, fontWeight: 700, color: 'var(--text-primary)', flexShrink: 0 }}>PM</div>
              <div>
                <p style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-primary)', margin: '0 0 2px' }}>Priya Menon</p>
                <p style={{ fontSize: 12, color: 'rgba(255,255,255,0.55)', margin: 0 }}>Software Engineer @ Google</p>
              </div>
            </div>
          </div>

          {/* Stats */}
          <div style={{ position: 'relative', zIndex: 2, display: 'flex', gap: 36, paddingTop: 28, borderTop: '1px solid rgba(255,255,255,0.12)' }}>
            {[['50k+','Resumes Created'],['94%','ATS Pass Rate'],['3x','More Interviews']].map(([n,l]) => (
              <div key={l}>
                <p style={{ fontFamily: 'Syne, sans-serif', fontSize: 26, fontWeight: 700, color: 'var(--text-primary)', margin: '0 0 3px' }}>{n}</p>
                <p style={{ fontSize: 11, color: 'rgba(255,255,255,0.50)', fontWeight: 500, margin: 0 }}>{l}</p>
              </div>
            ))}
          </div>
        </div>

        {/* ── Right form panel ── */}
        <div className="login-panel-right">
          <div style={{ width: '100%', maxWidth: 420 }} className="form-fade">

            {/* Logo (mobile) */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 36 }}>
              <div style={{ width: 36, height: 36, borderRadius: 10, background: 'linear-gradient(135deg,var(--accent-primary),var(--accent-muted))', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Zap size={15} fill="var(--text-primary)" stroke="none" />
              </div>
              <span style={{ fontFamily: 'Syne, sans-serif', fontSize: 18, fontWeight: 700, color: 'var(--text-primary)' }}>
                Resume<span style={{ color: 'var(--accent-primary)' }}>AI</span>
              </span>
            </div>

            <h1 style={{ fontFamily: 'Syne, sans-serif', fontSize: 30, fontWeight: 800, color: 'var(--text-primary)', margin: '0 0 6px', letterSpacing: '-0.02em' }}>Welcome back</h1>
            <p style={{ fontSize: 14, color: 'var(--text-secondary)', margin: '0 0 28px' }}>Sign in to continue building your career</p>

            {/* Error */}
            {error && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '12px 16px', borderRadius: 12, background: 'rgba(220,38,38,0.08)', border: '1px solid rgba(220,38,38,0.2)', color: '#dc2626', fontSize: 13, marginBottom: 20 }}>
                <AlertCircle size={14} style={{ flexShrink: 0 }} />{error}
              </div>
            )}

            {/* ── Social buttons ── */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 20 }}>
              {/* Google */}
              <button className="oauth-btn" onClick={handleGoogle} disabled={anyLoading} style={{ color: 'var(--text-primary)' }}>
                {gLoading
                  ? <div style={{ width: 16, height: 16, border: '2px solid var(--border-subtle)', borderTopColor: '#4285F4', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
                  : <GoogleIcon />}
                Google
              </button>
              {/* GitHub */}
              <button className="oauth-btn" onClick={handleGitHub} disabled={anyLoading} style={{ color: 'var(--text-primary)' }}>
                {ghLoading
                  ? <div style={{ width: 16, height: 16, border: '2px solid var(--border-subtle)', borderTopColor: 'var(--text-primary)', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
                  : <GitHubIcon />}
                GitHub
              </button>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 20 }}>
              <div style={{ flex: 1, height: 1, background: 'var(--border-subtle)' }} />
              <span style={{ fontSize: 12, color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>or continue with email</span>
              <div style={{ flex: 1, height: 1, background: 'var(--border-subtle)' }} />
            </div>

            {/* ── Email form ── */}
            <form onSubmit={handle}>
              <div style={{ marginBottom: 16 }}>
                <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: 'var(--text-secondary)', marginBottom: 7, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Email</label>
                <div style={{ position: 'relative' }}>
                  <Mail size={14} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)', pointerEvents: 'none' }} />
                  <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com" required className="login-input"
                    style={{ width: '100%', paddingLeft: 42, paddingRight: 16, paddingTop: 13, paddingBottom: 13, borderRadius: 12, border: '1.5px solid var(--border)', background: 'var(--card)', color: 'var(--text-primary)', fontSize: 14, fontFamily: 'DM Sans, sans-serif' }} />
                </div>
              </div>

              <div style={{ marginBottom: 10 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 7 }}>
                  <label style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Password</label>
                  <Link href="/auth/forgot-password" style={{ fontSize: 12, fontWeight: 600, color: 'var(--accent-primary)', textDecoration: 'none' }}>Forgot?</Link>
                </div>
                <div style={{ position: 'relative' }}>
                  <Lock size={14} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)', pointerEvents: 'none' }} />
                  <input type={showPw ? 'text' : 'password'} value={password} onChange={e => setPassword(e.target.value)} placeholder="••••••••" required className="login-input"
                    style={{ width: '100%', paddingLeft: 42, paddingRight: 46, paddingTop: 13, paddingBottom: 13, borderRadius: 12, border: '1.5px solid var(--border)', background: 'var(--card)', color: 'var(--text-primary)', fontSize: 14, fontFamily: 'DM Sans, sans-serif' }} />
                  <button type="button" onClick={() => setShowPw(!showPw)} style={{ position: 'absolute', right: 13, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', display: 'flex', padding: 0 }}>
                    {showPw ? <EyeOff size={14} /> : <Eye size={14} />}
                  </button>
                </div>
              </div>

              <button type="submit" disabled={anyLoading} className="login-btn"
                style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, padding: '14px', borderRadius: 12, background: 'linear-gradient(135deg,var(--accent-primary),var(--accent-primary))', color: 'var(--text-primary)', fontSize: 14, fontWeight: 700, border: 'none', cursor: anyLoading ? 'not-allowed' : 'pointer', boxShadow: '0 4px 16px rgba(200,169,81,0.30)', fontFamily: 'DM Sans, sans-serif', opacity: anyLoading ? 0.7 : 1, marginTop: 18 }}>
                {loading
                  ? <div style={{ width: 18, height: 18, border: '2px solid rgba(255,255,255,0.3)', borderTopColor: 'var(--text-primary)', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
                  : <>Sign in <ArrowRight size={15} /></>}
              </button>
            </form>

            <p style={{ textAlign: 'center', fontSize: 13, color: 'var(--text-secondary)', marginTop: 20 }}>
              Don&apos;t have an account?{' '}
              <Link href="/auth/signup" style={{ color: 'var(--accent-primary)', fontWeight: 700, textDecoration: 'none' }}>Sign up free →</Link>
            </p>

          </div>
        </div>
      </div>
    </>
  );
}

