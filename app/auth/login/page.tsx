'use client';
import Link from 'next/link';
import { useState, useEffect } from 'react';
import { Zap, Mail, Lock, ArrowRight, Eye, EyeOff, AlertCircle } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';

function GoogleIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
      <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
      <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
      <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
      <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
    </svg>
  );
}

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState('');
  const router = useRouter();

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session) router.replace('/dashboard');
    });
  }, [router]);

  const handle = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) throw error;
      router.push('/dashboard');
    } catch (e: any) {
      setError(e.message || 'Invalid credentials');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogle = async () => {
    setError('');
    setGoogleLoading(true);
    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: { redirectTo: `${window.location.origin}/auth/callback` },
      });
      if (error) throw error;
    } catch (e: any) {
      setError(e.message || 'Google sign-in failed');
      setGoogleLoading(false);
    }
  };

  return (
    <>
      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
        .login-input:focus {
          border-color: #5b52e8 !important;
          box-shadow: 0 0 0 3px rgba(91,82,232,0.12) !important;
        }
        .login-input {
          transition: border-color 0.2s, box-shadow 0.2s;
        }
        .login-btn:hover:not(:disabled) {
          transform: translateY(-1px);
          box-shadow: 0 6px 20px rgba(91,82,232,0.38) !important;
        }
        .login-secondary:hover {
          border-color: #5b52e8 !important;
          color: #5b52e8 !important;
        }
      `}</style>

      <div style={{ minHeight: '100vh', display: 'flex', background: '#efece7' }}>

        {/* ── LEFT PURPLE PANEL ── */}
        <div
          style={{
            width: '44%',
            minHeight: '100vh',
            background: 'linear-gradient(150deg, #5b52e8 0%, #4338ca 100%)',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            padding: '48px 52px',
            position: 'relative',
            overflow: 'hidden',
            flexShrink: 0,
          }}
          className="hidden lg:flex"
        >
          {/* Dot grid */}
          <div style={{
            position: 'absolute', inset: 0,
            backgroundImage: 'radial-gradient(circle, rgba(255,255,255,0.15) 1.5px, transparent 1.5px)',
            backgroundSize: '24px 24px',
          }} />
          {/* Orbs */}
          <div style={{ position: 'absolute', top: -100, right: -100, width: 350, height: 350, borderRadius: '50%', background: 'rgba(255,255,255,0.06)' }} />
          <div style={{ position: 'absolute', bottom: -80, left: -80, width: 280, height: 280, borderRadius: '50%', background: 'rgba(255,255,255,0.04)' }} />

          {/* Logo */}
          <Link href="/" style={{ position: 'relative', zIndex: 2, display: 'flex', alignItems: 'center', gap: 10, textDecoration: 'none' }}>
            <div style={{ width: 40, height: 40, borderRadius: 12, background: 'rgba(255,255,255,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Zap size={18} fill="white" stroke="none" />
            </div>
            <span style={{ fontFamily: 'Syne, sans-serif', fontSize: 20, fontWeight: 700, color: 'white' }}>ResumeAI</span>
          </Link>

          {/* Testimonial */}
          <div style={{ position: 'relative', zIndex: 2 }}>
            <div style={{ display: 'flex', gap: 3, marginBottom: 20 }}>
              {[1, 2, 3, 4, 5].map(i => (
                <svg key={i} width="18" height="18" viewBox="0 0 24 24" fill="rgba(255,255,255,0.9)">
                  <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.86L12 18.56l-6.18 3.37L7 14.14 2 9.27l6.91-1.01L12 2z" />
                </svg>
              ))}
            </div>
            <blockquote style={{ fontFamily: 'Syne, sans-serif', fontSize: 19, fontWeight: 500, lineHeight: 1.6, color: 'rgba(255,255,255,0.95)', marginBottom: 28, fontStyle: 'italic' }}>
              "ResumeAI helped me get 5 interview calls in a week after months of silence. The ATS optimization is genuinely magical."
            </blockquote>
            <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
              <div style={{ width: 46, height: 46, borderRadius: '50%', background: 'rgba(255,255,255,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Syne, sans-serif', fontSize: 15, fontWeight: 700, color: 'white', flexShrink: 0 }}>PM</div>
              <div>
                <p style={{ fontSize: 15, fontWeight: 600, color: 'white', marginBottom: 3 }}>Priya Menon</p>
                <p style={{ fontSize: 13, color: 'rgba(255,255,255,0.65)' }}>Software Engineer @ Google</p>
              </div>
            </div>
          </div>

          {/* Stats */}
          <div style={{ position: 'relative', zIndex: 2, display: 'flex', gap: 40, paddingTop: 32, borderTop: '1px solid rgba(255,255,255,0.18)' }}>
            {[['50k+', 'Resumes Created'], ['94%', 'ATS Pass Rate'], ['3x', 'More Interviews']].map(([n, l]) => (
              <div key={l}>
                <p style={{ fontFamily: 'Syne, sans-serif', fontSize: 28, fontWeight: 700, color: 'white', marginBottom: 4 }}>{n}</p>
                <p style={{ fontSize: 12, color: 'rgba(255,255,255,0.60)', fontWeight: 500 }}>{l}</p>
              </div>
            ))}
          </div>
        </div>

        {/* ── RIGHT FORM PANEL ── */}
        <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '48px 32px', background: '#efece7' }}>
          <div style={{ width: '100%', maxWidth: 420 }}>

            {/* Mobile logo */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 40 }} className="lg:hidden">
              <div style={{ width: 36, height: 36, borderRadius: 10, background: '#5b52e8', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Zap size={15} fill="white" stroke="none" />
              </div>
              <span style={{ fontFamily: 'Syne, sans-serif', fontSize: 18, fontWeight: 700, color: '#1c1917' }}>
                Resume<span style={{ color: '#5b52e8' }}>AI</span>
              </span>
            </div>

            {/* Heading */}
            <h1 style={{ fontFamily: 'Syne, sans-serif', fontSize: 30, fontWeight: 700, color: '#1c1917', marginBottom: 8, letterSpacing: '-0.02em' }}>
              Welcome back
            </h1>
            <p style={{ fontSize: 15, color: '#57534e', marginBottom: 36, lineHeight: 1.5 }}>
              Sign in to continue building your career
            </p>

            {/* Error */}
            {error && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '13px 16px', borderRadius: 12, background: 'rgba(220,38,38,0.08)', border: '1px solid rgba(220,38,38,0.2)', color: '#dc2626', fontSize: 14, marginBottom: 24 }}>
                <AlertCircle size={15} style={{ flexShrink: 0 }} />
                {error}
              </div>
            )}

            {/* Form */}
            <form onSubmit={handle}>
              {/* Email field */}
              <div style={{ marginBottom: 20 }}>
                <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: '#57534e', marginBottom: 8 }}>
                  Email
                </label>
                <div style={{ position: 'relative' }}>
                  <Mail size={15} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: '#a8a29e', pointerEvents: 'none' }} />
                  <input
                    type="email"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    required
                    className="login-input"
                    style={{ width: '100%', paddingLeft: 44, paddingRight: 16, paddingTop: 14, paddingBottom: 14, borderRadius: 12, border: '1px solid #cdc8c0', background: '#faf7f4', color: '#1c1917', fontSize: 14, outline: 'none', boxSizing: 'border-box', fontFamily: 'DM Sans, sans-serif' }}
                  />
                </div>
              </div>

              {/* Password field */}
              <div style={{ marginBottom: 12 }}>
                <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: '#57534e', marginBottom: 8 }}>
                  Password
                </label>
                <div style={{ position: 'relative' }}>
                  <Lock size={15} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: '#a8a29e', pointerEvents: 'none' }} />
                  <input
                    type={showPw ? 'text' : 'password'}
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    placeholder="••••••••"
                    required
                    className="login-input"
                    style={{ width: '100%', paddingLeft: 44, paddingRight: 48, paddingTop: 14, paddingBottom: 14, borderRadius: 12, border: '1px solid #cdc8c0', background: '#faf7f4', color: '#1c1917', fontSize: 14, outline: 'none', boxSizing: 'border-box', fontFamily: 'DM Sans, sans-serif' }}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPw(!showPw)}
                    style={{ position: 'absolute', right: 14, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: '#a8a29e', display: 'flex', alignItems: 'center', padding: 0 }}
                  >
                    {showPw ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                </div>
              </div>

              {/* Forgot password */}
              <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 28 }}>
                <a href="#" style={{ fontSize: 13, fontWeight: 600, color: '#5b52e8', textDecoration: 'none' }}>
                  Forgot password?
                </a>
              </div>

              {/* Sign in button */}
              <button
                type="submit"
                disabled={loading}
                className="login-btn"
                style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, paddingTop: 15, paddingBottom: 15, borderRadius: 12, background: '#5b52e8', color: 'white', fontSize: 15, fontWeight: 600, border: 'none', cursor: loading ? 'not-allowed' : 'pointer', boxShadow: '0 4px 16px rgba(91,82,232,0.30)', fontFamily: 'DM Sans, sans-serif', opacity: loading ? 0.7 : 1, transition: 'all 0.2s' }}
              >
                {loading ? (
                  <div style={{ width: 18, height: 18, border: '2px solid rgba(255,255,255,0.3)', borderTopColor: 'white', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
                ) : (
                  <>Sign in <ArrowRight size={16} /></>
                )}
              </button>
            </form>

            {/* Google Sign In */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 14, margin: '28px 0 20px' }}>
              <div style={{ flex: 1, height: 1, background: '#cdc8c0' }} />
              <span style={{ fontSize: 13, color: '#a8a29e' }}>or</span>
              <div style={{ flex: 1, height: 1, background: '#cdc8c0' }} />
            </div>

            <button
              type="button"
              onClick={handleGoogle}
              disabled={googleLoading || loading}
              style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, paddingTop: 14, paddingBottom: 14, borderRadius: 12, background: '#faf7f4', color: '#1c1917', fontSize: 14, fontWeight: 600, border: '1px solid #cdc8c0', cursor: (googleLoading || loading) ? 'not-allowed' : 'pointer', transition: 'all 0.2s', boxShadow: '0 1px 3px rgba(0,0,0,0.06)', opacity: (googleLoading || loading) ? 0.7 : 1, fontFamily: 'DM Sans, sans-serif' }}
            >
              {googleLoading ? (
                <div style={{ width: 18, height: 18, border: '2px solid #cdc8c0', borderTopColor: '#5b52e8', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
              ) : (
                <GoogleIcon />
              )}
              Continue with Google
            </button>

            {/* Divider */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 14, margin: '20px 0' }}>
              <div style={{ flex: 1, height: 1, background: '#cdc8c0' }} />
              <span style={{ fontSize: 13, color: '#a8a29e' }}>New to ResumeAI?</span>
              <div style={{ flex: 1, height: 1, background: '#cdc8c0' }} />
            </div>

            {/* Create account link */}
            <Link
              href="/auth/signup"
              className="login-secondary"
              style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, width: '100%', paddingTop: 14, paddingBottom: 14, borderRadius: 12, background: '#faf7f4', color: '#1c1917', fontSize: 14, fontWeight: 600, border: '1px solid #cdc8c0', textDecoration: 'none', transition: 'all 0.2s', boxShadow: '0 1px 3px rgba(0,0,0,0.06)' }}
            >
              Create a free account
            </Link>

          </div>
        </div>
      </div>
    </>
  );
}