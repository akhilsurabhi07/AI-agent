import { NextRequest, NextResponse } from 'next/server';

// GET /auth/callback
// Razorpay and Supabase OAuth both redirect here after login.
// Supabase PKCE: the `code` must be exchanged client-side (localStorage has the verifier).
// So we just forward all params to the /auth/exchange client page.
export async function GET(req: NextRequest) {
  const { searchParams, origin } = new URL(req.url);

  // If there's an error param from Supabase/OAuth, redirect to login with the error
  const error = searchParams.get('error');
  const errorDescription = searchParams.get('error_description');
  if (error) {
    console.error('[AuthCallback] OAuth error:', error, errorDescription);
    const msg = encodeURIComponent(errorDescription || error || 'oauth_failed');
    return NextResponse.redirect(`${origin}/auth/login?error=${msg}`);
  }

  const params = searchParams.toString();
  if (params) {
    return NextResponse.redirect(`${origin}/auth/exchange?${params}`);
  }

  return NextResponse.redirect(`${origin}/auth/login?error=oauth_failed`);
}
