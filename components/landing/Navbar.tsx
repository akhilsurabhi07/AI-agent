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
          color: #57534e;
          text-decoration: none;
          font-size: 14px;
          font-weight: 500;
          font-family: 'DM Sans', sans-serif;
          transition: color 0.2s;
          padding: 6px 4px;
        }
        .nav-link:hover { color: #1c1917; }

        .nav-signin {
          color: #57534e;
          text-decoration: none;
          font-size: 14px;
          font-weight: 500;
          padding: 9px 18px;
          border-radius: 10px;
          font-family: 'DM Sans', sans-serif;
          transition: all 0.2s;
        }
        .nav-signin:hover { color: #1c1917; background: rgba(0,0,0,0.04); }

        .nav-cta {
          background: #5b52e8;
          color: white;
          text-decoration: none;
          font-size: 14px;
          font-weight: 600;
          padding: 10px 22px;
          border-radius: 12px;
          font-family: 'DM Sans', sans-serif;
          box-shadow: 0 2px 10px rgba(91,82,232,0.30);
          transition: all 0.2s;
        }
        .nav-cta:hover {
          transform: translateY(-1px);
          box-shadow: 0 6px 20px rgba(91,82,232,0.40);
          background: #4f47d0;
        }

        .mobile-menu-link {
          display: block;
          padding: 14px 0;
          border-bottom: 1px solid #e8e4de;
          color: #57534e;
          font-size: 15px;
          font-weight: 500;
          text-decoration: none;
          font-family: 'DM Sans', sans-serif;
          transition: color 0.2s;
        }
        .mobile-menu-link:hover { color: #5b52e8; }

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
          background: scrolled ? 'rgba(239,236,231,0.97)' : 'rgba(239,236,231,0.88)',
          backdropFilter: 'blur(20px)',
          WebkitBackdropFilter: 'blur(20px)',
          borderBottom: scrolled ? '1px solid #cdc8c0' : '1px solid transparent',
          boxShadow: scrolled ? '0 2px 12px rgba(0,0,0,0.07)' : 'none',
          transition: 'all 0.3s ease',
        }}
      >
        <div
          style={{
            maxWidth: 1200,
            margin: '0 auto',
            padding: '0 28px',
            height: 68,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          {/* Logo */}
          <Link
            href="/"
            style={{ display: 'flex', alignItems: 'center', gap: 10, textDecoration: 'none', flexShrink: 0 }}
          >
            <div
              style={{
                width: 36,
                height: 36,
                borderRadius: 10,
                background: 'linear-gradient(135deg, #5b52e8, #a78bfa)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 3px 10px rgba(91,82,232,0.32)',
              }}
            >
              <svg width="17" height="17" viewBox="0 0 24 24" fill="white">
                <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" />
              </svg>
            </div>
            <span style={{ fontFamily: 'Syne, sans-serif', fontSize: 19, fontWeight: 700, color: '#1c1917' }}>
              Reshire<span style={{ color: '#5b52e8' }}>AI</span>
            </span>
          </Link>

          {/* Desktop nav links */}
          <div
            className="nav-desktop"
            style={{ display: 'flex', alignItems: 'center', gap: 32 }}
          >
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

          {/* Desktop CTAs — auth-aware */}
          <div
            className="nav-desktop"
            style={{ display: 'flex', alignItems: 'center', gap: 10 }}
          >
            {isLoggedIn ? (
              <Link href="/dashboard" className="nav-cta">
                Dashboard →
              </Link>
            ) : (
              <>
                <Link href="/auth/login" className="nav-signin">Sign in</Link>
                <Link href="/auth/signup" className="nav-cta">Start Free</Link>
              </>
            )}
          </div>

          {/* Mobile hamburger */}
          <button
            className="nav-mobile-btn"
            onClick={() => setOpen(!open)}
            style={{
              background: '#faf7f4',
              border: '1px solid #cdc8c0',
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
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#57534e" strokeWidth="2">
                <path d="M18 6L6 18M6 6l12 12" />
              </svg>
            ) : (
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#57534e" strokeWidth="2">
                <path d="M3 12h18M3 6h18M3 18h18" />
              </svg>
            )}
          </button>
        </div>

        {/* Mobile dropdown */}
        {open && (
          <div
            style={{
              background: '#faf7f4',
              borderTop: '1px solid #cdc8c0',
              padding: '8px 28px 24px',
              boxShadow: '0 8px 24px rgba(0,0,0,0.08)',
            }}
          >
            {[
              { label: 'Features', href: '/#features' },
              { label: 'Pricing', href: '/#pricing' },
              { label: 'FAQ', href: '/#faq' },
              { label: 'Contact', href: '/contact' },
            ].map(item => (
              <Link
                key={item.label}
                href={item.href}
                className="mobile-menu-link"
                onClick={() => setOpen(false)}
              >
                {item.label}
              </Link>
            ))}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 20 }}>
              {isLoggedIn ? (
                <Link
                  href="/dashboard"
                  style={{
                    textAlign: 'center', padding: '13px', borderRadius: 12,
                    background: '#5b52e8', color: 'white', fontSize: 15,
                    fontWeight: 600, textDecoration: 'none', fontFamily: 'DM Sans, sans-serif',
                    boxShadow: '0 4px 14px rgba(91,82,232,0.30)',
                  }}
                >
                  Go to Dashboard →
                </Link>
              ) : (
                <>
                  <Link
                    href="/auth/login"
                    style={{
                      textAlign: 'center', padding: '13px', borderRadius: 12,
                      background: '#efece7', color: '#1c1917', fontSize: 15,
                      fontWeight: 600, textDecoration: 'none', border: '1px solid #cdc8c0',
                      fontFamily: 'DM Sans, sans-serif',
                    }}
                  >
                    Sign in
                  </Link>
                  <Link
                    href="/auth/signup"
                    style={{
                      textAlign: 'center', padding: '13px', borderRadius: 12,
                      background: '#5b52e8', color: 'white', fontSize: 15,
                      fontWeight: 600, textDecoration: 'none', fontFamily: 'DM Sans, sans-serif',
                      boxShadow: '0 4px 14px rgba(91,82,232,0.30)',
                    }}
                  >
                    Start Free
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
