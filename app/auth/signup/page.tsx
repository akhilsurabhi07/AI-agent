'use client';
import Link from 'next/link';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Zap, Mail, Lock, User, ArrowRight, AlertCircle, CheckCircle } from 'lucide-react';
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

export default function SignupPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const router = useRouter();

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session) router.replace('/dashboard');
    });
  }, [router]);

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

  const handle = async (e: React.FormEvent) => {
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
        <style>{`body { margin: 0; }`}</style>
        <div style={{ minHeight: '100vh', background: '#efece7', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px' }}>
          <div style={{ textAlign: 'center', maxWidth: 400, width: '100%' }}>
            <div style={{ width: 68, height: 68, borderRadius: '50%', background: 'rgba(22,163,74,0.1)', border: '1px solid rgba(22,163,74,0.25)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 24px' }}>
              <CheckCircle size={30} style={{ color: '#16a34a' }} />
            </div>
            <h2 style={{ fontFamily: 'Syne, sans-serif', fontSize: 26, fontWeight: 700, color: '#1c1917', marginBottom: 12 }}>
              Check your email
            </h2>
            <p style={{ fontSize: 15, color: '#57534e', lineHeight: 1.7, marginBottom: 28 }}>
              We sent a confirmation link to{' '}
              <strong style={{ color: '#1c1917' }}>{email}</strong>.{' '}
              Click it to activate your account.
            </p>
            <Link href="/auth/login" style={{ fontSize: 14, fontWeight: 600, color: '#5b52e8', textDecoration: 'none' }}>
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
        body { margin: 0; }
        @keyframes spin { to { transform: rotate(360deg); } }
        .signup-input:focus {
          border-color: #5b52e8 !important;
          box-shadow: 0 0 0 3px rgba(91,82,232,0.12) !important;
        }
        .signup-input {
          transition: border-color 0.2s, box-shadow 0.2s;
        }
        .signup-input::placeholder { color: #a8a29e; }
        .signup-btn:hover:not(:disabled) {
          transform: translateY(-1px);
          box-shadow: 0 6px 20px rgba(91,82,232,0.38) !important;
        }
      `}</style>

      <div
        style={{
          minHeight: '100vh',
          background: '#efece7',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '48px 24px',
          position: 'relative',
        }}
      >
        {/* Dot grid */}
        <div style={{
          position: 'absolute', inset: 0, pointerEvents: 'none',
          backgroundImage: 'radial-gradient(circle, #cdc8c0 1px, transparent 1px)',
          backgroundSize: '28px 28px',
          opacity: 0.6,
        }} />

        {/* Top accent blob */}
        <div style={{
          position: 'absolute', top: -60, left: '50%', transform: 'translateX(-50%)',
          width: 600, height: 300, borderRadius: '50%',
          background: 'radial-gradient(ellipse, rgba(91,82,232,0.08) 0%, transparent 70%)',
          pointerEvents: 'none',
        }} />

        <div style={{ position: 'relative', width: '100%', maxWidth: 460 }}>

          {/* Logo */}
          <div style={{ textAlign: 'center', marginBottom: 32 }}>
            <Link href="/" style={{ display: 'inline-flex', alignItems: 'center', gap: 10, textDecoration: 'none', marginBottom: 28 }}>
              <div style={{ width: 44, height: 44, borderRadius: 13, background: 'linear-gradient(135deg, #5b52e8, #a78bfa)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 14px rgba(91,82,232,0.30)' }}>
                <Zap size={20} fill="white" stroke="none" />
              </div>
              <span style={{ fontFamily: 'Syne, sans-serif', fontSize: 22, fontWeight: 700, color: '#1c1917' }}>
                Resume<span style={{ color: '#5b52e8' }}>AI</span>
              </span>
            </Link>

            <h1 style={{ fontFamily: 'Syne, sans-serif', fontSize: 28, fontWeight: 700, color: '#1c1917', marginBottom: 8, letterSpacing: '-0.02em' }}>
              Create your account
            </h1>
            <p style={{ fontSize: 15, color: '#57534e' }}>
              Free forever. No credit card needed.
            </p>
          </div>

          {/* Card */}
          <div style={{ background: '#faf7f4', border: '1px solid #cdc8c0', borderRadius: 20, padding: '36px 36px 28px', boxShadow: '0 4px 24px rgba(0,0,0,0.07), 0 1px 4px rgba(0,0,0,0.05)' }}>

            {/* Error */}
            {error && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '13px 16px', borderRadius: 12, background: 'rgba(220,38,38,0.08)', border: '1px solid rgba(220,38,38,0.2)', color: '#dc2626', fontSize: 14, marginBottom: 24 }}>
                <AlertCircle size={15} style={{ flexShrink: 0 }} />
                {error}
              </div>
            )}

            <form onSubmit={handle}>

              {/* Full Name */}
              <div style={{ marginBottom: 20 }}>
                <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: '#57534e', marginBottom: 8 }}>
                  Full name
                </label>
                <div style={{ position: 'relative' }}>
                  <User size={15} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: '#a8a29e', pointerEvents: 'none' }} />
                  <input
                    type="text"
                    value={name}
                    onChange={e => setName(e.target.value)}
                    placeholder="Arjun Sharma"
                    required
                    className="signup-input"
                    style={{ width: '100%', paddingLeft: 44, paddingRight: 16, paddingTop: 14, paddingBottom: 14, borderRadius: 12, border: '1px solid #cdc8c0', background: '#efece7', color: '#1c1917', fontSize: 14, outline: 'none', boxSizing: 'border-box', fontFamily: 'DM Sans, sans-serif' }}
                  />
                </div>
              </div>

              {/* Email */}
              <div style={{ marginBottom: 20 }}>
                <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: '#57534e', marginBottom: 8 }}>
                  Email address
                </label>
                <div style={{ position: 'relative' }}>
                  <Mail size={15} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: '#a8a29e', pointerEvents: 'none' }} />
                  <input
                    type="email"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    required
                    className="signup-input"
                    style={{ width: '100%', paddingLeft: 44, paddingRight: 16, paddingTop: 14, paddingBottom: 14, borderRadius: 12, border: '1px solid #cdc8c0', background: '#efece7', color: '#1c1917', fontSize: 14, outline: 'none', boxSizing: 'border-box', fontFamily: 'DM Sans, sans-serif' }}
                  />
                </div>
              </div>

              {/* Password */}
              <div style={{ marginBottom: 32 }}>
                <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: '#57534e', marginBottom: 8 }}>
                  Password
                </label>
                <div style={{ position: 'relative' }}>
                  <Lock size={15} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: '#a8a29e', pointerEvents: 'none' }} />
                  <input
                    type="password"
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    placeholder="Minimum 8 characters"
                    required
                    className="signup-input"
                    style={{ width: '100%', paddingLeft: 44, paddingRight: 16, paddingTop: 14, paddingBottom: 14, borderRadius: 12, border: '1px solid #cdc8c0', background: '#efece7', color: '#1c1917', fontSize: 14, outline: 'none', boxSizing: 'border-box', fontFamily: 'DM Sans, sans-serif' }}
                  />
                </div>
                <p style={{ fontSize: 12, color: '#a8a29e', marginTop: 6, paddingLeft: 2 }}>
                  Use at least 8 characters with letters and numbers
                </p>
              </div>

              {/* Submit */}
              <button
                type="submit"
                disabled={loading}
                className="signup-btn"
                style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, paddingTop: 16, paddingBottom: 16, borderRadius: 12, background: '#5b52e8', color: 'white', fontSize: 15, fontWeight: 600, border: 'none', cursor: loading ? 'not-allowed' : 'pointer', boxShadow: '0 4px 16px rgba(91,82,232,0.30)', fontFamily: 'DM Sans, sans-serif', opacity: loading ? 0.7 : 1, transition: 'all 0.2s' }}
              >
                {loading ? (
                  <div style={{ width: 18, height: 18, border: '2px solid rgba(255,255,255,0.3)', borderTopColor: 'white', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
                ) : (
                  <>Create account <ArrowRight size={16} /></>
                )}
              </button>

            </form>

            {/* Google Sign In */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 14, margin: '20px 0' }}>
              <div style={{ flex: 1, height: 1, background: '#cdc8c0' }} />
              <span style={{ fontSize: 13, color: '#a8a29e' }}>or</span>
              <div style={{ flex: 1, height: 1, background: '#cdc8c0' }} />
            </div>

            <button
              type="button"
              onClick={handleGoogle}
              disabled={googleLoading || loading}
              style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, paddingTop: 14, paddingBottom: 14, borderRadius: 12, background: '#efece7', color: '#1c1917', fontSize: 14, fontWeight: 600, border: '1px solid #cdc8c0', cursor: (googleLoading || loading) ? 'not-allowed' : 'pointer', transition: 'all 0.2s', boxShadow: '0 1px 3px rgba(0,0,0,0.06)', opacity: (googleLoading || loading) ? 0.7 : 1, fontFamily: 'DM Sans, sans-serif' }}
            >
              {googleLoading ? (
                <div style={{ width: 18, height: 18, border: '2px solid #cdc8c0', borderTopColor: '#5b52e8', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
              ) : (
                <GoogleIcon />
              )}
              Continue with Google
            </button>

            {/* Terms */}
            <p style={{ textAlign: 'center', fontSize: 12, color: '#a8a29e', marginTop: 20, lineHeight: 1.7 }}>
              By signing up you agree to our{' '}
              <a href="#" style={{ color: '#5b52e8', fontWeight: 600, textDecoration: 'none' }}>Terms</a>
              {' '}and{' '}
              <a href="#" style={{ color: '#5b52e8', fontWeight: 600, textDecoration: 'none' }}>Privacy Policy</a>
            </p>
          </div>

          {/* Sign in link */}
          <p style={{ textAlign: 'center', fontSize: 14, color: '#57534e', marginTop: 24 }}>
            Already have an account?{' '}
            <Link href="/auth/login" style={{ color: '#5b52e8', fontWeight: 600, textDecoration: 'none' }}>
              Sign in
            </Link>
          </p>

        </div>
      </div>
    </>
  );
}