import Link from 'next/link';

export const metadata = {
  title: 'Refund Policy — ResumeAI',
  description: 'ResumeAI cancellation and refund policy.',
};

export default function RefundPage() {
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
          Refund Policy
        </h1>
        <p style={{ fontSize: 14, color: '#a8a29e', fontFamily: 'DM Sans, sans-serif', marginBottom: 48 }}>
          Last updated: 19 May 2025
        </p>

        {[
          {
            title: '1. Overview',
            body: 'We want you to be satisfied with ResumeAI. If you are not happy with your purchase, this policy explains when and how you can request a refund.',
          },
          {
            title: '2. Subscription Plans (Pro & Premium)',
            body: 'If you purchased a Pro or Premium subscription and are not satisfied, you may request a full refund within 7 days of your first payment for that plan. Refund requests made after 7 days will not be eligible. To request a refund, email harshavarun872@gmail.com with your registered email address and order details.',
          },
          {
            title: '3. AI Credit Top-Ups',
            body: 'Credit top-up purchases are non-refundable once the credits have been added to your account. If the credits were not applied due to a technical error on our end, contact us within 48 hours and we will investigate and resolve the issue.',
          },
          {
            title: '4. How Refunds Are Processed',
            body: 'Approved refunds are processed via Razorpay back to your original payment method (UPI, bank account, or card). Processing time is typically 5–7 business days after approval, depending on your bank or payment provider.',
          },
          {
            title: '5. Exceptions',
            body: 'We reserve the right to decline refund requests where: the account has violated our Terms of Service; the refund window has passed; the same user has claimed a refund previously under this policy.',
          },
          {
            title: '6. Payment Failures',
            body: 'If you were charged but did not receive access to your plan, email us immediately at harshavarun872@gmail.com with your payment details (Razorpay payment ID or UPI transaction reference). We will resolve this within 1 business day.',
          },
          {
            title: '7. Contact',
            body: 'To request a refund or report a payment issue, email harshavarun872@gmail.com. Please include your registered email address and the Razorpay order or payment ID from your confirmation email.',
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
