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
  if (!portfolio) return { title: "Portfolio Not Found | Reshire" };
  const name = portfolio.data.name;
  const title = portfolio.data.title || "Interactive Resume Portfolio";
  const desc = portfolio.data.tagline || portfolio.data.about?.slice(0, 160) || `Interactive portfolio for ${name}. Powered by Reshire.`;

  return {
    title: `${name} | ${title}`,
    description: desc,
    alternates: {
      canonical: `/p/${slug}`,
    },
    openGraph: {
      title: `${name} | ${title}`,
      description: desc,
      url: `https://reshire.in/p/${slug}`,
      siteName: "Reshire Portfolios",
      type: "profile",
      firstName: name.split(" ")[0],
      lastName: name.split(" ").slice(1).join(" "),
    },
    twitter: {
      card: "summary_large_image",
      title: `${name} | ${title}`,
      description: desc,
    },
  };
}

export default async function PublicPortfolioPage({ params }: PageProps) {
  const { slug } = await params;
  const portfolio = await getPortfolio(slug);
  if (!portfolio) notFound();
  return (
    <div className="text-fg min-h-screen font-body antialiased selection:bg-violet/35">
      <PublicPortfolio data={portfolio.data} templateId={portfolio.templateId} />
    </div>
  );
}
