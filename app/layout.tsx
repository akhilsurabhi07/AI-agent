import type { Metadata } from "next";
import { Space_Grotesk, Inter, JetBrains_Mono } from "next/font/google";
import Script from "next/script";
import "./globals.css";
import { AuthProvider } from "@/lib/auth-context";
import PageTracker from "@/components/PageTracker";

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
    default: "Reshire | One-Click Resume Portfolio Generator & ATS Resume Builder",
    template: "%s | Reshire"
  },
  description: "Instantly transform your PDF resume into a stunning, hostable portfolio website. Optimize your resume for ATS score, customize styles, and share a premium link with top jobs recruiters.",
  keywords: [
    "resume to portfolio",
    "ats resume builder",
    "ats score checker",
    "resume portfolio generator",
    "one click portfolio maker",
    "job application portfolio",
    "interactive portfolio builder",
    "digital resume builder",
    "ai portfolio generator",
    "reshire"
  ],
  authors: [{ name: "Reshire Team" }],
  metadataBase: new URL("https://reshire.in"),
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: "Reshire | Convert Resume to Interactive Portfolio in One Click",
    description: "Instantly transform your PDF resume into a stunning, hostable portfolio website. Optimize your resume for ATS score, customize styles, and share a premium link with top jobs recruiters.",
    url: "https://reshire.in",
    siteName: "Reshire",
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Reshire | Convert Resume to Interactive Portfolio in One Click",
    description: "Instantly transform your PDF resume into a stunning, hostable portfolio website. Optimize your resume for ATS score, customize styles, and share a premium link with top jobs recruiters.",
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
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    "name": "Reshire",
    "url": "https://reshire.in",
    "applicationCategory": "BusinessApplication",
    "operatingSystem": "All",
    "description": "Instantly transform your PDF resume into a stunning, hostable portfolio website. Optimize your resume for ATS score, customize styles, and share a premium link with recruiters.",
    "offers": {
      "@type": "Offer",
      "price": "999",
      "priceCurrency": "INR"
    },
    "aggregateRating": {
      "@type": "AggregateRating",
      "ratingValue": "4.8",
      "ratingCount": "1240"
    }
  };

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
      </body>
    </html>
  );
}

