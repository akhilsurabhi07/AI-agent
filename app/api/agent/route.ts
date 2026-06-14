import { NextRequest, NextResponse } from 'next/server';
import { runJobSearchAgent } from '@/lib/groq';
import { checkAndIncrementCredits } from '@/lib/db';
import { supabase } from '@/lib/supabase';
import { extractTextFromFile } from '@/lib/resumeParser';

export const runtime = 'nodejs';
export const maxDuration = 60;

export async function POST(req: NextRequest) {
  try {
    const authHeader = req.headers.get('authorization');
    if (!authHeader) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const token = authHeader.replace('Bearer ', '');
    const { data: { user }, error: authError } = await supabase.auth.getUser(token);
    if (authError || !user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    // Credit check — Job Agent costs 10000 tokens (free users get 1 use from 10000 tokens)
    const credits = await checkAndIncrementCredits(user.id, 10000);
    if (!credits.allowed) {
      return NextResponse.json(
        {
          error: 'You have used your Job Agent credit. Upgrade to Pro for more searches.',
          creditLimit: true,
        },
        { status: 429 }
      );
    }

    const contentType = req.headers.get('content-type') ?? '';
    let resumeText = '';

    if (contentType.includes('multipart/form-data')) {
      const fd = await req.formData();
      const file = fd.get('file') as File | null;
      const pastedText = fd.get('resumeText') as string | null;
      if (file) {
        resumeText = await extractTextFromFile(file);
      } else if (pastedText) {
        resumeText = pastedText;
      }
    } else {
      const body = await req.json();
      resumeText = body.resumeText ?? '';
    }

    if (!resumeText || resumeText.trim().length < 50) {
      return NextResponse.json({ error: 'Please provide your resume text (minimum 50 characters).' }, { status: 400 });
    }

    const result = await runJobSearchAgent(resumeText);
    return NextResponse.json({
      success: true,
      result,
      creditsRemaining: credits.limit - credits.used,
    });
  } catch (err) {
    console.error('[Agent API]', err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Agent failed. Please try again.' },
      { status: 500 }
    );
  }
}
