"use client";
import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import Link from "next/link";
import { supabase } from "@/lib/supabase";

const ADMIN_EMAIL = "harshavarun872@gmail.com";

const navItems = [
  { href: "/admin/dashboard", label: "Dashboard", icon: "📊" },
  { href: "/admin/users",     label: "Members",   icon: "👥" },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const router   = useRouter();
  const pathname = usePathname();
  const [checking, setChecking] = useState(true);
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => { setDrawerOpen(false); }, [pathname]);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (!session || session.user.email !== ADMIN_EMAIL) {
        if (typeof window !== "undefined") localStorage.setItem("auth_next", "/admin/dashboard");
        router.replace("/auth/login");
      } else {
        setChecking(false);
      }
    });
  }, [router]);

  if (checking) {
    return (
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", minHeight: "100vh", background: "#efece7" }}>
        <div style={{ fontSize: 14, color: "#78716c", fontFamily: "DM Sans, sans-serif" }}>Verifying admin access…</div>
      </div>
    );
  }

  const sidebarBody = (
    <>
      <div style={{ padding: "22px 20px 16px", borderBottom: "1px solid #292524", flexShrink: 0 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{ width: 34, height: 34, borderRadius: 10, background: "#5b52e8", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16 }}>⚡</div>
          <div>
            <p style={{ fontSize: 13, fontWeight: 700, color: "#fff", margin: 0, fontFamily: "Syne, sans-serif" }}>Admin Panel</p>
            <p style={{ fontSize: 10, color: "#78716c", margin: 0 }}>ResumeAI</p>
          </div>
        </div>
      </div>

      <nav style={{ flex: 1, padding: "12px 10px" }}>
        {navItems.map((item) => {
          const active = pathname.startsWith(item.href);
          return (
            <Link key={item.href} href={item.href} style={{
              display: "flex", alignItems: "center", gap: 10, padding: "10px 12px",
              borderRadius: 10, marginBottom: 4, textDecoration: "none",
              background: active ? "#292524" : "transparent",
              color: active ? "#fff" : "#a8a29e",
              fontSize: 13, fontWeight: active ? 600 : 400,
              transition: "background 0.15s, color 0.15s",
            }}>
              <span style={{ fontSize: 16 }}>{item.icon}</span>
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div style={{ padding: "12px 10px", borderTop: "1px solid #292524", flexShrink: 0 }}>
        <Link href="/dashboard" style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 12px", borderRadius: 10, textDecoration: "none", color: "#a8a29e", fontSize: 13 }}>
          ↩ Back to App
        </Link>
      </div>
    </>
  );

  return (
    <>
      <style>{`
        *, *::before, *::after { box-sizing: border-box; }

        .admin-sidebar {
          width: 220px; flex-shrink: 0; position: fixed; top: 0; left: 0; bottom: 0;
          background: #1c1917; display: flex; flex-direction: column; z-index: 50;
        }
        .admin-main {
          flex: 1; padding-left: 220px; min-height: 100vh;
        }

        /* Mobile top bar */
        .admin-topbar {
          display: none; position: fixed; top: 0; left: 0; right: 0; height: 52px;
          background: #1c1917; z-index: 50; align-items: center;
          padding: 0 16px; gap: 12px; border-bottom: 1px solid #292524;
        }

        /* Mobile drawer */
        .admin-drawer {
          display: none; position: fixed; top: 0; left: 0; bottom: 0; width: 260px;
          background: #1c1917; z-index: 60; flex-direction: column;
          box-shadow: 4px 0 24px rgba(0,0,0,0.4);
          transform: translateX(-100%);
          transition: transform 0.28s cubic-bezier(0.4,0,0.2,1);
        }
        .admin-drawer.open { transform: translateX(0); }

        .admin-backdrop {
          display: none; position: fixed; inset: 0;
          background: rgba(0,0,0,0.5); z-index: 55;
          opacity: 0; transition: opacity 0.28s ease;
        }
        .admin-backdrop.open { opacity: 1; }

        .adm-ham {
          background: none; border: none; cursor: pointer;
          padding: 8px; border-radius: 8px; display: flex; align-items: center;
        }
        .adm-ham:hover { background: rgba(255,255,255,0.08); }

        @media (max-width: 768px) {
          .admin-sidebar  { display: none; }
          .admin-main     { padding-left: 0; padding-top: 52px; }
          .admin-topbar   { display: flex; }
          .admin-drawer   { display: flex; }
          .admin-backdrop { display: block; }
        }
      `}</style>

      <div style={{ display: "flex", minHeight: "100vh", background: "#efece7", fontFamily: "DM Sans, sans-serif" }}>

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
            <div style={{ width: 26, height: 26, borderRadius: 8, background: "#5b52e8", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 13 }}>⚡</div>
            <span style={{ fontFamily: "Syne, sans-serif", fontSize: 15, fontWeight: 700, color: "#fff" }}>Admin</span>
          </div>
        </div>

        {/* Mobile backdrop */}
        <div className={`admin-backdrop${drawerOpen ? " open" : ""}`} onClick={() => setDrawerOpen(false)} />

        {/* Mobile drawer */}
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

        {/* Main content */}
        <main className="admin-main">{children}</main>
      </div>
    </>
  );
}
