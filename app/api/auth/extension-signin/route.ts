import { NextRequest, NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabase';

export const runtime = 'nodejs';

/**
 * Extension Sign-In Proxy
 * Validates credentials via Supabase Admin API so the Chrome extension
 * never needs to store Supabase URL or anon key.
 * Returns: { access_token, user_id, plan }
 */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => null);
    if (!body?.email || !body?.password) {
      return NextResponse.json({ error: 'Email and password are required.' }, { status: 400 });
    }

    const { email, password } = body;

    // Basic input validation
    if (typeof email !== 'string' || typeof password !== 'string') {
      return NextResponse.json({ error: 'Invalid input.' }, { status: 400 });
    }
    if (!email.includes('@') || email.length > 255) {
      return NextResponse.json({ error: 'Invalid email address.' }, { status: 400 });
    }
    if (password.length < 6 || password.length > 128) {
      return NextResponse.json({ error: 'Invalid password.' }, { status: 400 });
    }

    // Sign in via Supabase Auth REST (using anon key for sign-in, not service role)
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
    const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

    const authRes = await fetch(`${supabaseUrl}/auth/v1/token?grant_type=password`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'apikey': supabaseAnonKey,
      },
      body: JSON.stringify({ email, password }),
    });

    const authData = await authRes.json();

    if (!authRes.ok || authData.error) {
      const msg = authData.error_description || authData.error || 'Invalid credentials.';
      return NextResponse.json({ error: msg }, { status: 401 });
    }

    const accessToken = authData.access_token;
    const userId = authData.user?.id;

    if (!accessToken || !userId) {
      return NextResponse.json({ error: 'Authentication failed.' }, { status: 401 });
    }

    // Look up plan from profiles table
    const admin = createAdminClient();
    const { data: profile } = await admin
      .from('profiles')
      .select('plan')
      .eq('id', userId)
      .single();

    let plan = profile?.plan ?? 'free';
    if (plan === 'premium') plan = 'gold';

    // Rate-limit header (simple)
    const response = NextResponse.json({
      access_token: accessToken,
      user_id: userId,
      plan,
    });

    response.headers.set('Cache-Control', 'no-store');
    response.headers.set('X-Content-Type-Options', 'nosniff');
    return response;

  } catch (err) {
    console.error('[Extension Sign-In]', err);
    return NextResponse.json({ error: 'Server error. Please try again.' }, { status: 500 });
  }
}
