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

export default function LoginPage() {
  const [email, setEmail]         = useState('');
  const [password, setPassword]   = useState('');
  const [showPw, setShowPw]       = useState(false);
  const [loading, setLoading]     = useState(false);
  const [ghLoading, setGhLoading] = useState(false);
  const [error, setError]         = useState('');
  const router = useRouter();

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session) router.replace('/dashboard');
    });
  }, [router]);

  const handle = async (e: React.FormEvent<HTMLFormElement>) => {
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

  const handleGitHub = async () => {
    setError('');
    setGhLoading(true);
    try {
      const next = (typeof window !== 'undefined' && localStorage.getItem('auth_next')) || '/dashboard';
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'github',
        options: { redirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(next)}` },
      });
      if (error) throw error;
      if (typeof window !== 'undefined') localStorage.removeItem('auth_next');
    } catch (e: any) {
      setError(e.message || 'GitHub sign-in failed');
      setGhLoading(false);
    }
  };

  return (
    <>
      <style>{`
        *, *::before, *::after { box-sizing: border-box; }
        body { margin: 0; }
        @keyframes spin { to { transform: rotate(360deg); } }

        .login-wrap {
          min-height: 100vh;
          display: flex;
          background: #efece7;
        }
        .login-panel-left {
          width: 44%;
          min-height: 100vh;
          background: linear-gradient(150deg, #5b52e8 0%, #4338ca 100%);
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          padding: 48px 52px;
          position: relative;
          overflow: hidden;
          flex-shrink: 0;
        }
        .login-panel-right {
          flex: 1;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 48px 32px;
          background: #efece7;
        }
        .login-input { transition: border-color 0.2s, box-shadow 0.2s; }
        .login-input:focus {
          border-color: #5b52e8 !important;
          box-shadow: 0 0 0 3px rgba(91,82,232,0.12) !important;
          outline: none;
        }
        .login-btn:hover:not(:disabled) {
          transform: translateY(-1px);
          box-shadow: 0 6px 20px rgba(91,82,232,0.38) !important;
        }
        .gh-btn { transition: all 0.2s; }
        .gh-btn:hover:not(:disabled) {
          border-color: #5b52e8 !important;
          background: #f0ede8 !important;
        }

        @media (max-width: 768px) {
          .login-panel-left { display: none !important; }
          .login-panel-right { padding: 32px 20px; align-items: flex-start; padding-top: 48px; }
        }
      `}</style>

      <div className="login-wrap">

        {/* Left panel */}
        <div className="login-panel-left">
          <div style={{ position: 'absolute', inset: 0, backgroundImage: 'radial-gradient(circle, rgba(255,255,255,0.15) 1.5px, transparent 1.5px)', backgroundSize: '24px 24px' }} />
          <div style={{ position: 'absolute', top: -100, right: -100, width: 350, height: 350, borderRadius: '50%', background: 'rgba(255,255,255,0.06)' }} />
          <div style={{ position: 'absolute', bottom: -80, left: -80, width: 280, height: 280, borderRadius: '50%', background: 'rgba(255,255,255,0.04)' }} />

          <Link href="/" style={{ position: 'relative', zIndex: 2, display: 'flex', alignItems: 'center', gap: 10, textDecoration: 'none' }}>
            <div style={{ width: 40, height: 40, borderRadius: 12, background: 'rgba(255,255,255,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Zap size={18} fill="white" stroke="none" />
            </div>
            <span style={{ fontFamily: 'Syne, sans-serif', fontSize: 20, fontWeight: 700, color: 'white' }}>ResumeAI</span>
          </Link>

          <div style={{ position: 'relative', zIndex: 2 }}>
            <div style={{ display: 'flex', gap: 3, marginBottom: 20 }}>
              {[1,2,3,4,5].map(i => (
                <svg key={i} width="18" height="18" viewBox="0 0 24 24" fill="rgba(255,255,255,0.9)">
                  <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.86L12 18.56l-6.18 3.37L7 14.14 2 9.27l6.91-1.01L12 2z" />
                </svg>
              ))}
            </div>
            <blockquote style={{ fontFamily: 'Syne, sans-serif', fontSize: 19, fontWeight: 500, lineHeight: 1.6, color: 'rgba(255,255,255,0.95)', marginBottom: 28, fontStyle: 'italic' }}>
              "ResumeAI helped me get 5 interview calls in a week after months of silence."
            </blockquote>
            <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
              <div style={{ width: 46, height: 46, borderRadius: '50%', background: 'rgba(255,255,255,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Syne, sans-serif', fontSize: 15, fontWeight: 700, color: 'white', flexShrink: 0 }}>PM</div>
              <div>
                <p style={{ fontSize: 15, fontWeight: 600, color: 'white', marginBottom: 3 }}>Priya Menon</p>
                <p style={{ fontSize: 13, color: 'rgba(255,255,255,0.65)' }}>Software Engineer @ Google</p>
              </div>
            </div>
          </div>

          <div style={{ position: 'relative', zIndex: 2, display: 'flex', gap: 40, paddingTop: 32, borderTop: '1px solid rgba(255,255,255,0.18)' }}>
            {[['50k+','Resumes Created'],['94%','ATS Pass Rate'],['3x','More Interviews']].map(([n,l]) => (
              <div key={l}>
                <p style={{ fontFamily: 'Syne, sans-serif', fontSize: 28, fontWeight: 700, color: 'white', marginBottom: 4 }}>{n}</p>
                <p style={{ fontSize: 12, color: 'rgba(255,255,255,0.60)', fontWeight: 500 }}>{l}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Right form panel */}
        <div className="login-panel-right">
          <div style={{ width: '100%', maxWidth: 420 }}>

            {/* Mobile logo */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 36 }}>
              <div style={{ width: 36, height: 36, borderRadius: 10, background: '#5b52e8', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Zap size={15} fill="white" stroke="none" />
              </div>
              <span style={{ fontFamily: 'Syne, sans-serif', fontSize: 18, fontWeight: 700, color: '#1c1917' }}>
                Resume<span style={{ color: '#5b52e8' }}>AI</span>
              </span>
            </div>

            <h1 style={{ fontFamily: 'Syne, sans-serif', fontSize: 30, fontWeight: 700, color: '#1c1917', marginBottom: 8, letterSpacing: '-0.02em' }}>Welcome back</h1>
            <p style={{ fontSize: 15, color: '#57534e', marginBottom: 32, lineHeight: 1.5 }}>Sign in to continue building your career</p>

            {error && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '13px 16px', borderRadius: 12, background: 'rgba(220,38,38,0.08)', border: '1px solid rgba(220,38,38,0.2)', color: '#dc2626', fontSize: 14, marginBottom: 24 }}>
                <AlertCircle size={15} style={{ flexShrink: 0 }} />{error}
              </div>
            )}

            {/* GitHub Sign In — primary social button */}
            <button type="button" onClick={handleGitHub} disabled={ghLoading || loading} className="gh-btn"
              style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, padding: '14px 16px', borderRadius: 12, background: '#24292f', color: '#fff', fontSize: 14, fontWeight: 600, border: '1px solid #24292f', cursor: (ghLoading || loading) ? 'not-allowed' : 'pointer', opacity: (ghLoading || loading) ? 0.7 : 1, fontFamily: 'DM Sans, sans-serif', marginBottom: 20 }}>
              {ghLoading
                ? <div style={{ width: 18, height: 18, border: '2px solid rgba(255,255,255,0.3)', borderTopColor: 'white', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
                : <GitHubIcon />}
              Continue with GitHub
            </button>

            <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 20 }}>
              <div style={{ flex: 1, height: 1, background: '#cdc8c0' }} />
              <span style={{ fontSize: 13, color: '#a8a29e' }}>or sign in with email</span>
              <div style={{ flex: 1, height: 1, background: '#cdc8c0' }} />
            </div>

            <form onSubmit={handle}>
              <div style={{ marginBottom: 20 }}>
                <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: '#57534e', marginBottom: 8 }}>Email</label>
                <div style={{ position: 'relative' }}>
                  <Mail size={15} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: '#a8a29e', pointerEvents: 'none' }} />
                  <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com" required className="login-input"
                    style={{ width: '100%', paddingLeft: 44, paddingRight: 16, paddingTop: 14, paddingBottom: 14, borderRadius: 12, border: '1px solid #cdc8c0', background: '#faf7f4', color: '#1c1917', fontSize: 14, fontFamily: 'DM Sans, sans-serif' }} />
                </div>
              </div>

              <div style={{ marginBottom: 12 }}>
                <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: '#57534e', marginBottom: 8 }}>Password</label>
                <div style={{ position: 'relative' }}>
                  <Lock size={15} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: '#a8a29e', pointerEvents: 'none' }} />
                  <input type={showPw ? 'text' : 'password'} value={password} onChange={e => setPassword(e.target.value)} placeholder="••••••••" required className="login-input"
                    style={{ width: '100%', paddingLeft: 44, paddingRight: 48, paddingTop: 14, paddingBottom: 14, borderRadius: 12, border: '1px solid #cdc8c0', background: '#faf7f4', color: '#1c1917', fontSize: 14, fontFamily: 'DM Sans, sans-serif' }} />
                  <button type="button" onClick={() => setShowPw(!showPw)} style={{ position: 'absolute', right: 14, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: '#a8a29e', display: 'flex', padding: 0 }}>
                    {showPw ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 24 }}>
                <a href="#" style={{ fontSize: 13, fontWeight: 600, color: '#5b52e8', textDecoration: 'none' }}>Forgot password?</a>
              </div>

              <button type="submit" disabled={loading} className="login-btn"
                style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, padding: '15px', borderRadius: 12, background: '#5b52e8', color: 'white', fontSize: 15, fontWeight: 600, border: 'none', cursor: loading ? 'not-allowed' : 'pointer', boxShadow: '0 4px 16px rgba(91,82,232,0.30)', fontFamily: 'DM Sans, sans-serif', opacity: loading ? 0.7 : 1, transition: 'all 0.2s' }}>
                {loading
                  ? <div style={{ width: 18, height: 18, border: '2px solid rgba(255,255,255,0.3)', borderTopColor: 'white', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
                  : <>Sign in <ArrowRight size={16} /></>}
              </button>
            </form>

            <div style={{ display: 'flex', alignItems: 'center', gap: 14, margin: '20px 0' }}>
              <div style={{ flex: 1, height: 1, background: '#cdc8c0' }} />
              <span style={{ fontSize: 13, color: '#a8a29e' }}>New to ResumeAI?</span>
              <div style={{ flex: 1, height: 1, background: '#cdc8c0' }} />
            </div>

            <Link href="/auth/signup" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, width: '100%', padding: '14px', borderRadius: 12, background: '#faf7f4', color: '#1c1917', fontSize: 14, fontWeight: 600, border: '1px solid #cdc8c0', textDecoration: 'none', transition: 'all 0.2s' }}>
              Create a free account
            </Link>
          </div>
        </div>
      </div>
    </>
  );
}
