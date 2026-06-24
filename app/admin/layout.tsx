"use client";
import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import Link from "next/link";
import { supabase } from "@/lib/supabase";

const ADMIN_EMAIL = "admin@reshire.in";

const navItems = [
  { href: "/admin/dashboard", label: "Overview",  icon: "📊" },
  { href: "/admin/users",     label: "Members",   icon: "👥" },
  { href: "/admin/payments",  label: "Payments",  icon: "💳" },
  { href: "/admin/jobs",      label: "Chrome Agent", icon: "🤖" },
  { href: "/admin/emails",    label: "Emails",    icon: "📧" },
  { href: "/admin/domains",   label: "Domains",   icon: "🌐" },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const router   = useRouter();
  const pathname = usePathname();
  const [checking, setChecking] = useState(true);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [adminEmail, setAdminEmail] = useState("");

  useEffect(() => { setDrawerOpen(false); }, [pathname]);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (!session || session.user.email !== ADMIN_EMAIL) {
        if (typeof window !== "undefined") {
          localStorage.setItem("auth_next", window.location.pathname + window.location.search);
        }
        router.replace("/auth/login");
      } else {
        setAdminEmail(session.user.email ?? "");
        setChecking(false);
      }
    });
  }, [router]);

  if (checking) {
    return (
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", minHeight: "100vh", background: "#0f0e0d" }}>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 16 }}>
          <div style={{ width: 44, height: 44, border: "3px solid rgba(91,82,232,0.2)", borderTopColor: "#5b52e8", borderRadius: "50%", animation: "spin 0.8s linear infinite" }} />
          <p style={{ fontSize: 13, color: "#78716c", fontFamily: "DM Sans, sans-serif", margin: 0 }}>Verifying admin access…</p>
        </div>
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </div>
    );
  }

  const sidebarBody = (
    <>
      {/* Logo */}
      <div style={{ padding: "24px 20px 20px", borderBottom: "1px solid rgba(255,255,255,0.06)", flexShrink: 0 }}>
        <Link href="/dashboard" style={{ display: "flex", alignItems: "center", gap: 10, textDecoration: "none", marginBottom: 18 }}>
          <div style={{ width: 32, height: 32, borderRadius: 10, background: "linear-gradient(135deg, #5b52e8, #a78bfa)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14 }}>⚡</div>
          <div>
            <p style={{ fontSize: 14, fontWeight: 800, color: "#fff", margin: 0, fontFamily: "Syne, sans-serif" }}>ReshireAI</p>
            <p style={{ fontSize: 10, color: "#78716c", margin: 0 }}>Admin Console</p>
          </div>
        </Link>
        <div style={{ padding: "8px 12px", borderRadius: 10, background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.06)" }}>
          <p style={{ fontSize: 10, fontWeight: 700, color: "#78716c", textTransform: "uppercase", letterSpacing: "0.1em", margin: "0 0 2px" }}>Signed in as</p>
          <p style={{ fontSize: 11, color: "#a8a29e", margin: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{adminEmail}</p>
        </div>
      </div>

      {/* Nav */}
      <nav style={{ flex: 1, padding: "16px 12px", overflowY: "auto" }}>
        <p style={{ fontSize: 10, fontWeight: 700, color: "#44403c", textTransform: "uppercase", letterSpacing: "0.12em", padding: "0 10px", marginBottom: 8 }}>Navigation</p>
        {navItems.map((item) => {
          const active = pathname === item.href || (item.href !== "/admin" && pathname.startsWith(item.href));
          return (
            <Link key={item.href} href={item.href} className={`adm-nav-link${active ? " adm-nav-active" : ""}`}>
              <span style={{ fontSize: 15, width: 22, textAlign: "center", flexShrink: 0 }}>{item.icon}</span>
              <span style={{ flex: 1 }}>{item.label}</span>
              {active && (
                <div style={{ width: 6, height: 6, borderRadius: "50%", background: "#5b52e8" }} />
              )}
            </Link>
          );
        })}
      </nav>

      {/* Footer */}
      <div style={{ padding: "12px 12px 20px", borderTop: "1px solid rgba(255,255,255,0.06)", flexShrink: 0 }}>
        <Link href="/dashboard" className="adm-nav-link" style={{ marginBottom: 8 }}>
          <span style={{ fontSize: 15 }}>↩</span>
          <span>Back to App</span>
        </Link>
        <button
          onClick={async () => { await supabase.auth.signOut(); router.push("/auth/login"); }}
          className="adm-nav-link"
          style={{ width: "100%", textAlign: "left", cursor: "pointer", color: "#ef4444", border: "none", background: "none" }}
        >
          <span style={{ fontSize: 15 }}>🚪</span>
          <span>Sign Out</span>
        </button>
      </div>
    </>
  );

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;700;800&family=DM+Sans:wght@400;500;600;700&display=swap');
        *, *::before, *::after { box-sizing: border-box; }
        @keyframes spin { to { transform: rotate(360deg); } }
        @keyframes shimmer { from{background-position:-200% 0} to{background-position:200% 0} }
        @keyframes fadeUp { from{opacity:0;transform:translateY(12px)} to{opacity:1;transform:translateY(0)} }

        .adm-nav-link {
          display: flex; align-items: center; gap: 10px;
          padding: 10px 12px; border-radius: 10px; margin-bottom: 2px;
          text-decoration: none; color: #78716c;
          font-size: 13px; font-weight: 500; font-family: 'DM Sans', sans-serif;
          transition: all 0.15s ease; cursor: pointer;
        }
        .adm-nav-link:hover { background: rgba(255,255,255,0.05); color: #d6d3d1; }
        .adm-nav-active { background: rgba(91,82,232,0.18) !important; color: #a78bfa !important; font-weight: 600; }
        .adm-nav-active:hover { background: rgba(91,82,232,0.24) !important; }

        .admin-sidebar {
          width: 230px; flex-shrink: 0; position: fixed; top: 0; left: 0; bottom: 0;
          background: #0f0e0d; display: flex; flex-direction: column; z-index: 50;
          border-right: 1px solid rgba(255,255,255,0.06);
        }
        .admin-main { flex: 1; padding-left: 230px; min-height: 100vh; }

        .admin-topbar {
          display: none; position: fixed; top: 0; left: 0; right: 0; height: 52px;
          background: #0f0e0d; z-index: 50; align-items: center;
          padding: 0 16px; gap: 12px; border-bottom: 1px solid rgba(255,255,255,0.06);
        }
        .admin-drawer {
          display: none; position: fixed; top: 0; left: 0; bottom: 0; width: 260px;
          background: #0f0e0d; z-index: 60; flex-direction: column;
          box-shadow: 4px 0 32px rgba(0,0,0,0.6);
          transform: translateX(-100%);
          transition: transform 0.28s cubic-bezier(0.4,0,0.2,1);
          border-right: 1px solid rgba(255,255,255,0.06);
        }
        .admin-drawer.open { transform: translateX(0); }
        .admin-backdrop {
          display: none; position: fixed; inset: 0;
          background: rgba(0,0,0,0.7); z-index: 55;
          opacity: 0; transition: opacity 0.28s ease;
        }
        .admin-backdrop.open { display: block; opacity: 1; }
        .adm-ham { background: none; border: none; cursor: pointer; padding: 8px; border-radius: 8px; display: flex; align-items: center; }
        .adm-ham:hover { background: rgba(255,255,255,0.06); }

        @media (max-width: 768px) {
          .admin-sidebar  { display: none; }
          .admin-main     { padding-left: 0; padding-top: 52px; }
          .admin-topbar   { display: flex; }
          .admin-drawer   { display: flex; }
        }
      `}</style>

      <div style={{ display: "flex", minHeight: "100vh", background: "#f0ede8", fontFamily: "DM Sans, sans-serif" }}>
        {/* Desktop sidebar */}
        <aside className="admin-sidebar">{sidebarBody}</aside>

        {/* Mobile top bar */}
        <div className="admin-topbar">
          <button className="adm-ham" onClick={() => setDrawerOpen(true)} aria-label="Open menu">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#a8a29e" strokeWidth="2">
              <path d="M3 12h18M3 6h18M3 18h18" />
            </svg>
          </button>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <div style={{ width: 26, height: 26, borderRadius: 8, background: "linear-gradient(135deg, #5b52e8, #a78bfa)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 13 }}>⚡</div>
            <span style={{ fontFamily: "Syne, sans-serif", fontSize: 15, fontWeight: 700, color: "#fff" }}>Admin</span>
          </div>
        </div>

        <div className={`admin-backdrop${drawerOpen ? " open" : ""}`} onClick={() => setDrawerOpen(false)} />
        <aside className={`admin-drawer${drawerOpen ? " open" : ""}`}>
          <div style={{ position: "absolute", top: 12, right: 12 }}>
            <button className="adm-ham" onClick={() => setDrawerOpen(false)} aria-label="Close">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#a8a29e" strokeWidth="2">
                <path d="M18 6L6 18M6 6l12 12" />
              </svg>
            </button>
          </div>
          {sidebarBody}
        </aside>

        <main className="admin-main">{children}</main>
      </div>
    </>
  );
}
