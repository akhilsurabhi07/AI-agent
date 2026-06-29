'use client';
import Link from 'next/link';
import { LayoutDashboard, FileText, FilePlus, Palette, BarChart, Bot, MessageSquare, Zap, Users, Folder, Settings, Crown, LogOut, Sparkles } from 'lucide-react';
import { usePathname, useRouter } from 'next/navigation';
import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';

const nav = [
  { icon: <LayoutDashboard size={18} />, label: 'Overview',       href: '/dashboard' },
  { icon: <FileText size={18} />,        label: 'My Resumes',     href: '/dashboard/resumes' },
  { icon: <FilePlus size={18} />,        label: 'Create Resume',  href: '/dashboard/resume-builder' },
  { icon: <Palette size={18} />,         label: 'Templates',      href: '/templates' },
  { icon: <BarChart size={18} />,        label: 'ATS Score',      href: '/dashboard/ats-score' },
  { icon: <Bot size={18} />,             label: 'Job Agent',      href: '/dashboard/agent',        badge: 'NEW' },
  { icon: <MessageSquare size={18} />,   label: 'AI Assistant',   href: '/dashboard/ai-assistant', pro: true },
  { icon: <Zap size={18} />,             label: 'Chrome Agent',   href: '/dashboard/chrome-agent', badge: 'LIVE' },
  { icon: <Users size={18} />,           label: 'Career Hub',    href: '/dashboard/career-hub',  pro: true },
  { icon: <Folder size={18} />,          label: 'BTech Projects',  href: '/dashboard/btech-projects', pro: true },
  { icon: <Settings size={18} />,        label: 'Settings',      href: '/dashboard/settings' },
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
  const planAccent = isPremium ? '#d4a017' : 'var(--accent-primary)';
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
      <div style={{ padding: '20px 20px 16px', borderBottom: '1px solid var(--card-hover)', flexShrink: 0 }}>
        <Link href="/" style={{ display: 'flex', alignItems: 'center', gap: 10, textDecoration: 'none' }}>
          
          <span style={{ fontFamily: 'Syne, sans-serif', fontSize: 22, fontWeight: 700, color: 'var(--text-primary)' }}>
            Re<span style={{ color: 'var(--accent-primary)' }}>shire</span>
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
              <span style={{ fontSize: 16, width: 20, textAlign: 'center', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{item.icon}</span>
              <span style={{ flex: 1 }}>{item.label}</span>
              {(item as any).badge && !(item as any).pro && (
                <span style={{ fontSize: 10, fontWeight: 700, padding: '2px 7px', borderRadius: 99, background: 'rgba(22,163,74,0.12)', color: '#16a34a', border: '1px solid rgba(22,163,74,0.25)' }}>{(item as any).badge}</span>
              )}
              {item.pro && (
                <span style={{ fontSize: 10, fontWeight: 700, padding: '2px 7px', borderRadius: 99, background: 'rgba(200,169,81,0.12)', color: 'var(--accent-primary)', border: '1px solid rgba(200,169,81,0.2)' }}>PRO</span>
              )}
              {active && <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="var(--accent-primary)" strokeWidth="2.5"><path d="M9 18l6-6-6-6" /></svg>}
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
              : isPro ? 'var(--accent-primary)' : 'var(--card-hover)',
            boxShadow: isPremium ? '0 1px 6px rgba(212,160,23,0.4)' : isPro ? '0 1px 6px rgba(59,130,246,0.3)' : 'none',
          }}>
            {isPremium ? <Crown size={14} /> : isPro ? <Zap size={14} /> : '🆓'}
          </div>
          <span style={{ fontSize: 12, fontWeight: 700, fontFamily: 'DM Sans, sans-serif',
            color: isPremium ? '#b7860d' : isPro ? 'var(--accent-primary)' : 'var(--text-secondary)',
            background: isPremium ? 'linear-gradient(90deg,#d4a017,#f59e0b)' : undefined,
            WebkitBackgroundClip: isPremium ? 'text' : undefined,
            WebkitTextFillColor: isPremium ? 'transparent' : undefined,
          }}>
            {isPremium ? '✦ Gold Plan' : isPro ? '⚡ Pro Plan' : 'Free Plan'}
          </span>
          {isPro && (
            <span style={{ marginLeft: 'auto', fontSize: 10, fontWeight: 700, padding: '2px 7px', borderRadius: 99,
              background: isPremium ? 'rgba(212,160,23,0.18)' : 'rgba(59,130,246,0.15)',
              color: isPremium ? '#b7860d' : 'var(--accent-primary)',
              border: `1px solid ${isPremium ? 'rgba(212,160,23,0.35)' : 'rgba(59,130,246,0.30)'}` }}>
              ACTIVE
            </span>
          )}
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 5 }}>
          <span style={{ fontSize: 11, color: 'var(--text-secondary)', fontFamily: 'DM Sans, sans-serif' }}>AI Credits</span>
          <span style={{ fontSize: 11, fontWeight: 600, color: isPremium ? '#b7860d' : isPro ? 'var(--accent-primary)' : 'var(--text-secondary)', fontFamily: 'DM Sans, sans-serif' }}>{credits.used}/{credits.limit}</span>
        </div>
        <div style={{ height: 5, background: 'var(--border)', borderRadius: 99, overflow: 'hidden' }}>
          <div style={{ height: '100%', borderRadius: 99,
            width: `${Math.min(100, (credits.used / (credits.limit || 1)) * 100)}%`,
            background: isPremium ? 'linear-gradient(90deg,#d4a017,#f59e0b,#fbbf24)' : isPro ? 'linear-gradient(90deg,var(--accent-primary),#6366f1)' : 'linear-gradient(90deg,var(--text-muted),var(--border))' }} />
        </div>
        {!isPro && (
          <Link href="/dashboard/settings" className="sb-upgrade-btn">Upgrade to Pro — ₹79/mo</Link>
        )}
      </div>

      {/* User row */}
      <div style={{ padding: '12px 16px 16px', borderTop: '1px solid var(--card-hover)', flexShrink: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{ width: 34, height: 34, borderRadius: '50%', background: 'linear-gradient(135deg, var(--accent-primary), var(--accent-muted))', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, fontWeight: 700, color: 'var(--text-primary)', flexShrink: 0 }}>{initials}</div>
          <div style={{ minWidth: 0, flex: 1 }}>
            <p style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)', fontFamily: 'DM Sans, sans-serif', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', margin: 0 }}>{userName || 'Loading...'}</p>
            <p style={{ fontSize: 11, color: 'var(--text-muted)', fontFamily: 'DM Sans, sans-serif', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', margin: 0 }}>{userEmail}</p>
          </div>
          <button onClick={handleSignOut} title="Sign out" className="sb-signout"
            style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 4, color: 'var(--text-muted)', display: 'flex', alignItems: 'center', flexShrink: 0 }}>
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
          margin-bottom: 2px; color: var(--text-secondary);
        }
        .sb-link:hover  { background: var(--bg); color: var(--text-primary); }
        .sb-active      { background: rgba(200,169,81,0.08) !important; color: var(--accent-primary) !important; border-color: rgba(200,169,81,0.18) !important; font-weight: 600; }
        .sb-signout:hover { color: #ef4444 !important; }
        .sb-upgrade-btn {
          display: block; text-align: center; padding: 10px; border-radius: 10px;
          background: var(--accent-primary); color: var(--text-primary); font-size: 13px; font-weight: 600;
          text-decoration: none; font-family: 'DM Sans', sans-serif;
          transition: all 0.2s; margin-top: 10px;
        }
        .sb-upgrade-btn:hover { background: var(--accent-secondary); }

        /* ── Desktop: fixed left panel ── */
        .sb-desktop-wrap {
          width: 240px; min-height: 100vh;
          background: var(--card);
          border-right: 1px solid var(--border);
          position: fixed; left: 0; top: 0;
          z-index: 40; display: flex; flex-direction: column;
          box-shadow: 2px 0 8px rgba(0,0,0,0.04);
        }

        /* ── Mobile: fixed top bar ── */
        .sb-topbar {
          display: none;
          position: fixed; top: 0; left: 0; right: 0; height: 56px;
          background: var(--card); border-bottom: 1px solid var(--border);
          z-index: 50; align-items: center; padding: 0 16px; gap: 12px;
          box-shadow: 0 2px 8px rgba(0,0,0,0.06);
        }

        /* ── Mobile: drawer ── */
        .sb-drawer-wrap {
          display: none;
          position: fixed; top: 0; left: 0; bottom: 0; width: 280px;
          background: var(--card); border-right: 1px solid var(--border);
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
        .sb-backdrop.open { display: block; opacity: 1; }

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
        }
      `}</style>

      {/* Desktop */}
      <aside className="sb-desktop-wrap">{body}</aside>

      {/* Mobile top bar */}
      <div className="sb-topbar">
        <button className="sb-ham" onClick={() => setOpen(true)} aria-label="Open menu">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="var(--text-secondary)" strokeWidth="2">
            <path d="M3 12h18M3 6h18M3 18h18" />
          </svg>
        </button>
        <Link href="/" style={{ display: 'flex', alignItems: 'center', gap: 8, textDecoration: 'none' }}>
          
          <span style={{ fontFamily: 'Syne, sans-serif', fontSize: 20, fontWeight: 700, color: 'var(--text-primary)' }}>
            Re<span style={{ color: 'var(--accent-primary)' }}>shire</span>
          </span>
        </Link>
        <div style={{ marginLeft: 'auto', width: 32, height: 32, borderRadius: '50%', background: 'linear-gradient(135deg, var(--accent-primary), var(--accent-muted))', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 700, color: 'var(--text-primary)' }}>
          {initials}
        </div>
      </div>

      {/* Backdrop */}
      <div className={`sb-backdrop${open ? ' open' : ''}`} onClick={() => setOpen(false)} />

      {/* Mobile drawer */}
      <aside className={`sb-drawer-wrap${open ? ' open' : ''}`}>
        <div style={{ position: 'absolute', top: 12, right: 12, zIndex: 1 }}>
          <button className="sb-ham" onClick={() => setOpen(false)} aria-label="Close menu">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--text-secondary)" strokeWidth="2">
              <path d="M18 6L6 18M6 6l12 12" />
            </svg>
          </button>
        </div>
        {body}
      </aside>
    </>
  );
}



