'use client';
import { useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { Zap } from 'lucide-react';

function ExchangeHandler() {
  const router = useRouter();
  const searchParams = useSearchParams();

  useEffect(() => {
    async function exchange() {
      const code       = searchParams.get('code');
      const tokenHash  = searchParams.get('token_hash');
      const type       = searchParams.get('type') as 'signup' | 'email' | 'recovery' | 'invite' | null;
      const next       = searchParams.get('next') ?? '/dashboard';

      try {
        if (code) {
          // OAuth PKCE exchange — must happen client-side
          const { data, error } = await supabase.auth.exchangeCodeForSession(code);
          if (error) {
            console.error('[Exchange] Code exchange failed:', error.message);
            router.replace(`/auth/login?error=${encodeURIComponent(error.message)}`);
            return;
          }
          if (data.session) {
            // Ensure profile row exists (for new OAuth signups)
            try {
              const user = data.session.user;
              const { data: profile } = await supabase
                .from('profiles')
                .select('id')
                .eq('id', user.id)
                .single();

              if (!profile) {
                // New OAuth user — create profile row
                await supabase.from('profiles').insert({
                  id:               user.id,
                  email:            user.email,
                  name:             user.user_metadata?.full_name || user.user_metadata?.name || '',
                  plan:             'free',
                  ai_credits_used:  0,
                  ai_credits_limit: 10000,
                });
              }
            } catch {
              // Non-critical — profile may already exist
            }
            router.replace(next);
            return;
          }
        } else if (tokenHash && type) {
          // Email OTP / magic-link
          const { error } = await supabase.auth.verifyOtp({ token_hash: tokenHash, type });
          if (!error) {
            router.replace(next);
            return;
          }
          console.error('[Exchange] OTP verify failed');
        }
      } catch (err) {
        console.error('[Exchange] Unexpected error:', err);
      }
      router.replace('/auth/login?error=oauth_failed');
    }
    exchange();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', background: 'var(--bg)', gap: 0 }}>
      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
        @keyframes pulse { 0%,100%{opacity:1} 50%{opacity:0.5} }
      `}</style>

      {/* Logo */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 32 }}>
        <div style={{ width: 44, height: 44, borderRadius: 13, background: 'linear-gradient(135deg, var(--accent-primary), var(--accent-muted))', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 14px rgba(200,169,81,0.30)' }}>
          <Zap size={20} fill="var(--text-primary)" stroke="none" />
        </div>
        <span style={{ fontFamily: 'Syne, sans-serif', fontSize: 22, fontWeight: 700, color: 'var(--text-primary)' }}>
          Resume<span style={{ color: 'var(--accent-primary)' }}>AI</span>
        </span>
      </div>

      {/* Spinner */}
      <div style={{ width: 44, height: 44, border: '3px solid rgba(200,169,81,0.15)', borderTopColor: 'var(--accent-primary)', borderRadius: '50%', animation: 'spin 0.75s linear infinite', marginBottom: 20 }} />

      <p style={{ fontFamily: 'Syne, sans-serif', fontSize: 17, fontWeight: 700, color: 'var(--text-primary)', margin: '0 0 6px' }}>
        Signing you in…
      </p>
      <p style={{ fontFamily: 'DM Sans, sans-serif', fontSize: 13, color: 'var(--text-muted)', margin: 0, animation: 'pulse 2s ease-in-out infinite' }}>
        Please wait, do not close this tab
      </p>
    </div>
  );
}

export default function AuthExchangePage() {
  return (
    <Suspense fallback={
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg)' }}>
        <div style={{ width: 40, height: 40, border: '3px solid rgba(200,169,81,0.15)', borderTopColor: 'var(--accent-primary)', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
        <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
      </div>
    }>
      <ExchangeHandler />
    </Suspense>
  );
}
