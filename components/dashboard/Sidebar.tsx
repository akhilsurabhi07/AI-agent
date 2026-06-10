'use client';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';

const nav = [
  { icon: '⊞', label: 'Overview',       href: '/dashboard' },
  { icon: '📄', label: 'My Resumes',     href: '/dashboard/resumes' },
  { icon: '✚', label: 'Create Resume',  href: '/dashboard/resume-builder' },
  { icon: '🎨', label: 'Templates',      href: '/templates' },
  { icon: '📊', label: 'ATS Score',      href: '/dashboard/ats-score' },
  { icon: '🤖', label: 'Job Agent',      href: '/dashboard/agent',        badge: 'NEW' },
  { icon: '💬', label: 'AI Assistant',   href: '/dashboard/ai-assistant', pro: true },
  { icon: '🧩', label: 'Chrome Ext.',    href: '/dashboard/job-analyzer', pro: true },
  { icon: '👥', label: 'HR Database',    href: '/dashboard/hr-database',  pro: true },
  { icon: '📁', label: 'BTech Projects',  href: '/dashboard/btech-projects', pro: true },
  { icon: '⚙',  label: 'Settings',      href: '/dashboard/settings' },
];

export default function Sidebar() {
  const pathname  = usePathname();
  const router    = useRouter();
  const [open, setOpen]           = useState(false);
  const [credits, setCredits]     = useState({ used: 0, limit: 10 });
  const [userEmail, setUserEmail] = useState('');
  const [userName, setUserName]   = useState('');
  const [plan, setPlan]           = useState('free');

  const isPro     = plan !== 'free';
  const isPremium = plan === 'premium';
  // Gold for premium, Blue for pro
  const planAccent = isPremium ? '#d4a017' : '#3b82f6';
  const planAccentBg = isPremium ? 'rgba(212,160,23,0.08)' : 'rgba(59,130,246,0.08)';
  const planAccentBorder = isPremium ? 'rgba(212,160,23,0.30)' : 'rgba(59,130,246,0.25)';

  useEffect(() => { setOpen(false); }, [pathname]);

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    router.push('/auth/login');
  };

  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event) => {
      if (event === 'SIGNED_OUT') router.push('/auth/login');
    });
    return () => subscription.unsubscribe();
  }, [router]);

  useEffect(() => {
    const fetchProfile = async () => {
      const { data: { session }, error } = await supabase.auth.getSession();
      if (error || !session) { await supabase.auth.signOut(); router.push('/auth/login'); return; }
      setUserEmail(session.user.email ?? '');
      const res  = await fetch('/api/credits', { headers: { Authorization: `Bearer ${session.access_token}` } });
      const data = await res.json();
      if (data.success) { setCredits({ used: data.used, limit: data.limit }); setPlan(data.plan ?? 'free'); }
      const { data: profile } = await supabase.from('profiles').select('name').eq('id', session.user.id).single();
      setUserName(profile?.name || session.user.email?.split('@')[0] || 'User');
    };
    fetchProfile();
  }, [pathname, router]);

  const initials = userName
    ? userName.split(' ').map((w: string) => w[0]).join('').toUpperCase().slice(0, 2)
    : '..';

  /* ── Shared sidebar body ─────────────────────────── */
  const body = (
    <>
      {/* Logo */}
      <div style={{ padding: '20px 20px 16px', borderBottom: '1px solid #e8e4de', flexShrink: 0 }}>
        <Link href="/" style={{ display: 'flex', alignItems: 'center', gap: 10, textDecoration: 'none' }}>
          <div style={{ width: 34, height: 34, borderRadius: 10, background: 'linear-gradient(135deg, #5b52e8, #a78bfa)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 2px 8px rgba(91,82,232,0.28)' }}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="white"><path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" /></svg>
          </div>
          <span style={{ fontFamily: 'Syne, sans-serif', fontSize: 17, fontWeight: 700, color: '#1c1917' }}>
            Resume<span style={{ color: '#5b52e8' }}>AI</span>
          </span>
        </Link>
      </div>

      {/* Nav links */}
      <nav style={{ flex: 1, padding: '16px 12px', overflowY: 'auto' }}>
        {nav.map(item => {
          const active = item.href === '/dashboard'
            ? pathname === '/dashboard'
            : pathname.startsWith(item.href);
          return (
            <Link key={item.href} href={item.href}
              className={`sb-link${active ? ' sb-active' : ''}`}>
              <span style={{ fontSize: 16, width: 20, textAlign: 'center', flexShrink: 0 }}>{item.icon}</span>
              <span style={{ flex: 1 }}>{item.label}</span>
              {(item as any).badge && !(item as any).pro && (
                <span style={{ fontSize: 10, fontWeight: 700, padding: '2px 7px', borderRadius: 99, background: 'rgba(22,163,74,0.12)', color: '#16a34a', border: '1px solid rgba(22,163,74,0.25)' }}>{(item as any).badge}</span>
              )}
              {item.pro && (
                <span style={{ fontSize: 10, fontWeight: 700, padding: '2px 7px', borderRadius: 99, background: 'rgba(91,82,232,0.12)', color: '#5b52e8', border: '1px solid rgba(91,82,232,0.2)' }}>PRO</span>
              )}
              {active && <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#5b52e8" strokeWidth="2.5"><path d="M9 18l6-6-6-6" /></svg>}
            </Link>
          );
        })}
      </nav>

      {/* Plan banner */}
      <div style={{ margin: '0 12px 12px', padding: '16px', borderRadius: 14, flexShrink: 0,
        background: isPremium ? 'rgba(212,160,23,0.08)' : isPro ? 'rgba(59,130,246,0.08)' : 'rgba(87,83,78,0.06)',
        border: `1.5px solid ${isPremium ? 'rgba(212,160,23,0.35)' : isPro ? 'rgba(59,130,246,0.28)' : 'rgba(87,83,78,0.15)'}`,
        boxShadow: isPremium ? '0 2px 12px rgba(212,160,23,0.12)' : isPro ? '0 2px 12px rgba(59,130,246,0.10)' : 'none' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 8 }}>
          <div style={{
            width: 22, height: 22, borderRadius: 6, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12,
            background: isPremium
              ? 'linear-gradient(135deg, #d4a017, #f59e0b)'
              : isPro ? '#3b82f6' : '#e8e4de',
            boxShadow: isPremium ? '0 1px 6px rgba(212,160,23,0.4)' : isPro ? '0 1px 6px rgba(59,130,246,0.3)' : 'none',
          }}>
            {isPremium ? '👑' : isPro ? '⚡' : '🆓'}
          </div>
          <span style={{ fontSize: 12, fontWeight: 700, fontFamily: 'DM Sans, sans-serif',
            color: isPremium ? '#b7860d' : isPro ? '#2563eb' : '#78716c',
            background: isPremium ? 'linear-gradient(90deg,#d4a017,#f59e0b)' : undefined,
            WebkitBackgroundClip: isPremium ? 'text' : undefined,
            WebkitTextFillColor: isPremium ? 'transparent' : undefined,
          }}>
            {isPremium ? '✦ Gold Plan' : isPro ? '⚡ Pro Plan' : 'Free Plan'}
          </span>
          {isPro && (
            <span style={{ marginLeft: 'auto', fontSize: 10, fontWeight: 700, padding: '2px 7px', borderRadius: 99,
              background: isPremium ? 'rgba(212,160,23,0.18)' : 'rgba(59,130,246,0.15)',
              color: isPremium ? '#b7860d' : '#2563eb',
              border: `1px solid ${isPremium ? 'rgba(212,160,23,0.35)' : 'rgba(59,130,246,0.30)'}` }}>
              ACTIVE
            </span>
          )}
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 5 }}>
          <span style={{ fontSize: 11, color: '#57534e', fontFamily: 'DM Sans, sans-serif' }}>AI Credits</span>
          <span style={{ fontSize: 11, fontWeight: 600, color: isPremium ? '#b7860d' : isPro ? '#2563eb' : '#57534e', fontFamily: 'DM Sans, sans-serif' }}>{credits.used}/{credits.limit}</span>
        </div>
        <div style={{ height: 5, background: '#dedad3', borderRadius: 99, overflow: 'hidden' }}>
          <div style={{ height: '100%', borderRadius: 99,
            width: `${Math.min(100, (credits.used / (credits.limit || 1)) * 100)}%`,
            background: isPremium ? 'linear-gradient(90deg,#d4a017,#f59e0b,#fbbf24)' : isPro ? 'linear-gradient(90deg,#3b82f6,#6366f1)' : 'linear-gradient(90deg,#a8a29e,#cdc8c0)' }} />
        </div>
        {!isPro && (
          <Link href="/dashboard/settings" className="sb-upgrade-btn">Upgrade to Pro — ₹79/mo</Link>
        )}
      </div>

      {/* User row */}
      <div style={{ padding: '12px 16px 16px', borderTop: '1px solid #e8e4de', flexShrink: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{ width: 34, height: 34, borderRadius: '50%', background: 'linear-gradient(135deg, #5b52e8, #a78bfa)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, fontWeight: 700, color: 'white', flexShrink: 0 }}>{initials}</div>
          <div style={{ minWidth: 0, flex: 1 }}>
            <p style={{ fontSize: 13, fontWeight: 600, color: '#1c1917', fontFamily: 'DM Sans, sans-serif', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', margin: 0 }}>{userName || 'Loading...'}</p>
            <p style={{ fontSize: 11, color: '#a8a29e', fontFamily: 'DM Sans, sans-serif', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', margin: 0 }}>{userEmail}</p>
          </div>
          <button onClick={handleSignOut} title="Sign out" className="sb-signout"
            style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 4, color: '#a8a29e', display: 'flex', alignItems: 'center', flexShrink: 0 }}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" /><polyline points="16 17 21 12 16 7" /><line x1="21" y1="12" x2="9" y2="12" />
            </svg>
          </button>
        </div>
      </div>
    </>
  );

  return (
    <>
      <style>{`
        /* ── Base sidebar styles ── */
        .sb-link {
          display: flex; align-items: center; gap: 12px;
          padding: 11px 14px; border-radius: 12px; text-decoration: none;
          font-size: 14px; font-weight: 500; font-family: 'DM Sans', sans-serif;
          transition: all 0.18s ease; border: 1px solid transparent;
          margin-bottom: 2px; color: #57534e;
        }
        .sb-link:hover  { background: #efece7; color: #1c1917; }
        .sb-active      { background: rgba(91,82,232,0.08) !important; color: #5b52e8 !important; border-color: rgba(91,82,232,0.18) !important; font-weight: 600; }
        .sb-signout:hover { color: #ef4444 !important; }
        .sb-upgrade-btn {
          display: block; text-align: center; padding: 10px; border-radius: 10px;
          background: #5b52e8; color: white; font-size: 13px; font-weight: 600;
          text-decoration: none; font-family: 'DM Sans', sans-serif;
          transition: all 0.2s; margin-top: 10px;
        }
        .sb-upgrade-btn:hover { background: #4f47d0; }

        /* ── Desktop: fixed left panel ── */
        .sb-desktop-wrap {
          width: 240px; min-height: 100vh;
          background: #faf7f4;
          border-right: 1px solid #cdc8c0;
          position: fixed; left: 0; top: 0;
          z-index: 40; display: flex; flex-direction: column;
          box-shadow: 2px 0 8px rgba(0,0,0,0.04);
        }

        /* ── Mobile: fixed top bar ── */
        .sb-topbar {
          display: none;
          position: fixed; top: 0; left: 0; right: 0; height: 56px;
          background: #faf7f4; border-bottom: 1px solid #cdc8c0;
          z-index: 50; align-items: center; padding: 0 16px; gap: 12px;
          box-shadow: 0 2px 8px rgba(0,0,0,0.06);
        }

        /* ── Mobile: drawer ── */
        .sb-drawer-wrap {
          display: none;
          position: fixed; top: 0; left: 0; bottom: 0; width: 280px;
          background: #faf7f4; border-right: 1px solid #cdc8c0;
          z-index: 60; flex-direction: column;
          box-shadow: 4px 0 24px rgba(0,0,0,0.14);
          transform: translateX(-100%);
          transition: transform 0.28s cubic-bezier(0.4,0,0.2,1);
        }
        .sb-drawer-wrap.open { transform: translateX(0); }

        /* ── Backdrop ── */
        .sb-backdrop {
          display: none; position: fixed; inset: 0;
          background: rgba(0,0,0,0.45); z-index: 55;
          opacity: 0; transition: opacity 0.28s ease;
        }
        .sb-backdrop.open { opacity: 1; }

        /* ── Hamburger ── */
        .sb-ham {
          background: none; border: none; cursor: pointer;
          padding: 8px; border-radius: 8px; display: flex;
          align-items: center; transition: background 0.15s;
        }
        .sb-ham:hover { background: rgba(0,0,0,0.06); }

        /* ── Responsive switches ── */
        @media (max-width: 768px) {
          .sb-desktop-wrap { display: none; }
          .sb-topbar        { display: flex; }
          .sb-drawer-wrap   { display: flex; }
          .sb-backdrop      { display: block; }
        }
      `}</style>

      {/* Desktop */}
      <aside className="sb-desktop-wrap">{body}</aside>

      {/* Mobile top bar */}
      <div className="sb-topbar">
        <button className="sb-ham" onClick={() => setOpen(true)} aria-label="Open menu">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#57534e" strokeWidth="2">
            <path d="M3 12h18M3 6h18M3 18h18" />
          </svg>
        </button>
        <Link href="/" style={{ display: 'flex', alignItems: 'center', gap: 8, textDecoration: 'none' }}>
          <div style={{ width: 28, height: 28, borderRadius: 8, background: 'linear-gradient(135deg, #5b52e8, #a78bfa)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <svg width="13" height="13" viewBox="0 0 24 24" fill="white"><path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" /></svg>
          </div>
          <span style={{ fontFamily: 'Syne, sans-serif', fontSize: 16, fontWeight: 700, color: '#1c1917' }}>
            Resume<span style={{ color: '#5b52e8' }}>AI</span>
          </span>
        </Link>
        <div style={{ marginLeft: 'auto', width: 32, height: 32, borderRadius: '50%', background: 'linear-gradient(135deg, #5b52e8, #a78bfa)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 700, color: 'white' }}>
          {initials}
        </div>
      </div>

      {/* Backdrop */}
      <div className={`sb-backdrop${open ? ' open' : ''}`} onClick={() => setOpen(false)} />

      {/* Mobile drawer */}
      <aside className={`sb-drawer-wrap${open ? ' open' : ''}`}>
        <div style={{ position: 'absolute', top: 12, right: 12, zIndex: 1 }}>
          <button className="sb-ham" onClick={() => setOpen(false)} aria-label="Close menu">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#57534e" strokeWidth="2">
              <path d="M18 6L6 18M6 6l12 12" />
            </svg>
          </button>
        </div>
        {body}
      </aside>
    </>
  );
}
