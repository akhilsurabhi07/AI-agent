'use client';
import Link from 'next/link';

interface Props {
  title: string;
  subtitle?: string;
  action?: { label: string; href: string };
  plan?: string;
}

export default function DashboardHeader({ title, subtitle, action, plan }: Props) {
  const isPremium = plan === 'premium';
  const isPro     = plan === 'pro' || isPremium;
  const planColor = isPremium ? '#d97706' : '#5b52e8';
  const planBg    = isPremium ? 'rgba(217,119,6,0.10)' : 'rgba(91,82,232,0.10)';
  const planLabel = isPremium ? '👑 Premium' : '⚡ Pro';
  return (
    <>
      <style>{`
        .dh-action {
          display: flex; align-items: center; gap: 7px;
          padding: 10px 20px; border-radius: 12px;
          background: #5b52e8; color: white; font-size: 14px; font-weight: 600;
          text-decoration: none; font-family: 'DM Sans', sans-serif;
          box-shadow: 0 2px 10px rgba(91,82,232,0.28); transition: all 0.2s;
          white-space: nowrap;
        }
        .dh-action:hover { background: #4f47d0; transform: translateY(-1px); box-shadow: 0 6px 18px rgba(91,82,232,0.36); }
        .dh-bell { width: 36px; height: 36px; border-radius: 10px; background: #faf7f4; border: 1px solid #cdc8c0; display: flex; align-items: center; justify-content: center; cursor: pointer; color: #57534e; transition: all 0.2s; flex-shrink: 0; }
        .dh-bell:hover { border-color: #a8a29e; }

        .dh-container {
          position: sticky; top: 0; z-index: 30;
          display: flex; align-items: center; justify-content: space-between;
          padding: 0 28px; height: 68px;
          background: rgba(250,247,244,0.97);
          backdrop-filter: blur(12px); -webkit-backdrop-filter: blur(12px);
          border-bottom: 1px solid #cdc8c0;
          box-shadow: 0 1px 6px rgba(0,0,0,0.05);
          box-sizing: border-box;
          width: 100%;
        }
        .dh-search {
          display: flex; align-items: center; gap: 8px;
          padding: 9px 16px; border-radius: 10px;
          background: #faf7f4; border: 1px solid #cdc8c0;
          color: #a8a29e; font-size: 13px; font-family: 'DM Sans', sans-serif;
          width: 200px; box-sizing: border-box;
        }
        .dh-right-wrap {
          display: flex; align-items: center; gap: 12px;
        }
        .dh-title-wrap {
          min-width: 0; flex: 1; margin-right: 8px;
        }
        
        @media (max-width: 768px) {
          .dh-container {
            position: relative !important;
            top: auto !important;
            padding: 12px 16px;
            height: auto !important;
          }
          .dh-search {
            display: none !important;
          }
          .dh-container h1 {
            font-size: 16px !important;
          }
          .dh-container p {
            font-size: 11px !important;
            white-space: nowrap;
            overflow: hidden;
            text-overflow: ellipsis;
            max-width: 160px;
          }
          .dh-right-wrap {
            gap: 8px;
          }
          .dh-action {
            padding: 8px 14px;
            font-size: 12px;
            border-radius: 8px;
          }
        }
      `}</style>

      <header className="dh-container">
        <div className="dh-title-wrap">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <h1 style={{ fontFamily: 'Syne, sans-serif', fontSize: 20, fontWeight: 700, color: '#1c1917', margin: 0, lineHeight: 1.2 }}>
              {title}
            </h1>
            {isPro && (
              <span style={{
                fontSize: 11, fontWeight: 700, padding: '3px 10px', borderRadius: 99,
                background: planBg, color: planColor,
                border: `1px solid ${planColor}44`,
                fontFamily: 'DM Sans, sans-serif', letterSpacing: '0.04em',
                whiteSpace: 'nowrap',
              }}>
                {planLabel}
              </span>
            )}
          </div>
          {subtitle && (
            <p style={{ fontSize: 13, color: '#57534e', fontFamily: 'DM Sans, sans-serif', margin: '2px 0 0' }}>
              {subtitle}
            </p>
          )}
        </div>

        <div className="dh-right-wrap">
          {/* Search */}
          <div className="dh-search">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#a8a29e" strokeWidth="2">
              <circle cx="11" cy="11" r="8" /><path d="M21 21l-4.35-4.35" />
            </svg>
            Search...
            <span style={{ marginLeft: 'auto', fontSize: 11, color: '#cdc8c0' }}>⌘K</span>
          </div>

          {/* Bell */}
          <button className="dh-bell">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9M13.73 21a2 2 0 01-3.46 0" />
            </svg>
          </button>

          {action && (
            <Link href={action.href} className="dh-action">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5">
                <path d="M12 5v14M5 12h14" />
              </svg>
              {action.label}
            </Link>
          )}
        </div>
      </header>
    </>
  );
}