import { NextRequest, NextResponse } from 'next/server';
import { supabase, createAdminClient } from '@/lib/supabase';
import { PLAN_LIMITS } from '@/lib/db';

const ADMIN_EMAIL = 'harshavarun872@gmail.com';

async function checkAdmin(req: NextRequest) {
  const token = (req.headers.get('authorization') ?? '').replace('Bearer ', '');
  if (!token) return null;
  const { data: { user }, error } = await supabase.auth.getUser(token);
  if (error || !user || user.email !== ADMIN_EMAIL) return null;
  return user;
}

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const admin_user = await checkAdmin(req);
    if (!admin_user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const admin = createAdminClient();

    // Profile
    const { data: profile, error: profileError } = await admin
      .from('profiles')
      .select('*')
      .eq('id', id)
      .single();
    if (profileError || !profile) return NextResponse.json({ error: 'User not found' }, { status: 404 });

    // Resumes
    const { data: resumes } = await admin
      .from('resumes')
      .select('id, title, template, status, ats_score, updated_at, created_at')
      .eq('user_id', id)
      .order('updated_at', { ascending: false });

    // Payments
    const { data: payments } = await admin
      .from('payments')
      .select('id, plan, amount, status, created_at, razorpay_payment_id, razorpay_order_id')
      .eq('user_id', id)
      .order('created_at', { ascending: false });

    // ATS analyses count
    const { count: atsCount } = await admin
      .from('ats_analyses')
      .select('*', { count: 'exact', head: true })
      .eq('user_id', id);

    // Chat sessions count
    const { count: chatCount } = await admin
      .from('chat_sessions')
      .select('*', { count: 'exact', head: true })
      .eq('user_id', id);

    return NextResponse.json({
      profile,
      resumes: resumes ?? [],
      payments: payments ?? [],
      atsCount: atsCount ?? 0,
      chatCount: chatCount ?? 0,
    });
  } catch (err) {
    console.error('[Admin User Detail GET]', err);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}

// ── Manual plan upgrade by admin ──────────────────────────────────────────────
export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const admin_user = await checkAdmin(req);
    if (!admin_user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await req.json();
    const { plan } = body as { plan: string };

    if (!['free', 'pro', 'premium'].includes(plan)) {
      return NextResponse.json({ error: 'Invalid plan' }, { status: 400 });
    }

    const admin    = createAdminClient();
    const newLimit = PLAN_LIMITS[plan] ?? 10000;

    const { error: updateErr } = await admin
      .from('profiles')
      .update({
        plan,
        ai_credits_used:  0,
        ai_credits_limit: newLimit,
      })
      .eq('id', id);

    if (updateErr) {
      console.error('[Admin PATCH] Plan update failed:', updateErr);
      return NextResponse.json({ error: 'Failed to update plan' }, { status: 500 });
    }

    console.log(`[Admin] ${admin_user.email} manually set user ${id} → plan: ${plan}`);

    return NextResponse.json({
      success: true,
      message: `Plan updated to ${plan} (${newLimit.toLocaleString()} tokens allocated)`,
    });
  } catch (err) {
    console.error('[Admin User Detail PATCH]', err);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}
