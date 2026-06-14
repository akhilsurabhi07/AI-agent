import { NextRequest, NextResponse } from 'next/server';
import { generateBulletPoints, generateSummary, rewriteBullet } from '@/lib/groq';
import { checkAndIncrementCredits } from '@/lib/db';
import { supabase } from '@/lib/supabase';

export async function POST(req: NextRequest) {
  try {
    const authHeader = req.headers.get('authorization');
    if (!authHeader) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const token = authHeader.replace('Bearer ', '');
    const { data: { user }, error: authError } = await supabase.auth.getUser(token);
    if (authError || !user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const credits = await checkAndIncrementCredits(user.id, 1000);
    if (!credits.allowed) {
      return NextResponse.json(
        { error: 'AI token limit reached. Upgrade to Pro for unlimited usage.' },
        { status: 429 }
      );
    }

    const body = await req.json();
    const { action } = body as { action: string };

    let result: unknown;

    switch (action) {
      case 'bullets': {
        const { role, company, context } = body;
        if (!role || !company) return NextResponse.json({ error: 'role and company required' }, { status: 400 });
        result = await generateBulletPoints(role, company, context ?? '');
        break;
      }
      case 'summary': {
        const { name, role, skills, yearsOfExperience } = body;
        if (!name || !role) return NextResponse.json({ error: 'name and role required' }, { status: 400 });
        result = await generateSummary(name, role, skills ?? [], yearsOfExperience ?? 3);
        break;
      }
      case 'rewrite': {
        const { bullet, role } = body;
        if (!bullet) return NextResponse.json({ error: 'bullet required' }, { status: 400 });
        result = await rewriteBullet(bullet, role ?? 'professional');
        break;
      }
      default:
        return NextResponse.json({ error: `Unknown action: ${action}` }, { status: 400 });
    }

    return NextResponse.json({ success: true, result });
  } catch (err) {
    console.error('[AI Generate API]', err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Generation failed' },
      { status: 500 }
    );
  }
}
