import { NextRequest, NextResponse } from 'next/server';

// Pass all params to the client-side exchange page.
// Supabase uses PKCE by default: the code verifier lives in the browser's
// localStorage, so the code exchange MUST happen client-side.
export async function GET(req: NextRequest) {
  const { searchParams, origin } = new URL(req.url);
  const params = searchParams.toString();
  if (params) {
    return NextResponse.redirect(`${origin}/auth/exchange?${params}`);
  }
  return NextResponse.redirect(`${origin}/auth/login?error=oauth_failed`);
}
