import { NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabase';
import { sendOTPEmail } from '@/lib/email';

export const runtime = 'nodejs';

export async function POST(req: Request) {
  try {
    const { email } = await req.json().catch(() => ({}));
    if (!email || !email.includes('@')) {
      return NextResponse.json({ error: 'Please enter a valid email address' }, { status: 400 });
    }

    const admin = createAdminClient();
    
    // 1. Verify that user exists in profiles table
    const { data: profile, error: profileErr } = await admin
      .from('profiles')
      .select('email')
      .ilike('email', email.trim())
      .maybeSingle();

    if (profileErr) {
      console.error('[Forgot Password] Profile lookup error:', profileErr);
      if (profileErr.code === '42P01') {
        return NextResponse.json({ error: 'Database table "profiles" is missing. Please run the database schema migration in your Supabase SQL Editor.' }, { status: 500 });
      }
      return NextResponse.json({ error: 'Database error: ' + profileErr.message }, { status: 500 });
    }

    if (!profile) {
      return NextResponse.json({ error: 'No account found with this email address' }, { status: 404 });
    }

    // 2. Generate a random 6-digit OTP numeric string
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const expiresAt = new Date(Date.now() + 15 * 60 * 1000); // 15 mins expiry

    // 3. Upsert the OTP in password_reset_otps table
    const { error: upsertErr } = await admin
      .from('password_reset_otps')
      .upsert({
        email: profile.email,
        otp,
        expires_at: expiresAt.toISOString(),
        created_at: new Date().toISOString()
      }, { onConflict: 'email' });

    if (upsertErr) {
      console.error('[Forgot Password] OTP upsert error:', upsertErr);
      if (upsertErr.code === '42P01') {
        return NextResponse.json({
          error: 'Database table "password_reset_otps" is missing. Please run the password reset migration SQL script (supabase-password-reset-migration.sql) in your Supabase SQL Editor.'
        }, { status: 500 });
      }
      return NextResponse.json({ error: 'Failed to generate reset code: ' + upsertErr.message }, { status: 500 });
    }

    // 4. Send the OTP email
    await sendOTPEmail({ to: email.toLowerCase().trim(), otp });

    return NextResponse.json({ success: true, message: 'OTP sent to your email' });
  } catch (err: any) {
    console.error('[Forgot Password] Error:', err);
    return NextResponse.json({ error: err.message || 'Server error occurred' }, { status: 500 });
  }
}
