import { getPortfolio } from "@/lib/portfolio-store";
import { notFound } from "next/navigation";
import PublicPortfolio from "@/components/PublicPortfolio";
import type { Metadata } from "next";

export const dynamic = "force-dynamic";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const portfolio = await getPortfolio(slug);
  if (!portfolio) return { title: "Portfolio not found" };
  return {
    title: `${portfolio.data.name} · Portfolio`,
    description: portfolio.data.tagline ?? portfolio.data.about?.slice(0, 155),
  };
}

export default async function PublicPortfolioPage({ params }: PageProps) {
  const { slug } = await params;
  const portfolio = await getPortfolio(slug);
  if (!portfolio) notFound();
  return (
    <div className="bg-ink text-fg min-h-screen font-body antialiased selection:bg-violet/35">
      <PublicPortfolio data={portfolio.data} templateId={portfolio.templateId} />
    </div>
  );
}
