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

    // Capture geographic + device data from Vercel edge headers
    const ip =
      req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ??
      req.headers.get('x-real-ip') ??
      null;

    const country     = req.headers.get('x-vercel-ip-country') ?? null;
    const city        = req.headers.get('x-vercel-ip-city') ?? null;
    const countryRegion = req.headers.get('x-vercel-ip-country-region') ?? null;
    const userAgent   = req.headers.get('user-agent') ?? null;
    const referer     = req.headers.get('referer') ?? null;

    // Parse simple device type from user-agent
    let device = 'Desktop';
    if (userAgent) {
      if (/Mobile|Android|iPhone|iPad/i.test(userAgent)) device = 'Mobile';
      else if (/Tablet|iPad/i.test(userAgent)) device = 'Tablet';
    }

    // Parse browser name
    let browser = 'Unknown';
    if (userAgent) {
      if (/Edg\//i.test(userAgent)) browser = 'Edge';
      else if (/Chrome/i.test(userAgent)) browser = 'Chrome';
      else if (/Firefox/i.test(userAgent)) browser = 'Firefox';
      else if (/Safari/i.test(userAgent)) browser = 'Safari';
      else if (/OPR|Opera/i.test(userAgent)) browser = 'Opera';
    }

    await admin.from('page_views').insert({
      path,
      user_id:        userId,
      user_agent:     userAgent,
      referer,
      ip,
      country,
      city,
      country_region: countryRegion,
      device,
      browser,
    });

    return NextResponse.json({ ok: true });
  } catch (_) {
    // Silently fail — tracking should never break the app
    return NextResponse.json({ ok: true });
  }
}
