import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';
import { prisma } from '@/lib/prisma';

const ADMIN_EMAIL = 'harshavarun872@gmail.com';

export async function GET(req: NextRequest) {
  try {
    const authHeader = req.headers.get('authorization');
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const token = authHeader.replace('Bearer ', '');
    const adminSecret = process.env.ADMIN_SECRET;
    
    let authorized = false;

    // Check 1: Static Admin Secret
    if (adminSecret && token === adminSecret) {
      authorized = true;
    } else {
      // Check 2: Supabase session verification
      const { data: { user }, error } = await supabase.auth.getUser(token);
      if (!error && user && user.email === ADMIN_EMAIL) {
        authorized = true;
      }
    }

    if (!authorized) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const requests = await prisma.domainRequest.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        portfolio: {
          select: {
            slug: true,
          },
        },
      },
    });

    return NextResponse.json(requests);
  } catch (err: any) {
    console.error('[Admin Domain GET List Error]:', err);
    return NextResponse.json({ error: err.message || 'Server error' }, { status: 500 });
  }
}
