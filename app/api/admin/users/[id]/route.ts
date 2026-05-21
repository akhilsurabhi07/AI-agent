import { NextRequest, NextResponse } from 'next/server';
import { supabase, createAdminClient } from '@/lib/supabase';

const ADMIN_EMAIL = 'harshavarun872@gmail.com';

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const authHeader = req.headers.get('authorization');
    if (!authHeader) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const token = authHeader.replace('Bearer ', '');
    const { data: { user }, error } = await supabase.auth.getUser(token);
    if (error || !user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    if (user.email !== ADMIN_EMAIL) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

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
    console.error('[Admin User Detail]', err);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}
