'use client';
import Link from 'next/link';
import DashboardHeader from '@/components/dashboard/DashboardHeader';
import ResumeCard from '@/components/dashboard/ResumeCard';
import { mockResumes } from '@/lib/data';

export default function ResumesPage() {
  return (
    <>
      <style>{`
        .search-input {
          width: 100%; padding: 11px 16px 11px 42px; border-radius: 12px;
          border: 1px solid #cdc8c0; background: #faf7f4; color: #1c1917;
          font-size: 14px; outline: none; font-family: 'DM Sans', sans-serif;
          transition: all 0.2s; box-sizing: border-box;
        }
        .search-input:focus { border-color: #5b52e8; box-shadow: 0 0 0 3px rgba(91,82,232,0.10); }
        .search-input::placeholder { color: #a8a29e; }
        .new-card {
          display: flex; flex-direction: column; align-items: center; justify-content: center;
          gap: 12px; padding: 32px; background: #faf7f4; border: 2px dashed #cdc8c0;
          border-radius: 18px; text-decoration: none; transition: all 0.22s ease; min-height: 240px;
        }
        .new-card:hover { border-color: #5b52e8; background: #f0eeff; transform: translateY(-3px); }

        .resumes-layout-container {
          padding: 28px 28px 48px;
          max-width: 1100px;
          margin: 0 auto;
          box-sizing: border-box;
        }
        @media (max-width: 768px) {
          .resumes-layout-container {
            padding: 16px 16px 48px;
          }
        }
      `}</style>

      <div>
        <DashboardHeader
          title="My Resumes"
          subtitle={`${mockResumes.length} resumes`}
          action={{ label: 'New Resume', href: '/dashboard/resume-builder' }}
        />
        <div className="resumes-layout-container">
          {/* Toolbar */}
          <div style={{ display: 'flex', gap: 12, marginBottom: 24 }}>
            <div style={{ flex: 1, position: 'relative' }}>
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#a8a29e" strokeWidth="2"
                style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }}>
                <circle cx="11" cy="11" r="8" /><path d="M21 21l-4.35-4.35" />
              </svg>
              <input placeholder="Search resumes..." className="search-input" />
            </div>
            <button style={{ padding: '11px 18px', borderRadius: 12, background: '#faf7f4', border: '1px solid #cdc8c0', color: '#57534e', fontSize: 14, fontFamily: 'DM Sans, sans-serif', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6, transition: 'all 0.2s' }}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3" />
              </svg>
              Filter
            </button>
          </div>

          {/* Grid */}
          <div className="grid-3">
            {mockResumes.map(r => <ResumeCard key={r.id} resume={r} />)}
            <Link href="/dashboard/resume-builder" className="new-card">
              <div style={{ width: 48, height: 48, borderRadius: 14, background: 'rgba(91,82,232,0.08)', border: '1px solid rgba(91,82,232,0.18)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#5b52e8" strokeWidth="2.5">
                  <path d="M12 5v14M5 12h14" />
                </svg>
              </div>
              <div style={{ textAlign: 'center' }}>
                <p style={{ fontSize: 14, fontWeight: 600, color: '#1c1917', fontFamily: 'DM Sans, sans-serif', margin: '0 0 4px' }}>Create New Resume</p>
                <p style={{ fontSize: 13, color: '#a8a29e', fontFamily: 'DM Sans, sans-serif', margin: 0 }}>AI-powered builder</p>
              </div>
            </Link>
          </div>
        </div>
      </div>
    </>
  );
}