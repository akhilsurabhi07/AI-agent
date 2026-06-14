import { NextRequest, NextResponse } from 'next/server';
import { analyzeATS } from '@/lib/groq';
import { saveATSAnalysis, checkAndIncrementCredits } from '@/lib/db';
import { supabase } from '@/lib/supabase';
import { extractTextFromFile, MAX_FILE_SIZE_BYTES } from '@/lib/resumeParser';

async function getUser(req: NextRequest) {
  const token = req.headers.get('authorization')?.replace('Bearer ', '');
  if (!token) return null;
  const { data: { user }, error } = await supabase.auth.getUser(token);
  return error ? null : user;
}

export async function POST(req: NextRequest) {
  try {
    // ── Auth ──────────────────────────────────────────────────────────────────
    const user = await getUser(req);
    if (!user) {
      return NextResponse.json(
        { error: 'Please log in to analyze your resume.' },
        { status: 401 }
      );
    }

    // ── Credits — ATS analysis costs 5000 tokens (free users get 2 uses from 10000 tokens) ──
    const credits = await checkAndIncrementCredits(user.id, 5000);
    if (!credits.allowed) {
      return NextResponse.json(
        {
          error: 'You have used all your ATS analysis tokens. Upgrade to Pro for more analyses.',
          creditLimit: true,
        },
        { status: 429 }
      );
    }

    // ── Parse request ─────────────────────────────────────────────────────────
    let resumeText = '';
    let resumeId: string | undefined;
    let jobDesc: string | undefined;
    let fileName: string | undefined;

    const ct = req.headers.get('content-type') ?? '';

    if (ct.includes('multipart/form-data')) {
      const form = await req.formData();
      const file = form.get('file') as File | null;

      if (!file) {
        return NextResponse.json(
          { error: 'No file received. Please select a file and try again.' },
          { status: 400 }
        );
      }

      if (file.size > MAX_FILE_SIZE_BYTES) {
        return NextResponse.json(
          { error: `File is too large (${(file.size / 1024 / 1024).toFixed(1)} MB). Maximum allowed size is 5 MB.` },
          { status: 400 }
        );
      }

      if (file.size < 100) {
        return NextResponse.json(
          { error: 'This file appears to be empty. Please upload a valid resume file.' },
          { status: 400 }
        );
      }

      fileName = file.name;

      try {
        console.log(`[ATS] Extracting text from ${file.name} (${file.size} bytes)...`);
        resumeText = await extractTextFromFile(file);
        console.log(`[ATS] Successfully extracted ${resumeText.length} characters.`);
      } catch (parseErr) {
        console.error('[ATS] Parse error:', parseErr);
        const msg = parseErr instanceof Error
          ? parseErr.message
          : 'Could not read the file. Please try a different format.';
        return NextResponse.json({ error: msg }, { status: 400 });
      }

      resumeId = (form.get('resumeId') as string) || undefined;
      jobDesc = (form.get('jobDescription') as string) || undefined;

    } else {
      // JSON / paste-text path
      let body: any;
      try {
        body = await req.json();
      } catch {
        return NextResponse.json({ error: 'Invalid request format.' }, { status: 400 });
      }

      resumeText = (body.resumeText ?? '').trim();
      resumeId = body.resumeId;
      jobDesc = body.jobDescription;
    }

    // ── Validate extracted text ───────────────────────────────────────────────
    if (!resumeText || resumeText.trim().length < 50) {
      console.warn('[ATS] Extracted text too short:', (resumeText ?? '').length);
      return NextResponse.json(
        {
          error:
            'Resume text is too short to analyze. ' +
            'If you uploaded a PDF, try the "Paste Text" option instead — ' +
            'open the PDF, select all text (Ctrl+A), copy, then paste it here.',
        },
        { status: 400 }
      );
    }

    // ── Groq AI analysis ─────────────────────────────────────────────────────
    let analysis;
    try {
      analysis = await analyzeATS(resumeText, jobDesc || undefined);
    } catch (aiErr) {
      console.error('[ATS] Groq error:', aiErr);
      return NextResponse.json(
        { error: 'AI analysis failed. Please try again in a moment.' },
        { status: 500 }
      );
    }

    // ── Save to Supabase (non-fatal) ──────────────────────────────────────────
    let savedId: string | undefined;
    if (resumeId) {
      try {
        const row = await saveATSAnalysis(resumeId, user.id, {
          score: analysis.score,
          breakdown: analysis.breakdown,
          missingKeywords: analysis.missingKeywords,
          weakBullets: analysis.weakBullets,
          formattingIssues: analysis.formattingIssues,
          suggestions: analysis.suggestions,
          strengths: analysis.strengths,
          jobDescription: jobDesc,
        });
        savedId = row?.id;
      } catch (dbErr) {
        console.error('[ATS] DB save error:', dbErr);
      }
    }

    return NextResponse.json({
      success: true,
      analysis,
      savedId,
      fileName,
      textLength: resumeText.length,
      creditsRemaining: credits.limit - credits.used,
    });

  } catch (err) {
    console.error('[ATS API] Unhandled error:', err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Something went wrong. Please try again.' },
      { status: 500 }
    );
  }
}