import { NextRequest, NextResponse } from 'next/server';
import { generateColdEmail } from '@/lib/groq';
import { checkAndIncrementCredits } from '@/lib/db';
import { supabase, createAdminClient } from '@/lib/supabase';

export async function POST(req: NextRequest) {
  try {
    // 1. Authenticate user
    const authHeader = req.headers.get('authorization');
    if (!authHeader) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const token = authHeader.replace('Bearer ', '');
    const { data: { user }, error: authError } = await supabase.auth.getUser(token);
    if (authError || !user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    // 2. Verify subscription plan (Pro or Premium required)
    const admin = createAdminClient();
    const { data: profile, error: profileErr } = await admin
      .from('profiles')
      .select('plan')
      .eq('id', user.id)
      .single();

    if (profileErr || !profile) {
      return NextResponse.json({ error: 'User profile not found' }, { status: 404 });
    }

    if (!['pro', 'premium'].includes(profile.plan)) {
      return NextResponse.json(
        { error: 'Upgrade to Pro or Premium to generate cold emails.' },
        { status: 403 }
      );
    }

    // 3. Check and increment credits (1000 tokens per cold email)
    const credits = await checkAndIncrementCredits(user.id, 1000);
    if (!credits.allowed) {
      return NextResponse.json(
        { error: 'AI token limit reached. Top up your tokens to continue.' },
        { status: 429 }
      );
    }

    // 4. Parse request body
    const body = await req.json();
    const { hrName, companyName, domain, experience, tone, highlightProject } = body as {
      hrName: string;
      companyName: string;
      domain: string;
      experience: string;
      tone: string;
      highlightProject: string;
    };

    if (!hrName || !companyName || !domain) {
      return NextResponse.json({ error: 'hrName, companyName, and domain are required' }, { status: 400 });
    }

    // 5. Generate cold email via Groq AI
    const email = await generateColdEmail(
      hrName,
      companyName,
      domain,
      experience || 'Fresher',
      tone || 'Professional',
      highlightProject || ''
    );

    return NextResponse.json({ success: true, email });
  } catch (err) {
    console.error('[Cold Email API Error]', err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to generate cold email' },
      { status: 500 }
    );
  }
}
