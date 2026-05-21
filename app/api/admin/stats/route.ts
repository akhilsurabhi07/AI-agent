import { NextRequest, NextResponse } from 'next/server';
import { supabase, createAdminClient } from '@/lib/supabase';

const ADMIN_EMAIL = 'harshavarun872@gmail.com';

export async function GET(req: NextRequest) {
  try {
    const authHeader = req.headers.get('authorization');
    if (!authHeader) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const token = authHeader.replace('Bearer ', '');
    const { data: { user }, error } = await supabase.auth.getUser(token);
    if (error || !user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    if (user.email !== ADMIN_EMAIL) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

    const admin = createAdminClient();

    // Total members
    const { count: totalMembers } = await admin
      .from('profiles')
      .select('*', { count: 'exact', head: true });

    // New today
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);
    const { count: newToday } = await admin
      .from('profiles')
      .select('*', { count: 'exact', head: true })
      .gte('created_at', todayStart.toISOString());

    // New this week
    const weekStart = new Date();
    weekStart.setDate(weekStart.getDate() - 7);
    const { count: newThisWeek } = await admin
      .from('profiles')
      .select('*', { count: 'exact', head: true })
      .gte('created_at', weekStart.toISOString());

    // Plan breakdown
    const { data: planData } = await admin
      .from('profiles')
      .select('plan');

    const planBreakdown = { free: 0, pro: 0, premium: 0 };
    (planData ?? []).forEach((p: any) => {
      const plan = p.plan ?? 'free';
      if (plan in planBreakdown) planBreakdown[plan as keyof typeof planBreakdown]++;
    });

    // Total resumes
    const { count: totalResumes } = await admin
      .from('resumes')
      .select('*', { count: 'exact', head: true });

    // Total payments (paid)
    const { data: payments } = await admin
      .from('payments')
      .select('amount, status')
      .eq('status', 'captured');

    const totalRevenue = (payments ?? []).reduce((sum: number, p: any) => sum + (p.amount ?? 0), 0);
    const totalPaidPayments = (payments ?? []).length;

    // Page views (graceful — table may not exist yet)
    let totalPageViews = 0;
    let todayPageViews = 0;
    try {
      const { count: pvTotal } = await admin
        .from('page_views')
        .select('*', { count: 'exact', head: true });
      totalPageViews = pvTotal ?? 0;

      const { count: pvToday } = await admin
        .from('page_views')
        .select('*', { count: 'exact', head: true })
        .gte('created_at', todayStart.toISOString());
      todayPageViews = pvToday ?? 0;
    } catch (_) {}

    // Recent signups (last 10)
    const { data: recentUsers } = await admin
      .from('profiles')
      .select('id, name, email, plan, created_at, ai_credits_used')
      .order('created_at', { ascending: false })
      .limit(10);

    return NextResponse.json({
      totalMembers: totalMembers ?? 0,
      newToday: newToday ?? 0,
      newThisWeek: newThisWeek ?? 0,
      planBreakdown,
      totalResumes: totalResumes ?? 0,
      totalRevenue,
      totalPaidPayments,
      totalPageViews,
      todayPageViews,
      recentUsers: recentUsers ?? [],
    });
  } catch (err) {
    console.error('[Admin Stats]', err);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}
