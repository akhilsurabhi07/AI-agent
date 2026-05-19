import { NextRequest, NextResponse } from 'next/server';
import { getResumes, createResume } from '@/lib/db';
import { supabase, createAdminClient } from '@/lib/supabase';

// GET /api/resume — list all resumes for current user
export async function GET(req: NextRequest) {
  try {
    const authHeader = req.headers.get('authorization');
    if (!authHeader) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const token = authHeader.replace('Bearer ', '');
    const { data: { user }, error } = await supabase.auth.getUser(token);
    if (error || !user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const resumes = await getResumes(user.id);
    return NextResponse.json({ resumes });
  } catch (err) {
    return NextResponse.json({ error: 'Failed to fetch resumes' }, { status: 500 });
  }
}

// POST /api/resume — create a new resume
export async function POST(req: NextRequest) {
  try {
    const authHeader = req.headers.get('authorization');
    if (!authHeader) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const token = authHeader.replace('Bearer ', '');
    const { data: { user }, error } = await supabase.auth.getUser(token);
    if (error || !user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    // Enforce resume limits per plan
    const admin = createAdminClient();
    const { data: profile } = await admin
      .from('profiles')
      .select('plan')
      .eq('id', user.id)
      .single();

    const plan = profile?.plan ?? 'free';

    if (plan === 'free') {
      const existing = await getResumes(user.id);
      if (existing.length >= 1) {
        return NextResponse.json({
          error: 'Free plan allows only 1 resume. Upgrade to Pro or Premium to create unlimited resumes.',
          limitReached: true,
          plan: 'free',
        }, { status: 403 });
      }
    }

    const { title, template } = await req.json();
    const resume = await createResume(user.id, title ?? 'Untitled Resume', template ?? 'modern');

    return NextResponse.json({ resume }, { status: 201 });
  } catch (err) {
    return NextResponse.json({ error: 'Failed to create resume' }, { status: 500 });
  }
}
