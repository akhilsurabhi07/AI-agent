import Link from 'next/link';

export const metadata = {
  title: 'Privacy Policy — ReshireAI',
  description: 'How ReshireAI collects, uses, and protects your personal data.',
};

export default function PrivacyPage() {
  return (
    <main style={{ background: '#efece7', minHeight: '100vh', padding: '80px 24px 60px' }}>
      <div style={{ maxWidth: 760, margin: '0 auto' }}>
        <Link
          href="/"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
            fontSize: 14,
            color: '#57534e',
            textDecoration: 'none',
            fontFamily: 'DM Sans, sans-serif',
            marginBottom: 40,
          }}
        >
          ← Back to home
        </Link>

        <h1
          style={{
            fontFamily: 'Syne, sans-serif',
            fontSize: 'clamp(28px, 5vw, 42px)',
            fontWeight: 700,
            color: '#1c1917',
            marginBottom: 8,
            letterSpacing: '-0.02em',
          }}
        >
          Privacy Policy
        </h1>
        <p style={{ fontSize: 14, color: '#a8a29e', fontFamily: 'DM Sans, sans-serif', marginBottom: 48 }}>
          Last updated: 19 May 2025
        </p>

        {[
          {
            title: '1. Who We Are',
            body: 'ReshireAI ("we", "us", "our") is an AI-powered resume building service operated in India. Our contact email is admin@reshire.in.',
          },
          {
            title: '2. Information We Collect',
            body: 'We collect information you provide directly: your name and email address when you create an account; resume content (work experience, education, skills) that you enter or upload; job descriptions you paste for analysis; payment information processed by Razorpay (we never see or store your card/UPI credentials). We also automatically collect: browser type, device information, pages visited, and error logs for debugging.',
          },
          {
            title: '3. How We Use Your Information',
            body: 'We use your information to: provide and improve the resume building, ATS analysis, and job-matching features; generate AI-powered content using secure large language model APIs (your resume text is processed by our AI partners); send transactional emails such as payment confirmations; respond to support requests; detect and prevent abuse.',
          },
          {
            title: '4. Data Storage and Security',
            body: 'Your data is stored in Supabase (PostgreSQL) with row-level security enforced — only your authenticated account can read or modify your records. All data is transmitted over HTTPS. We do not share your data with third parties except our secure AI processing partners (AI processing) and Razorpay (payments), each bound by their own privacy policies.',
          },
          {
            title: '5. Data Retention',
            body: 'We retain your account data for as long as your account is active. You can delete your account at any time from the Settings page, which permanently removes all your resumes, analyses, and personal information from our systems.',
          },
          {
            title: '6. Your Rights',
            body: 'You have the right to: access a copy of your personal data; correct inaccurate data; delete your account and all associated data; withdraw consent for AI processing (which means you will not be able to use AI features). To exercise these rights, email us at admin@reshire.in.',
          },
          {
            title: '7. Cookies',
            body: 'We use essential cookies only: a session cookie to keep you logged in, and a cookie to store your authentication token. We do not use advertising or tracking cookies.',
          },
          {
            title: '8. Children',
            body: 'ReshireAI is not directed to children under 13 years of age. We do not knowingly collect personal information from anyone under 13.',
          },
          {
            title: '9. Changes to This Policy',
            body: 'We may update this policy from time to time. We will notify you of material changes by email or via a notice on the platform. Continued use of the service after changes constitutes your acceptance.',
          },
          {
            title: '10. Contact',
            body: 'Questions about this policy? Email us at admin@reshire.in.',
          },
        ].map((section, i) => (
          <div key={i} style={{ marginBottom: 36 }}>
            <h2
              style={{
                fontFamily: 'Syne, sans-serif',
                fontSize: 18,
                fontWeight: 700,
                color: '#1c1917',
                marginBottom: 10,
              }}
            >
              {section.title}
            </h2>
            <p
              style={{
                fontSize: 15,
                color: '#57534e',
                lineHeight: 1.75,
                fontFamily: 'DM Sans, sans-serif',
              }}
            >
              {section.body}
            </p>
          </div>
        ))}
      </div>
    </main>
  );
}
