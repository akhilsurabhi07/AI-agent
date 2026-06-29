'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useAuth } from '@/lib/auth-context';

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const { user, loading } = useAuth();

  useEffect(() => {
    const h = () => setScrolled(window.scrollY > 24);
    window.addEventListener('scroll', h);
    return () => window.removeEventListener('scroll', h);
  }, []);

  const isLoggedIn = !loading && !!user;

  return (
    <>
      <style>{`
        .nav-link {
          color: #888;
          text-decoration: none;
          font-size: 13px;
          font-weight: 500;
          font-family: 'DM Sans', sans-serif;
          letter-spacing: 0.02em;
          transition: color 0.2s;
          padding: 6px 4px;
        }
        .nav-link:hover { color: #f5f5f5; }

        .nav-signin {
          color: #888;
          text-decoration: none;
          font-size: 13px;
          font-weight: 500;
          padding: 10px 20px;
          border-radius: 10px;
          font-family: 'DM Sans', sans-serif;
          transition: all 0.2s;
          border: 1px solid transparent;
        }
        .nav-signin:hover { color: #f5f5f5; border-color: #222426; background: rgba(255,255,255,0.04); }

        .nav-cta {
          background: linear-gradient(135deg, #c8a951, #e8c96e);
          color: #08090a;
          text-decoration: none;
          font-size: 13px;
          font-weight: 700;
          padding: 10px 22px;
          border-radius: 10px;
          font-family: 'DM Sans', sans-serif;
          letter-spacing: 0.01em;
          transition: all 0.25s;
          box-shadow: 0 0 20px rgba(200,169,81,0.30);
        }
        .nav-cta:hover {
          transform: translateY(-1px);
          box-shadow: 0 0 32px rgba(200,169,81,0.50);
          filter: brightness(1.08);
        }

        .mobile-menu-link {
          display: block;
          padding: 16px 0;
          border-bottom: 1px solid #1a1b1d;
          color: #888;
          font-size: 15px;
          font-weight: 500;
          text-decoration: none;
          font-family: 'DM Sans', sans-serif;
          transition: color 0.2s;
        }
        .mobile-menu-link:hover { color: #c8a951; }

        @media (max-width: 768px) {
          .nav-desktop { display: none !important; }
          .nav-mobile-btn { display: flex !important; }
        }
        @media (min-width: 769px) {
          .nav-mobile-btn { display: none !important; }
        }
      `}</style>

      <nav
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          zIndex: 1000,
          background: scrolled ? 'rgba(8,9,10,0.96)' : 'transparent',
          backdropFilter: scrolled ? 'blur(24px)' : 'none',
          WebkitBackdropFilter: scrolled ? 'blur(24px)' : 'none',
          borderBottom: scrolled ? '1px solid #1a1b1d' : '1px solid transparent',
          transition: 'all 0.4s ease',
        }}
      >
        <div
          style={{
            maxWidth: 1200,
            margin: '0 auto',
            padding: '0 28px',
            height: 72,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          {/* Logo */}
          <Link href="/" style={{ display: 'flex', alignItems: 'center', gap: 10, textDecoration: 'none', flexShrink: 0 }}>
            
            <span style={{ fontFamily: 'Syne, sans-serif', fontSize: 24, fontWeight: 700, color: '#f5f5f5' }}>
              Re<span style={{ color: '#c8a951' }}>shire</span>
            </span>
          </Link>

          {/* Desktop nav links */}
          <div className="nav-desktop" style={{ display: 'flex', alignItems: 'center', gap: 36 }}>
            {[
              { label: 'Features', href: '/#features' },
              { label: 'Pricing', href: '/#pricing' },
              { label: 'FAQ', href: '/#faq' },
              { label: 'Contact', href: '/contact' },
            ].map(item => (
              <Link key={item.label} href={item.href} className="nav-link">
                {item.label}
              </Link>
            ))}
          </div>

          {/* Desktop CTAs */}
          <div className="nav-desktop" style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            {isLoggedIn ? (
              <Link href="/dashboard" className="nav-cta">
                Dashboard →
              </Link>
            ) : (
              <>
                <Link href="/auth/login" className="nav-signin">Sign in</Link>
                <Link href="/auth/signup" className="nav-cta">Get Started</Link>
              </>
            )}
          </div>

          {/* Mobile hamburger */}
          <button
            className="nav-mobile-btn"
            onClick={() => setOpen(!open)}
            style={{
              background: 'rgba(255,255,255,0.04)',
              border: '1px solid #222426',
              borderRadius: 10,
              padding: '8px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              transition: 'all 0.2s',
            }}
          >
            {open ? (
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#888" strokeWidth="2">
                <path d="M18 6L6 18M6 6l12 12" />
              </svg>
            ) : (
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#888" strokeWidth="2">
                <path d="M3 12h18M3 6h18M3 18h18" />
              </svg>
            )}
          </button>
        </div>

        {/* Mobile dropdown */}
        {open && (
          <div
            style={{
              background: 'rgba(8,9,10,0.98)',
              backdropFilter: 'blur(24px)',
              borderTop: '1px solid #1a1b1d',
              padding: '8px 28px 28px',
            }}
          >
            {[
              { label: 'Features', href: '/#features' },
              { label: 'Pricing', href: '/#pricing' },
              { label: 'FAQ', href: '/#faq' },
              { label: 'Contact', href: '/contact' },
            ].map(item => (
              <Link key={item.label} href={item.href} className="mobile-menu-link" onClick={() => setOpen(false)}>
                {item.label}
              </Link>
            ))}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 20 }}>
              {isLoggedIn ? (
                <Link href="/dashboard" style={{ textAlign: 'center', padding: '14px', borderRadius: 12, background: 'linear-gradient(135deg,#c8a951,#e8c96e)', color: '#08090a', fontSize: 15, fontWeight: 700, textDecoration: 'none', fontFamily: 'DM Sans, sans-serif' }}>
                  Go to Dashboard →
                </Link>
              ) : (
                <>
                  <Link href="/auth/login" style={{ textAlign: 'center', padding: '14px', borderRadius: 12, background: 'transparent', color: '#f5f5f5', fontSize: 15, fontWeight: 600, textDecoration: 'none', border: '1px solid #222426', fontFamily: 'DM Sans, sans-serif' }}>
                    Sign in
                  </Link>
                  <Link href="/auth/signup" style={{ textAlign: 'center', padding: '14px', borderRadius: 12, background: 'linear-gradient(135deg,#c8a951,#e8c96e)', color: '#08090a', fontSize: 15, fontWeight: 700, textDecoration: 'none', fontFamily: 'DM Sans, sans-serif' }}>
                    Get Started
                  </Link>
                </>
              )}
            </div>
          </div>
        )}
      </nav>
    </>
  );
}


