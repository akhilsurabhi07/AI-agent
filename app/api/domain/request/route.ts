import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

const DOMAIN_REGEX = /^[a-z0-9][a-z0-9\-]{1,61}[a-z0-9]\.[a-z]{2,}$/i;

// ── GET /api/domain/request — Fetch active request status ───────────────────
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const portfolioId = searchParams.get('portfolioId');

    if (!portfolioId) {
      return NextResponse.json({ error: 'portfolioId parameter is required' }, { status: 400 });
    }

    const domainRequest = await prisma.domainRequest.findFirst({
      where: { portfolioId },
      orderBy: { createdAt: 'desc' },
    });

    if (!domainRequest) {
      return NextResponse.json({ status: 'none' });
    }

    return NextResponse.json(domainRequest);
  } catch (err: any) {
    console.error('[Domain Request GET Error]:', err);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}

// ── POST /api/domain/request — Submit a custom domain request ──────────────
export async function POST(req: NextRequest) {
  try {
    const { portfolioId, requestedDomain, userId } = await req.json();

    if (!portfolioId || !requestedDomain || !userId) {
      return NextResponse.json({ error: 'portfolioId, requestedDomain, and userId are required' }, { status: 400 });
    }

    // Validate domain format
    if (!DOMAIN_REGEX.test(requestedDomain)) {
      return NextResponse.json({ error: 'Invalid domain name format. Example: mydomain.com' }, { status: 400 });
    }

    const portfolio = await prisma.portfolio.findUnique({
      where: { id: portfolioId },
    });

    if (!portfolio) {
      return NextResponse.json({ error: 'Portfolio not found' }, { status: 404 });
    }

    // Create a new domain request
    const request = await prisma.domainRequest.create({
      data: {
        userId,
        portfolioId,
        requestedDomain: requestedDomain.toLowerCase().trim(),
        status: 'pending',
      },
    });

    // Update the portfolio status to pending
    await prisma.portfolio.update({
      where: { id: portfolioId },
      data: {
        domainStatus: 'pending',
      },
    });

    return NextResponse.json({
      requestId: request.id,
      status: 'pending',
    });
  } catch (err: any) {
    console.error('[Domain Request POST Error]:', err);
    return NextResponse.json({ error: err.message || 'Server error' }, { status: 500 });
  }
}
