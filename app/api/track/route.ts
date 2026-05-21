import { NextRequest, NextResponse } from 'next/server';
import { createAdminClient, supabase } from '@/lib/supabase';

export async function POST(req: NextRequest) {
  try {
    const { path } = await req.json();
    if (!path) return NextResponse.json({ ok: true });

    const admin = createAdminClient();

    // Try to get logged-in user (optional)
    let userId: string | null = null;
    const authHeader = req.headers.get('authorization');
    if (authHeader) {
      const token = authHeader.replace('Bearer ', '');
      const { data: { user } } = await supabase.auth.getUser(token);
      userId = user?.id ?? null;
    }

    await admin.from('page_views').insert({
      path,
      user_id: userId,
      user_agent: req.headers.get('user-agent') ?? null,
      referer: req.headers.get('referer') ?? null,
    });

    return NextResponse.json({ ok: true });
  } catch (_) {
    // Silently fail — tracking should never break the app
    return NextResponse.json({ ok: true });
  }
}
