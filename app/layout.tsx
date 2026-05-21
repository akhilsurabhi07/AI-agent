import type { Metadata } from "next";
import "./globals.css";
import { AuthProvider } from "@/lib/auth-context";
import PageTracker from "@/components/PageTracker";

export const metadata: Metadata = {
  title: "ResumeAI — AI-Powered ATS Resume Builder",
  description: "Build ATS-optimized resumes in seconds. Powered by Groq AI.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <AuthProvider>
          <PageTracker />
          {children}
        </AuthProvider>
      </body>
    </html>
  );
}
