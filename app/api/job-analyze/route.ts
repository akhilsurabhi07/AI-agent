import { NextRequest, NextResponse } from 'next/server';
import { analyzeJobMatch } from '@/lib/groq';
import { saveJobAnalysis, checkAndIncrementCredits } from '@/lib/db';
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

    const { resumeText, jobDescription, resumeId } = await req.json() as {
      resumeText: string;
      jobDescription: string;
      resumeId?: string;
    };

    if (!resumeText || !jobDescription) {
      return NextResponse.json({ error: 'resumeText and jobDescription are required' }, { status: 400 });
    }

    const analysis = await analyzeJobMatch(resumeText, jobDescription);

    // Save to Supabase
    const saved = await saveJobAnalysis(user.id, {
      resumeId,
      jobDescription,
      jobTitle: analysis.jobTitle,
      company: analysis.company,
      matchPercent: analysis.matchPercent,
      matchedSkills: analysis.matchedSkills,
      missingSkills: analysis.missingSkills,
      suggestedEdits: analysis.suggestedEdits,
    });

    return NextResponse.json({ success: true, analysis, savedId: saved.id });
  } catch (err) {
    console.error('[Job Analyze API]', err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Analysis failed' },
      { status: 500 }
    );
  }
}
