import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';
import { prisma } from '@/lib/prisma';

const ADMIN_EMAIL = 'harshavarun872@gmail.com';

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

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

    const { status, adminNote } = await req.json();

    if (!['active', 'rejected'].includes(status)) {
      return NextResponse.json({ error: 'Invalid status. Must be active or rejected' }, { status: 400 });
    }

    // Find the domain request
    const domainRequest = await prisma.domainRequest.findUnique({
      where: { id },
    });

    if (!domainRequest) {
      return NextResponse.json({ error: 'Domain request not found' }, { status: 404 });
    }

    // Update Domain Request record
    const updatedRequest = await prisma.domainRequest.update({
      where: { id },
      data: {
        status,
        adminNote: adminNote || null,
      },
    });

    // Update associated Portfolio status and customDomain
    if (status === 'active') {
      await prisma.portfolio.update({
        where: { id: domainRequest.portfolioId },
        data: {
          domainStatus: 'active',
          customDomain: domainRequest.requestedDomain,
        },
      });
    } else {
      await prisma.portfolio.update({
        where: { id: domainRequest.portfolioId },
        data: {
          domainStatus: 'rejected',
          customDomain: null, // Clear if rejected
        },
      });
    }

    return NextResponse.json(updatedRequest);
  } catch (err: any) {
    console.error('[Admin Domain Patch Error]:', err);
    return NextResponse.json({ error: err.message || 'Server error' }, { status: 500 });
  }
}
