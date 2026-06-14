import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function POST(req: NextRequest) {
  try {
    const {
      portfolioId,
      userId,
      userEmail = 'user@example.com',
      userName = 'User',
      slug,
      sections,
      theme,
      template = 'minimal',
    } = await req.json();

    if (!portfolioId || !userId || !slug) {
      return NextResponse.json(
        { error: 'portfolioId, userId, and slug are required fields' },
        { status: 400 }
      );
    }

    // 1. Ensure the referenced User exists in Postgres to satisfy foreign key
    await prisma.user.upsert({
      where: { id: userId },
      update: {},
      create: {
        id: userId,
        email: userEmail,
        name: userName,
        plan: 'free',
      },
    });

    // 2. Upsert the Portfolio details and set publishedAt timestamp
    const dbPortfolio = await prisma.portfolio.upsert({
      where: { id: portfolioId },
      update: {
        slug,
        sections: sections as any,
        theme: theme as any,
        template,
        publishedAt: new Date(),
        updatedAt: new Date(),
      },
      create: {
        id: portfolioId,
        userId,
        slug,
        sections: sections as any,
        theme: theme as any,
        template,
        publishedAt: new Date(),
        views: 0,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    });

    // Subdomain link format
    const baseDomain = process.env.NEXT_PUBLIC_BASE_DOMAIN || 'resumeai.app';
    const publishedUrl = `https://${dbPortfolio.slug}.${baseDomain}`;

    return NextResponse.json({
      url: publishedUrl,
      slug: dbPortfolio.slug,
      publishedAt: dbPortfolio.publishedAt,
    });
  } catch (err: any) {
    console.error('[Publish API Error]:', err);
    return NextResponse.json(
      { error: err.message || 'Failed to publish portfolio' },
      { status: 500 }
    );
  }
}
