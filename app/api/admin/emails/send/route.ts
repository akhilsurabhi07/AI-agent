import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';
import { sendEmail } from '@/lib/resend';

const ADMIN_EMAIL = 'harshavarun872@gmail.com';

// ── POST /api/admin/emails/send — Test send (to admin only) ──────────────────
export async function POST(req: NextRequest) {
  try {
    const authHeader = req.headers.get('authorization');
    if (!authHeader) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const token = authHeader.replace('Bearer ', '');
    const { data: { user }, error } = await supabase.auth.getUser(token);
    if (error || !user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    if (user.email !== ADMIN_EMAIL) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

    const { subject, body } = await req.json();
    if (!subject || !body) {
      return NextResponse.json({ error: 'Subject and body are required' }, { status: 400 });
    }

    // Replace {{name}} with admin name for test
    const personalizedBody = body.replace(/\{\{name\}\}/g, 'Admin');

    const result = await sendEmail(ADMIN_EMAIL, `[TEST] ${subject}`, personalizedBody);

    if (result.error) {
      return NextResponse.json({ error: result.error }, { status: 500 });
    }

    return NextResponse.json({ sent: 1, status: 'sent', id: result.id });
  } catch (err: any) {
    console.error('[Admin Emails Send]', err);
    return NextResponse.json({ error: err.message ?? 'Server error' }, { status: 500 });
  }
}
