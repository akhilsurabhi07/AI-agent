import Link from 'next/link';

export const metadata = {
  title: 'Terms of Service — ResumeAI',
  description: 'Terms and conditions governing your use of the ResumeAI platform.',
};

export default function TermsPage() {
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
          Terms of Service
        </h1>
        <p style={{ fontSize: 14, color: '#a8a29e', fontFamily: 'DM Sans, sans-serif', marginBottom: 48 }}>
          Last updated: 19 May 2025
        </p>

        {[
          {
            title: '1. Acceptance',
            body: 'By creating an account or using ResumeAI ("Service"), you agree to these Terms of Service. If you do not agree, do not use the Service.',
          },
          {
            title: '2. Description of Service',
            body: 'ResumeAI provides AI-powered tools to help users build, optimize, and tailor resumes. The Service includes an ATS score checker, job-description matcher, AI writing assistant, and resume templates. Features vary by subscription plan.',
          },
          {
            title: '3. Account Responsibilities',
            body: 'You are responsible for maintaining the confidentiality of your account credentials. You must provide accurate information when creating your account. You may not share your account with others or create accounts for automated or abusive purposes.',
          },
          {
            title: '4. Acceptable Use',
            body: 'You agree not to: use the Service for any unlawful purpose; upload content that infringes third-party intellectual property; attempt to reverse-engineer, scrape, or abuse the platform; use automated means to access the Service beyond normal use.',
          },
          {
            title: '5. AI-Generated Content',
            body: 'The Service uses Groq\'s AI models to generate resume content and suggestions. AI output may be inaccurate or incomplete. You are solely responsible for reviewing, editing, and verifying all content before using it in job applications. ResumeAI does not guarantee employment outcomes.',
          },
          {
            title: '6. Payments and Subscriptions',
            body: 'Paid plans are billed as described at the time of purchase via Razorpay. All prices are in Indian Rupees (INR) and include applicable taxes where required. Subscriptions are not automatically renewed unless stated otherwise. See our Refund Policy for cancellation terms.',
          },
          {
            title: '7. Intellectual Property',
            body: 'You retain ownership of the resume content you create. By using the Service, you grant ResumeAI a limited, non-exclusive licence to process your content solely to provide the features. ResumeAI owns all rights to the platform, design, and software.',
          },
          {
            title: '8. Limitation of Liability',
            body: 'To the maximum extent permitted by Indian law, ResumeAI is not liable for indirect, incidental, or consequential damages including lost employment opportunities. Our total liability to you for any claim shall not exceed the amount you paid us in the last 3 months.',
          },
          {
            title: '9. Termination',
            body: 'We may suspend or terminate your account if you violate these Terms. You may delete your account at any time from Settings. Upon termination, your right to use the Service ends immediately.',
          },
          {
            title: '10. Governing Law',
            body: 'These Terms are governed by the laws of India. Any disputes shall be subject to the exclusive jurisdiction of the courts of Hyderabad, Telangana, India.',
          },
          {
            title: '11. Changes',
            body: 'We may update these Terms. We will notify you of material changes at least 14 days before they take effect. Continued use after changes constitutes acceptance.',
          },
          {
            title: '12. Contact',
            body: 'Questions about these Terms? Email harshavarun872@gmail.com.',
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
