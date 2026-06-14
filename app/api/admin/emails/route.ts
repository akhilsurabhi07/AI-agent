import { NextRequest, NextResponse } from 'next/server';
import { supabase, createAdminClient } from '@/lib/supabase';
import { sendBatchEmails } from '@/lib/resend';
import { EMAIL_TEMPLATES } from '@/lib/email-templates';

const ADMIN_EMAIL = 'harshavarun872@gmail.com';

// ── GET /api/admin/emails — Campaign history ─────────────────────────────────
export async function GET(req: NextRequest) {
  try {
    const authHeader = req.headers.get('authorization');
    if (!authHeader) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const token = authHeader.replace('Bearer ', '');
    const { data: { user }, error } = await supabase.auth.getUser(token);
    if (error || !user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    if (user.email !== ADMIN_EMAIL) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

    const admin = createAdminClient();

    // Try to fetch campaign history — handle table not existing gracefully
    let campaigns: any[] = [];
    let totalSent = 0;
    let todayCount = 0;

    try {
      const { data, error: dbErr } = await admin
        .from('email_campaigns')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(50);

      if (!dbErr && data) {
        campaigns = data;
        totalSent = data.reduce((sum: number, c: any) => sum + (c.sent_count ?? 0), 0);

        const todayStart = new Date();
        todayStart.setHours(0, 0, 0, 0);
        todayCount = data.filter(
          (c: any) => new Date(c.created_at) >= todayStart,
        ).length;
      }
    } catch {
      // Table doesn't exist — return empty
    }

    return NextResponse.json({
      campaigns,
      stats: {
        totalCampaigns: campaigns.length,
        totalSent,
        todayCount,
      },
    });
  } catch (err) {
    console.error('[Admin Emails GET]', err);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}

// ── POST /api/admin/emails — Send campaign ───────────────────────────────────
export async function POST(req: NextRequest) {
  try {
    const authHeader = req.headers.get('authorization');
    if (!authHeader) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const token = authHeader.replace('Bearer ', '');
    const { data: { user }, error } = await supabase.auth.getUser(token);
    if (error || !user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    if (user.email !== ADMIN_EMAIL) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

    const { subject, body, audience, templateId } = await req.json();
    if (!subject || !body) {
      return NextResponse.json({ error: 'Subject and body are required' }, { status: 400 });
    }

    const admin = createAdminClient();

    // Fetch user profiles filtered by audience
    let query = admin.from('profiles').select('email, name');
    if (audience === 'free') query = query.eq('plan', 'free');
    else if (audience === 'pro') query = query.eq('plan', 'pro');
    else if (audience === 'premium') query = query.eq('plan', 'premium');
    // 'all' = no filter

    const { data: profiles, error: profErr } = await query;
    if (profErr) throw profErr;
    if (!profiles || profiles.length === 0) {
      return NextResponse.json({ error: 'No users found for selected audience' }, { status: 400 });
    }

    // Send emails with personalized {{name}} replacement
    const recipients = profiles.map((p: any) => p.email).filter(Boolean);
    const nameMap: Record<string, string> = {};
    profiles.forEach((p: any) => {
      if (p.email) nameMap[p.email] = p.name || 'there';
    });

    // For batch sending we send the same body — replace {{name}} per recipient
    // Resend batch API sends same HTML to all, so we need to send individually for personalization
    let totalSent = 0;
    const errors: string[] = [];

    // If body contains {{name}}, we need per-user personalization
    const needsPersonalization = body.includes('{{name}}');

    if (needsPersonalization) {
      // Send in chunks of 50 with individual personalization
      const chunkSize = 50;
      for (let i = 0; i < recipients.length; i += chunkSize) {
        const chunk = recipients.slice(i, i + chunkSize);
        try {
          const { Resend } = await import('resend');
          const resend = new Resend(process.env.RESEND_API_KEY!);
          const from = process.env.RESEND_FROM_EMAIL || 'onboarding@resend.dev';
          const batch = chunk.map((email: string) => ({
            from,
            to: email,
            subject,
            html: body.replace(/\{\{name\}\}/g, nameMap[email] || 'there'),
          }));
          const { data, error: batchErr } = await resend.batch.send(batch);
          if (batchErr) {
            errors.push(batchErr.message);
          } else {
            totalSent += data?.data?.length ?? chunk.length;
          }
        } catch (err: any) {
          errors.push(err.message);
        }
      }
    } else {
      const result = await sendBatchEmails(recipients, subject, body);
      totalSent = result.sent;
      errors.push(...result.errors);
    }

    // Try to log campaign to DB (don't fail if table doesn't exist)
    try {
      await admin.from('email_campaigns').insert({
        subject,
        audience,
        template_id: templateId || null,
        sent_count: totalSent,
        status: errors.length > 0 ? 'partial' : 'sent',
        sent_by: user.email,
        created_at: new Date().toISOString(),
      });
    } catch {
      // Table may not exist — that's okay
    }

    return NextResponse.json({
      sent: totalSent,
      status: errors.length > 0 ? 'partial' : 'sent',
      errors: errors.length > 0 ? errors : undefined,
    });
  } catch (err: any) {
    console.error('[Admin Emails POST]', err);
    return NextResponse.json({ error: err.message ?? 'Server error' }, { status: 500 });
  }
}
