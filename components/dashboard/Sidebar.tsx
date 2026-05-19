'use client';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';

const nav = [
  { icon: '⊞', label: 'Overview',        href: '/dashboard' },
  { icon: '📄', label: 'My Resumes',      href: '/dashboard/resumes' },
  { icon: '✚', label: 'Create Resume',   href: '/dashboard/resume-builder' },
  { icon: '🎨', label: 'Templates',       href: '/templates' },
  { icon: '📊', label: 'ATS Score',       href: '/dashboard/ats-score' },
  { icon: '🤖', label: 'Job Agent',       href: '/dashboard/agent', badge: 'NEW' },
  { icon: '💬', label: 'AI Assistant',    href: '/dashboard/ai-assistant', pro: true },
  { icon: '🧩', label: 'Chrome Ext.',     href: '/dashboard/job-analyzer',  pro: true },
  { icon: '⚙', label: 'Settings',        href: '/dashboard/settings' },
];

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const [credits, setCredits] = useState({ used: 0, limit: 10 });
  const [userEmail, setUserEmail] = useState('');
  const [userName, setUserName] = useState('');
  const [plan, setPlan] = useState('free');

  const isPro = plan !== 'free';
  const isPremium = plan === 'premium';

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    router.push('/auth/login');
  };

  // Redirect to login on sign-out OR when Supabase fires SIGNED_OUT after
  // a failed background token refresh (stale refresh token in localStorage).
  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event) => {
      if (event === 'SIGNED_OUT') {
        router.push('/auth/login');
      }
    });
    return () => subscription.unsubscribe();
  }, [router]);

  useEffect(() => {
    const fetchProfile = async () => {
      const { data: { session }, error } = await supabase.auth.getSession();
      if (error || !session) {
        await supabase.auth.signOut();
        router.push('/auth/login');
        return;
      }

      setUserEmail(session.user.email ?? '');

      // Fetch credits + plan
      const res = await fetch('/api/credits', {
        headers: { Authorization: `Bearer ${session.access_token}` }
      });
      const data = await res.json();
      if (data.success) {
        setCredits({ used: data.used, limit: data.limit });
        setPlan(data.plan ?? 'free');
      }

      // Fetch name from profile
      const { data: profile } = await supabase
        .from('profiles')
        .select('name')
        .eq('id', session.user.id)
        .single();
      if (profile?.name) setUserName(profile.name);
      else setUserName(session.user.email?.split('@')[0] ?? 'User');
    };
    fetchProfile();
  }, [pathname]);

  const initials = userName
    ? userName.split(' ').map((w: string) => w[0]).join('').toUpperCase().slice(0, 2)
    : '..';

  return (
    <>
      <style>{`
        .sb-link {
          display: flex; align-items: center; gap: 12px;
          padding: 11px 14px; border-radius: 12px; text-decoration: none;
          font-size: 14px; font-weight: 500; font-family: 'DM Sans', sans-serif;
          transition: all 0.18s ease; border: 1px solid transparent; margin-bottom: 2px;
        }
        .sb-link:hover { background: #efece7; color: #1c1917; }
        .sb-active { background: rgba(91,82,232,0.08); color: #5b52e8; border-color: rgba(91,82,232,0.18); font-weight: 600; }
        .sb-inactive { color: #57534e; }
        .upgrade-btn {
          display: block; text-align: center; padding: 10px; border-radius: 10px;
          background: #5b52e8; color: white; font-size: 13px; font-weight: 600;
          text-decoration: none; font-family: 'DM Sans', sans-serif; transition: all 0.2s;
        }
        .upgrade-btn:hover { background: #4f47d0; transform: translateY(-1px); }
      `}</style>

      <aside style={{
        width: 240, minHeight: '100vh', background: '#faf7f4',
        borderRight: '1px solid #cdc8c0', position: 'fixed', left: 0, top: 0, zIndex: 40,
        display: 'flex', flexDirection: 'column', boxShadow: '2px 0 8px rgba(0,0,0,0.04)',
      }}>
        {/* Logo */}
        <div style={{ padding: '20px 20px 16px', borderBottom: '1px solid #e8e4de' }}>
          <Link href="/" style={{ display: 'flex', alignItems: 'center', gap: 10, textDecoration: 'none' }}>
            <div style={{
              width: 34, height: 34, borderRadius: 10,
              background: 'linear-gradient(135deg, #5b52e8, #a78bfa)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              boxShadow: '0 2px 8px rgba(91,82,232,0.28)',
            }}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="white">
                <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" />
              </svg>
            </div>
            <span style={{ fontFamily: 'Syne, sans-serif', fontSize: 17, fontWeight: 700, color: '#1c1917' }}>
              Resume<span style={{ color: '#5b52e8' }}>AI</span>
            </span>
          </Link>
        </div>

        {/* Nav links */}
        <nav style={{ flex: 1, padding: '16px 12px' }}>
          {nav.map(item => {
            const active = item.href === '/dashboard'
              ? pathname === '/dashboard'
              : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`sb-link ${active ? 'sb-active' : 'sb-inactive'}`}
              >
                <span style={{ fontSize: 16, width: 20, textAlign: 'center', flexShrink: 0 }}>
                  {item.icon}
                </span>
                <span style={{ flex: 1 }}>{item.label}</span>
                {(item as any).badge && !(item as any).pro && (
                  <span style={{
                    fontSize: 10, fontWeight: 700, padding: '2px 7px', borderRadius: 99,
                    background: 'rgba(22,163,74,0.12)', color: '#16a34a',
                    border: '1px solid rgba(22,163,74,0.25)',
                  }}>{(item as any).badge}</span>
                )}
                {item.pro && (
                  <span style={{
                    fontSize: 10, fontWeight: 700, padding: '2px 7px', borderRadius: 99,
                    background: 'rgba(91,82,232,0.12)', color: '#5b52e8',
                    border: '1px solid rgba(91,82,232,0.2)',
                  }}>PRO</span>
                )}
                {active && (
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#5b52e8" strokeWidth="2.5">
                    <path d="M9 18l6-6-6-6" />
                  </svg>
                )}
              </Link>
            );
          })}
        </nav>

        {/* Plan banner */}
        <div style={{
          margin: '0 12px 12px', padding: '16px',
          background: isPremium ? 'rgba(217,119,6,0.06)' : isPro ? 'rgba(22,163,74,0.06)' : 'rgba(91,82,232,0.06)',
          border: `1px solid ${isPremium ? 'rgba(217,119,6,0.22)' : isPro ? 'rgba(22,163,74,0.18)' : 'rgba(91,82,232,0.15)'}`,
          borderRadius: 14,
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 6 }}>
            <span style={{ fontSize: 13 }}>{isPremium ? '👑' : isPro ? '⚡' : '🆓'}</span>
            <span style={{ fontSize: 12, fontWeight: 700, color: isPremium ? '#d97706' : isPro ? '#16a34a' : '#5b52e8', fontFamily: 'DM Sans, sans-serif' }}>
              {isPremium ? 'Premium Plan' : isPro ? 'Pro Plan' : 'Free Plan'}
            </span>
          </div>
          <div style={{ marginBottom: !isPro ? 10 : 0 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 5 }}>
              <span style={{ fontSize: 11, color: '#57534e', fontFamily: 'DM Sans, sans-serif' }}>AI Credits</span>
              <span style={{ fontSize: 11, color: '#57534e', fontFamily: 'DM Sans, sans-serif' }}>
                {credits.used}/{credits.limit}
              </span>
            </div>
            <div style={{ height: 5, background: '#dedad3', borderRadius: 99, overflow: 'hidden' }}>
              <div style={{
                height: '100%',
                width: `${Math.min(100, (credits.used / (credits.limit || 1)) * 100)}%`,
                background: isPremium
                  ? 'linear-gradient(90deg,#d97706,#fbbf24)'
                  : isPro
                    ? 'linear-gradient(90deg,#16a34a,#4ade80)'
                    : 'linear-gradient(90deg,#5b52e8,#a78bfa)',
                borderRadius: 99,
              }} />
            </div>
          </div>
          {!isPro && (
            <Link href="/dashboard/settings" className="upgrade-btn" style={{ marginTop: 10, display: 'block' }}>
              Upgrade to Pro — ₹79/mo
            </Link>
          )}
        </div>

        {/* User */}
        <div style={{ padding: '12px 16px 16px', borderTop: '1px solid #e8e4de' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{
              width: 34, height: 34, borderRadius: '50%',
              background: 'linear-gradient(135deg, #5b52e8, #a78bfa)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 13, fontWeight: 700, color: 'white', fontFamily: 'Syne, sans-serif', flexShrink: 0,
            }}>{initials}</div>
            <div style={{ minWidth: 0, flex: 1 }}>
              <p style={{ fontSize: 13, fontWeight: 600, color: '#1c1917', fontFamily: 'DM Sans, sans-serif', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', margin: 0 }}>
                {userName || 'Loading...'}
              </p>
              <p style={{ fontSize: 11, color: '#a8a29e', fontFamily: 'DM Sans, sans-serif', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', margin: 0 }}>
                {userEmail || ''}
              </p>
            </div>
            <button
              onClick={handleSignOut}
              title="Sign out"
              style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 4, color: '#a8a29e', display: 'flex', alignItems: 'center', flexShrink: 0 }}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                <polyline points="16 17 21 12 16 7" />
                <line x1="21" y1="12" x2="9" y2="12" />
              </svg>
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}