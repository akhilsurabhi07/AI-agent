'use client';
import { useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { supabase } from '@/lib/supabase';

function ExchangeHandler() {
  const router = useRouter();
  const searchParams = useSearchParams();

  useEffect(() => {
    async function exchange() {
      const code = searchParams.get('code');
      const tokenHash = searchParams.get('token_hash');
      const type = searchParams.get('type') as 'signup' | 'email' | 'recovery' | 'invite' | null;
      const next = searchParams.get('next') ?? '/dashboard';

      try {
        if (code) {
          const { error } = await supabase.auth.exchangeCodeForSession(code);
          if (!error) {
            router.replace(next);
            return;
          }
        } else if (tokenHash && type) {
          const { error } = await supabase.auth.verifyOtp({ token_hash: tokenHash, type });
          if (!error) {
            router.replace(next);
            return;
          }
        }
      } catch {
        // fall through to error redirect
      }
      router.replace('/auth/login?error=oauth_failed');
    }
    exchange();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#efece7' }}>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      <div style={{ textAlign: 'center' }}>
        <div style={{
          width: 40, height: 40,
          border: '3px solid rgba(91,82,232,0.2)',
          borderTopColor: '#5b52e8',
          borderRadius: '50%',
          animation: 'spin 0.8s linear infinite',
          margin: '0 auto 16px',
        }} />
        <p style={{ fontFamily: 'DM Sans, sans-serif', fontSize: 15, color: '#57534e', margin: 0 }}>
          Signing you in…
        </p>
      </div>
    </div>
  );
}

export default function AuthExchangePage() {
  return (
    <Suspense fallback={
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#efece7' }}>
        <p style={{ fontFamily: 'DM Sans, sans-serif', color: '#57534e' }}>Loading…</p>
      </div>
    }>
      <ExchangeHandler />
    </Suspense>
  );
}
