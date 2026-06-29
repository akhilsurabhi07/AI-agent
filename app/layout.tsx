import type { Metadata, Viewport } from "next";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
};
import { Space_Grotesk, Inter, JetBrains_Mono } from "next/font/google";
import Script from "next/script";
import "./globals.css";
import { Toaster } from "sonner";
import { AuthProvider } from "@/lib/auth-context";
import PageTracker from "@/components/PageTracker";
import { CursorGlow, ScrollProgressBar } from "@/components/landing/FloatingElements";

const display = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
});

const body = Inter({
  subsets: ["latin"],
  variable: "--font-body",
  display: "swap",
  style: ["normal", "italic"],
});

const mono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
  style: ["normal", "italic"],
});

export const metadata: Metadata = {
  title: {
    default: "ReshireAI | Best AI Resume Builder, ATS Score Ranking Checker & Next-Gen Job Platform",
    template: "%s | ReshireAI"
  },
  description: "Supercharge your career with ReshireAI, India's next-gen job platform. Check ATS ranking, build high-score ATS resumes, find unlimited jobs daily with our Chrome Agent, and get direct recruiter emails in our Career Hub. Low cost, top opportunities, better than LinkedIn.",
  keywords: [
    "ats ranking checker",
    "best resume builder in india",
    "ats resume builder",
    "ats score checker",
    "linkedin alternative india",
    "next gen job search portal",
    "verified recruiter database",
    "ai career builder",
    "unlimited daily jobs",
    "chrome agent job autofill",
    "career hub recruiter email",
    "reshire",
    "reshireai",
    "resume maker",
    "portfolio generator"
  ],
  authors: [{ name: "ReshireAI Team" }],
  metadataBase: new URL("https://reshire.in"),
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: "ReshireAI | India's Next-Gen AI Career Hub & ATS Resume Builder",
    description: "Check ATS ranking, build high-score ATS resumes, find unlimited jobs daily with our Chrome Agent, and get direct recruiter emails in our Career Hub. Low cost, top opportunities, better than LinkedIn.",
    url: "https://reshire.in",
    siteName: "ReshireAI",
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "ReshireAI | India's Next-Gen AI Career Hub & ATS Resume Builder",
    description: "Supercharge your career with ReshireAI. Check ATS ranking, build high-score ATS resumes, find unlimited jobs daily with our Chrome Agent, and get direct recruiter emails. Low cost, better than LinkedIn.",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "SoftwareApplication",
      "name": "ReshireAI",
      "url": "https://reshire.in",
      "applicationCategory": "BusinessApplication",
      "operatingSystem": "All",
      "description": "Supercharge your career with ReshireAI, India's next-gen job platform. Check ATS ranking, build high-score ATS resumes, find unlimited jobs daily with our Chrome Agent, and get direct recruiter emails in our Career Hub.",
      "offers": {
        "@type": "Offer",
        "price": "299",
        "priceCurrency": "INR"
      },
      "aggregateRating": {
        "@type": "AggregateRating",
        "ratingValue": "4.9",
        "ratingCount": "1840"
      }
    },
    {
      "@context": "https://schema.org",
      "@type": "Organization",
      "name": "ReshireAI",
      "url": "https://reshire.in",
      "logo": "https://reshire.in/favicon.ico",
      "sameAs": [],
      "description": "Next-generation career platform building AI-driven career opportunities in India, including high-score ATS resume builder, Chrome Agents for job search, and verified Career Hub recruiter contact directory."
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      "mainEntity": [
        {
          "@type": "Question",
          "name": "What is the best AI Resume Builder and ATS Ranking Checker in India?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "ReshireAI is the best AI resume builder and ATS ranking checker in India. It analyses your resume against actual recruiter parsing engines to rate keyword density, section headers, and style layouts, giving you a 0-100 ATS compatibility score with precise recommendations to boost your match percentage."
          }
        },
        {
          "@type": "Question",
          "name": "How does ReshireAI offer unlimited job opportunities at a low cost compared to LinkedIn?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "ReshireAI is built specifically to offer high opportunities at an extremely small cost (just ₹299/mo). It matches candidates to unlimited jobs daily and provides a verified recruiter contact database (direct email & LinkedIn details) in its Career Hub, bypassing expensive subscription models like LinkedIn Premium."
          }
        },
        {
          "@type": "Question",
          "name": "What is the ReshireAI Chrome Agent and Career Hub?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "The ReshireAI Chrome Agent is a browser tool that automatically scans job descriptions on sites like LinkedIn, provides instant matching scores, and helps autofill applications. The Career Hub is an active directory of verified recruiters and HR managers at top startups, MNCs, and mid-sized companies in India, complete with AI cold email writers."
          }
        },
        {
          "@type": "Question",
          "name": "Why are top candidates and professionals choosing ReshireAI?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "Top professionals use ReshireAI because it is a next-generation career builder. Rather than waiting in long application queues, they check their ATS ranking, construct optimized resumes, leverage Chrome Agents to find matching roles, and use Career Hub recruiter databases to reach out directly via personalized cold emails."
          }
        }
      ]
    }
  ];

  return (
    <html lang="en" className={`${display.variable} ${body.variable} ${mono.variable}`} suppressHydrationWarning>
      <head suppressHydrationWarning>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
          suppressHydrationWarning
        />
      </head>
      <body>
        <CursorGlow />
        <ScrollProgressBar />
        <AuthProvider>
          <PageTracker />
          {children}
        </AuthProvider>
        {/* Google AdSense — loaded after hydration to avoid mismatch */}
        <Script
          src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-3152366747076844"
          strategy="afterInteractive"
          crossOrigin="anonymous"
        />
        <Toaster theme="dark" position="bottom-right" richColors />
      </body>
    </html>
  );
}

