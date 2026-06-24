import { NextRequest, NextResponse } from 'next/server';
import { supabase, createAdminClient } from '@/lib/supabase';

const ADMIN_EMAIL = 'admin@reshire.in';

async function checkAdmin(req: NextRequest) {
  const authHeader = req.headers.get('authorization');
  if (!authHeader) return null;

  const token = authHeader.replace('Bearer ', '');
  const { data: { user }, error } = await supabase.auth.getUser(token);
  if (error || !user) return null;
  if (user.email !== ADMIN_EMAIL) return null;

  return user;
}

export async function GET(req: NextRequest) {
  try {
    const isAdmin = await checkAdmin(req);
    if (!isAdmin) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const admin = createAdminClient();
    const { data: jobs, error } = await admin
      .from('admin_jobs')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw error;

    return NextResponse.json({ jobs });
  } catch (err) {
    console.error('[Admin Jobs GET]', err);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const isAdmin = await checkAdmin(req);
    if (!isAdmin) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await req.json().catch(() => null);
    if (!body) return NextResponse.json({ error: 'Invalid body' }, { status: 400 });

    const { title, company, location, description, tech_stack, apply_url, source, plan_required } = body;

    if (!title || !company || !location || !description || !tech_stack || !apply_url || !source) {
      return NextResponse.json({ error: 'All fields are required' }, { status: 400 });
    }

    if (!['linkedin', 'naukri', 'other'].includes(source)) {
      return NextResponse.json({ error: 'Invalid source. Must be linkedin, naukri, or other' }, { status: 400 });
    }

    // Validate plan_required — default to 'pro' if not provided/invalid
    const validPlan = ['pro', 'gold'].includes(plan_required) ? plan_required : 'pro';

    const admin = createAdminClient();
    const { data, error } = await admin
      .from('admin_jobs')
      .insert([
        {
          title,
          company,
          location,
          description,
          tech_stack,
          apply_url,
          source,
          plan_required: validPlan,
        }
      ])
      .select();

    if (error) throw error;

    return NextResponse.json({ success: true, job: data?.[0] });
  } catch (err) {
    console.error('[Admin Jobs POST]', err);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const isAdmin = await checkAdmin(req);
    if (!isAdmin) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const url = new URL(req.url);
    const id = url.searchParams.get('id');

    if (!id) {
      return NextResponse.json({ error: 'Missing job ID' }, { status: 400 });
    }

    const admin = createAdminClient();
    const { error } = await admin
      .from('admin_jobs')
      .delete()
      .eq('id', id);

    if (error) throw error;

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error('[Admin Jobs DELETE]', err);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}
