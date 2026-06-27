import { NextRequest, NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabase';
import { readFileSync, existsSync } from 'fs';
import { join } from 'path';

export const runtime = 'nodejs';

export async function GET(req: NextRequest) {
  try {
    // Verify auth token
    const authHeader = req.headers.get('authorization');
    const cookieToken = req.cookies.get('sb-access-token')?.value;
    const rawToken = authHeader?.replace('Bearer ', '') || cookieToken || '';

    if (!rawToken) {
      return NextResponse.json({ error: 'Authentication required. Please sign in.' }, { status: 401 });
    }

    const admin = createAdminClient();
    const { data: { user }, error } = await admin.auth.getUser(rawToken);

    if (error || !user) {
      return NextResponse.json({ error: 'Invalid session. Please sign in again.' }, { status: 401 });
    }

    // Verify Gold plan
    const { data: profile } = await admin
      .from('profiles')
      .select('plan')
      .eq('id', user.id)
      .single();

    const userPlan = profile?.plan ?? 'free';
    const isGold = userPlan === 'gold' || userPlan === 'premium';

    if (!isGold) {
      return NextResponse.json({
        error: 'Gold membership required to download the Chrome Extension.',
        currentPlan: userPlan,
        upgradeUrl: '/dashboard/settings',
      }, { status: 403 });
    }

    // Serve the extension CRX (Chrome Extension)
    const crxPath = join(process.cwd(), 'public', 'downloads', 'reshire-chrome-agent.crx');
    // Fallback to ZIP if CRX not present
    const zipPath = join(process.cwd(), 'public', 'downloads', 'reshire-chrome-agent.zip');
    const useCrx  = existsSync(crxPath);
    const filePath = useCrx ? crxPath : zipPath;
    let fileBuffer: Buffer;
    try {
      fileBuffer = readFileSync(filePath);
    } catch {
      return NextResponse.json({ error: 'Extension file not found. Please contact support.' }, { status: 404 });
    }

    // Log the download for analytics (non-blocking, fire-and-forget)
    void (async () => {
      try {
        await admin.from('profiles')
          .update({ last_extension_download: new Date().toISOString() })
          .eq('id', user.id);
      } catch { /* non-critical */ }
    })();

    // Return file with security headers
    const uint8 = new Uint8Array(fileBuffer);
    return new NextResponse(uint8, {
      status: 200,
      headers: {
        'Content-Type': useCrx ? 'application/x-chrome-extension' : 'application/zip',
        'Content-Disposition': useCrx
          ? 'attachment; filename="reshire-chrome-agent.crx"'
          : 'attachment; filename="reshire-chrome-agent.zip"',
        'Content-Length': fileBuffer.length.toString(),
        'Cache-Control': 'no-store, no-cache, must-revalidate',
        'X-Content-Type-Options': 'nosniff',
        'X-Frame-Options': 'DENY',
      },
    });
  } catch (err) {
    console.error('[Extension Download]', err);
    return NextResponse.json({ error: 'Server error. Please try again.' }, { status: 500 });
  }
}
