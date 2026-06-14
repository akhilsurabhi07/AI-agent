import { notFound } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import PortfolioCanvas from '@/components/renderer/PortfolioCanvas';
import { Portfolio, PortfolioSection, PortfolioTheme } from '@/types/portfolio';

interface PageProps {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ preview?: string }>;
}

export default async function PublicPortfolioPage({ params, searchParams }: PageProps) {
  const { id } = await params;
  const { preview } = await searchParams;

  // Search by UUID or custom Slug
  const dbPortfolio = await prisma.portfolio.findFirst({
    where: {
      OR: [
        { id },
        { slug: id },
      ],
    },
  });

  if (!dbPortfolio) {
    notFound();
  }

  // Increment views count asynchronously if not in editor preview mode
  if (preview !== 'true') {
    prisma.portfolio
      .update({
        where: { id: dbPortfolio.id },
        data: { views: { increment: 1 } },
      })
      .catch((err) => console.error('Failed to increment view analytics:', err));
  }

  // Map database json value safely to typed config
  const portfolio: Portfolio = {
    id: dbPortfolio.id,
    userId: dbPortfolio.userId,
    slug: dbPortfolio.slug,
    customDomain: dbPortfolio.customDomain || undefined,
    domainStatus: dbPortfolio.domainStatus as Portfolio['domainStatus'],
    sections: dbPortfolio.sections as unknown as PortfolioSection[],
    theme: dbPortfolio.theme as unknown as PortfolioTheme,
    template: dbPortfolio.template,
    publishedAt: dbPortfolio.publishedAt || undefined,
    views: dbPortfolio.views,
    createdAt: dbPortfolio.createdAt,
    updatedAt: dbPortfolio.updatedAt,
  };

  return <PortfolioCanvas portfolio={portfolio} isPreview={preview === 'true'} />;
}
