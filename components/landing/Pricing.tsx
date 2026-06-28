'use client';
import Link from 'next/link';
import { pricingPlans } from '@/lib/data';

export default function Pricing() {
  return (
    <>
      <style>{`
        .plan-card-regular {
          background: #faf7f4;
          border: 1px solid #cdc8c0;
          border-radius: 20px;
          padding: 32px;
          box-shadow: 0 2px 10px rgba(0,0,0,0.06);
          transition: all 0.25s ease;
        }
        .plan-card-regular:hover {
          transform: translateY(-5px);
          box-shadow: 0 16px 36px rgba(0,0,0,0.10);
          border-color: #a8a29e;
        }
        .plan-card-featured {
          background: linear-gradient(145deg, #5b52e8 0%, #4338ca 100%);
          border: 2px solid #5b52e8;
          border-radius: 20px;
          padding: 32px;
          position: relative;
          box-shadow: 0 14px 44px rgba(91,82,232,0.32);
          transform: scale(1.03);
          transition: all 0.25s ease;
        }
        .plan-card-featured:hover {
          transform: scale(1.03) translateY(-5px);
          box-shadow: 0 24px 56px rgba(91,82,232,0.42);
        }
        .plan-cta-regular {
          display: block;
          text-align: center;
          padding: 14px;
          border-radius: 12px;
          background: #efece7;
          color: #1c1917;
          font-size: 15px;
          font-weight: 600;
          text-decoration: none;
          border: 1px solid #cdc8c0;
          font-family: 'DM Sans', sans-serif;
          transition: all 0.2s;
        }
        .plan-cta-regular:hover {
          background: #e0dbd3;
          border-color: #a8a29e;
          transform: translateY(-1px);
        }
        .plan-cta-featured {
          display: block;
          text-align: center;
          padding: 14px;
          border-radius: 12px;
          background: white;
          color: #5b52e8;
          font-size: 15px;
          font-weight: 700;
          text-decoration: none;
          font-family: 'DM Sans', sans-serif;
          transition: all 0.2s;
          box-shadow: 0 2px 10px rgba(0,0,0,0.12);
        }
        .plan-cta-featured:hover {
          background: #f5f3ff;
          transform: translateY(-1px);
          box-shadow: 0 6px 18px rgba(0,0,0,0.15);
        }
        .pricing-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 20px;
          align-items: center;
        }
        @media (max-width: 820px) {
          .pricing-grid { grid-template-columns: 1fr !important; }
          .plan-card-featured { transform: none !important; }
          .plan-card-featured:hover { transform: translateY(-5px) !important; }
        }
      `}</style>

      <section id="pricing" style={{ background: '#efece7', padding: '100px 24px' }}>
        <div style={{ maxWidth: 1100, margin: '0 auto' }}>

          {/* Header */}
          <div style={{ textAlign: 'center', marginBottom: 64 }}>
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                padding: '5px 18px',
                borderRadius: 99,
                background: 'rgba(91,82,232,0.08)',
                border: '1px solid #c4c0f8',
                marginBottom: 20,
              }}
            >
              <span
                style={{
                  fontSize: 11,
                  fontWeight: 700,
                  color: '#5b52e8',
                  letterSpacing: '0.12em',
                  textTransform: 'uppercase',
                  fontFamily: 'DM Sans, sans-serif',
                }}
              >
                Pricing
              </span>
            </div>
            <h2
              style={{
                fontFamily: 'Syne, sans-serif',
                fontSize: 'clamp(30px, 5vw, 46px)',
                fontWeight: 700,
                color: '#1c1917',
                marginBottom: 14,
                letterSpacing: '-0.02em',
              }}
            >
              Simple, transparent pricing
            </h2>
            <p style={{ fontSize: 17, color: '#57534e', fontFamily: 'DM Sans, sans-serif' }}>
              Start free, upgrade when you need more power
            </p>
          </div>

          {/* Plans */}
          <div className="pricing-grid">
            {pricingPlans.map(plan => (
              <div
                key={plan.id}
                className={plan.highlighted ? 'plan-card-featured' : 'plan-card-regular'}
                style={{ position: 'relative' }}
              >
                {plan.highlighted && (
                  <div
                    style={{
                      position: 'absolute',
                      top: -18,
                      left: '50%',
                      transform: 'translateX(-50%)',
                      background: '#1c1917',
                      color: 'white',
                      fontSize: 12,
                      fontWeight: 700,
                      padding: '5px 18px',
                      borderRadius: 99,
                      whiteSpace: 'nowrap',
                      fontFamily: 'DM Sans, sans-serif',
                      boxShadow: '0 2px 10px rgba(0,0,0,0.2)',
                    }}
                  >
                    ⚡ Most Popular
                  </div>
                )}

                <p
                  style={{
                    fontSize: 14,
                    fontWeight: 600,
                    color: plan.highlighted ? 'rgba(255,255,255,0.70)' : '#57534e',
                    marginBottom: 8,
                    fontFamily: 'DM Sans, sans-serif',
                  }}
                >
                  {plan.name}
                </p>

                {plan.originalPrice && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                    <span
                      style={{
                        textDecoration: 'line-through',
                        color: plan.highlighted ? 'rgba(255,255,255,0.45)' : '#a8a29e',
                        fontSize: 18,
                        fontWeight: 600,
                        fontFamily: 'Syne, sans-serif'
                      }}
                    >
                      {plan.currency}{plan.originalPrice}
                    </span>
                    <span
                      style={{
                        fontSize: 10,
                        fontWeight: 700,
                        background: plan.highlighted ? 'rgba(255,255,255,0.2)' : 'rgba(220,38,38,0.1)',
                        color: plan.highlighted ? 'white' : '#dc2626',
                        padding: '2px 8px',
                        borderRadius: 99,
                        textTransform: 'uppercase',
                        letterSpacing: '0.05em',
                        fontFamily: 'DM Sans, sans-serif'
                      }}
                    >
                      20 Days Offer
                    </span>
                  </div>
                )}
                <div style={{ display: 'flex', alignItems: 'baseline', gap: 4, marginBottom: 28 }}>
                  <span
                    style={{
                      fontFamily: 'Syne, sans-serif',
                      fontSize: 48,
                      fontWeight: 800,
                      color: plan.highlighted ? 'white' : '#1c1917',
                      lineHeight: 1,
                    }}
                  >
                    {plan.currency}{plan.price}
                  </span>
                  <span
                    style={{
                      fontSize: 14,
                      color: plan.highlighted ? 'rgba(255,255,255,0.55)' : '#a8a29e',
                      fontFamily: 'DM Sans, sans-serif',
                    }}
                  >
                    {plan.period}
                  </span>
                </div>

                <ul
                  style={{
                    listStyle: 'none',
                    padding: 0,
                    margin: '0 0 28px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 13,
                  }}
                >
                  {plan.features.map((feat, j) => (
                    <li
                      key={j}
                      style={{
                        display: 'flex',
                        alignItems: 'flex-start',
                        gap: 10,
                        fontSize: 14,
                        color: plan.highlighted ? 'rgba(255,255,255,0.85)' : '#57534e',
                        fontFamily: 'DM Sans, sans-serif',
                        lineHeight: 1.45,
                      }}
                    >
                      <div
                        style={{
                          width: 18,
                          height: 18,
                          borderRadius: '50%',
                          background: plan.highlighted ? 'rgba(255,255,255,0.2)' : '#dcfce7',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          flexShrink: 0,
                          marginTop: 1,
                        }}
                      >
                        <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke={plan.highlighted ? 'white' : '#16a34a'} strokeWidth="3">
                          <path d="M20 6L9 17l-5-5" />
                        </svg>
                      </div>
                      {feat}
                    </li>
                  ))}
                </ul>

                <Link
                  href="/auth/signup"
                  className={plan.highlighted ? 'plan-cta-featured' : 'plan-cta-regular'}
                >
                  {plan.cta}
                </Link>
              </div>
            ))}
          </div>

          <p
            style={{
              textAlign: 'center',
              fontSize: 13,
              color: '#a8a29e',
              marginTop: 28,
              fontFamily: 'DM Sans, sans-serif',
            }}
          >
            Free plan available forever. No credit card required to start. Paid via Razorpay — UPI, cards, and net banking accepted.
          </p>

          <div
            style={{
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              gap: 14,
              marginTop: 18,
              flexWrap: 'wrap',
            }}
          >
            {[
              { label: 'GPay', image: '/assets/gpay_logo.jpg' },
              { label: 'PhonePe', image: '/assets/phonepe.png' },
              { label: 'Paytm', image: '/assets/paytm.svg' },
              { label: 'UPI', image: '/assets/upi_logo.png' },
              { label: 'Cards', image: '/assets/card_logo.svg' },
              { label: 'Netbanking', image: '/assets/bank_logo.svg' },
            ].map(m => (
              <div
                key={m.label}
                title={m.label}
                style={{
                  width: 36,
                  height: 36,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  background: '#faf7f4',
                  border: '1px solid #e0dbd3',
                  borderRadius: 8,
                  padding: 4,
                  boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
                }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={m.image}
                  alt={m.label}
                  style={{
                    maxWidth: '100%',
                    maxHeight: '100%',
                    objectFit: 'contain',
                    borderRadius: m.label === 'GPay' ? '50%' : '2px',
                  }}
                />
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}