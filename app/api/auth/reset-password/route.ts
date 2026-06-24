import { NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabase';

export const runtime = 'nodejs';

export async function POST(req: Request) {
  try {
    const { email, otp, newPassword } = await req.json().catch(() => ({}));
    if (!email || !otp || !newPassword) {
      return NextResponse.json({ error: 'Email, reset code, and new password are required' }, { status: 400 });
    }

    if (newPassword.length < 6) {
      return NextResponse.json({ error: 'Password must be at least 6 characters long' }, { status: 400 });
    }

    const admin = createAdminClient();
    const formattedEmail = email.toLowerCase().trim();

    // 1. Fetch OTP record
    const { data: record, error: recordErr } = await admin
      .from('password_reset_otps')
      .select('*')
      .ilike('email', formattedEmail)
      .maybeSingle();

    if (recordErr) {
      console.error('[Reset Password] OTP fetch error:', recordErr);
      if (recordErr.code === '42P01') {
        return NextResponse.json({
          error: 'Database table "password_reset_otps" is missing. Please run the password reset migration SQL script (supabase-password-reset-migration.sql) in your Supabase SQL Editor.'
        }, { status: 500 });
      }
      return NextResponse.json({ error: 'Database error: ' + recordErr.message }, { status: 500 });
    }

    if (!record) {
      return NextResponse.json({ error: 'Invalid reset code or email address' }, { status: 400 });
    }

    // 2. Check if OTP is correct
    if (record.otp !== otp.trim()) {
      return NextResponse.json({ error: 'Incorrect reset code' }, { status: 400 });
    }

    // 3. Check expiration
    if (new Date() > new Date(record.expires_at)) {
      return NextResponse.json({ error: 'Reset code has expired. Please request a new one' }, { status: 400 });
    }

    // 4. Retrieve user ID from profiles table
    const { data: profile, error: profileErr } = await admin
      .from('profiles')
      .select('id')
      .ilike('email', formattedEmail)
      .maybeSingle();

    if (profileErr) {
      console.error('[Reset Password] Profile lookup error:', profileErr);
      return NextResponse.json({ error: 'Database error: ' + profileErr.message }, { status: 500 });
    }

    if (!profile) {
      return NextResponse.json({ error: 'Could not find profile for this user' }, { status: 404 });
    }

    // 5. Update user password in auth.users via admin client
    const { error: updateErr } = await admin.auth.admin.updateUserById(profile.id, {
      password: newPassword
    });

    if (updateErr) {
      console.error('[Reset Password] auth update error:', updateErr);
      return NextResponse.json({ error: updateErr.message || 'Failed to update password' }, { status: 500 });
    }

    // 6. Delete the OTP record so it cannot be used again
    await admin
      .from('password_reset_otps')
      .delete()
      .eq('email', formattedEmail);

    return NextResponse.json({ success: true, message: 'Password has been reset successfully' });
  } catch (err: any) {
    console.error('[Reset Password] Error:', err);
    return NextResponse.json({ error: err.message || 'Server error occurred' }, { status: 500 });
  }
}
