import Link from 'next/link';

export const metadata = {
  title: 'Contact — ResumeAI',
  description: 'Get in touch with the ResumeAI support team.',
};

export default function ContactPage() {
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
            marginBottom: 12,
            letterSpacing: '-0.02em',
          }}
        >
          Contact Us
        </h1>
        <p
          style={{
            fontSize: 17,
            color: '#57534e',
            lineHeight: 1.7,
            fontFamily: 'DM Sans, sans-serif',
            marginBottom: 56,
            maxWidth: 520,
          }}
        >
          Have a question, payment issue, or feedback? We typically respond within 1 business day.
        </p>

        {/* Contact cards */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20, marginBottom: 56 }}>
          {[
            {
              icon: '✉',
              title: 'Email Support',
              detail: 'harshavarun872@gmail.com',
              desc: 'For account help, billing questions, and refund requests.',
              href: 'mailto:harshavarun872@gmail.com',
              cta: 'Send an email',
            },
            {
              icon: '💳',
              title: 'Payment Issues',
              detail: 'harshavarun872@gmail.com',
              desc: 'If you were charged but did not receive access, email us with your Razorpay payment ID or UPI reference number.',
              href: 'mailto:harshavarun872@gmail.com?subject=Payment Issue',
              cta: 'Report a payment issue',
            },
          ].map((card, i) => (
            <div
              key={i}
              style={{
                background: '#faf7f4',
                border: '1px solid #cdc8c0',
                borderRadius: 18,
                padding: '28px 32px',
                display: 'flex',
                gap: 24,
                alignItems: 'flex-start',
              }}
            >
              <div
                style={{
                  width: 44,
                  height: 44,
                  borderRadius: 12,
                  background: 'rgba(91,82,232,0.08)',
                  border: '1px solid #c4c0f8',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 20,
                  flexShrink: 0,
                }}
              >
                {card.icon}
              </div>
              <div style={{ flex: 1 }}>
                <h2
                  style={{
                    fontFamily: 'Syne, sans-serif',
                    fontSize: 16,
                    fontWeight: 700,
                    color: '#1c1917',
                    marginBottom: 4,
                  }}
                >
                  {card.title}
                </h2>
                <p
                  style={{
                    fontSize: 14,
                    color: '#57534e',
                    lineHeight: 1.65,
                    fontFamily: 'DM Sans, sans-serif',
                    marginBottom: 14,
                  }}
                >
                  {card.desc}
                </p>
                <a
                  href={card.href}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 6,
                    fontSize: 14,
                    fontWeight: 600,
                    color: '#5b52e8',
                    textDecoration: 'none',
                    fontFamily: 'DM Sans, sans-serif',
                  }}
                >
                  {card.cta} →
                </a>
              </div>
            </div>
          ))}
        </div>

        {/* Useful links */}
        <div
          style={{
            background: '#faf7f4',
            border: '1px solid #cdc8c0',
            borderRadius: 18,
            padding: '28px 32px',
          }}
        >
          <h2
            style={{
              fontFamily: 'Syne, sans-serif',
              fontSize: 16,
              fontWeight: 700,
              color: '#1c1917',
              marginBottom: 16,
            }}
          >
            Quick links
          </h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {[
              { label: 'FAQ', href: '/#faq' },
              { label: 'Refund Policy', href: '/refund' },
              { label: 'Privacy Policy', href: '/privacy' },
              { label: 'Terms of Service', href: '/terms' },
            ].map(link => (
              <Link
                key={link.label}
                href={link.href}
                style={{
                  fontSize: 14,
                  color: '#5b52e8',
                  textDecoration: 'none',
                  fontFamily: 'DM Sans, sans-serif',
                  fontWeight: 500,
                }}
              >
                {link.label} →
              </Link>
            ))}
          </div>
        </div>
      </div>
    </main>
  );
}
