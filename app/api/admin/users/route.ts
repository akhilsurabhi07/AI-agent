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

    const url = new URL(req.url);
    const search = url.searchParams.get('search') ?? '';
    const plan = url.searchParams.get('plan') ?? '';
    const page = parseInt(url.searchParams.get('page') ?? '1', 10);
    const limit = 20;
    const offset = (page - 1) * limit;

    let query = admin
      .from('profiles')
      .select('id, name, email, plan, created_at, ai_credits_used, ai_credits_limit, avatar_url', { count: 'exact' })
      .order('created_at', { ascending: false })
      .range(offset, offset + limit - 1);

    if (plan) query = query.eq('plan', plan);
    if (search) query = query.or(`name.ilike.%${search}%,email.ilike.%${search}%`);

    const { data: users, count, error: usersError } = await query;
    if (usersError) throw usersError;

    // Get resume counts per user
    const userIds = (users ?? []).map((u: any) => u.id);
    const { data: resumeCounts } = await admin
      .from('resumes')
      .select('user_id')
      .in('user_id', userIds);

    const countMap: Record<string, number> = {};
    (resumeCounts ?? []).forEach((r: any) => {
      countMap[r.user_id] = (countMap[r.user_id] ?? 0) + 1;
    });

    const enriched = (users ?? []).map((u: any) => ({
      ...u,
      resume_count: countMap[u.id] ?? 0,
    }));

    return NextResponse.json({
      users: enriched,
      total: count ?? 0,
      page,
      pages: Math.ceil((count ?? 0) / limit),
    });
  } catch (err) {
    console.error('[Admin Users]', err);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}
