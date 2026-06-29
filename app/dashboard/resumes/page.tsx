'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import DashboardHeader from '@/components/dashboard/DashboardHeader';
import ResumeCard from '@/components/dashboard/ResumeCard';
import { useAuthHeader } from '@/lib/auth-context';
import { Resume } from '@/types';

// Helper to format date as relative time
function formatRelativeTime(dateStr: string): string {
  try {
    const date = new Date(dateStr);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / (1000 * 60));
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

    if (diffMins < 1) return 'just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays === 1) return 'yesterday';
    if (diffDays < 7) return `${diffDays}d ago`;
    
    return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
  } catch {
    return 'recently';
  }
}

export default function ResumesPage() {
  const authHeader = useAuthHeader();
  const [resumes, setResumes] = useState<Resume[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    if (!authHeader) return;
    
    setLoading(true);
    fetch('/api/resume', {
      headers: {
        Authorization: authHeader,
      },
    })
      .then((res) => res.json())
      .then((data) => {
        if (data.resumes) {
          // Map database response to Resume types
          const mapped = data.resumes.map((r: any) => ({
            id: r.id,
            userId: r.user_id,
            title: r.title,
            template: r.template || 'modern',
            atsScore: r.ats_score ?? 0,
            lastEdited: formatRelativeTime(r.updated_at),
            status: r.status || 'draft',
            data: r.data || {},
          }));
          setResumes(mapped);
        }
      })
      .catch((err) => console.error('Failed to load resumes:', err))
      .finally(() => setLoading(false));
  }, [authHeader]);

  // Filter resumes by search query
  const filteredResumes = resumes.filter((r) =>
    r.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <>
      <style>{`
        .search-input {
          width: 100%; padding: 11px 16px 11px 42px; border-radius: 12px;
          border: 1px solid var(--border); background: var(--card); color: var(--text-primary);
          font-size: 14px; outline: none; font-family: 'DM Sans', sans-serif;
          transition: all 0.2s; box-sizing: border-box;
        }
        .search-input:focus { border-color: var(--accent-primary); box-shadow: 0 0 0 3px rgba(200,169,81,0.10); }
        .search-input::placeholder { color: var(--text-muted); }
        .new-card {
          display: flex; flex-direction: column; align-items: center; justify-content: center;
          gap: 12px; padding: 32px; background: var(--card); border: 2px dashed var(--border);
          border-radius: 18px; text-decoration: none; transition: all 0.22s ease; min-height: 240px;
        }
        .new-card:hover { border-color: var(--accent-primary); background: rgba(200,169,81,0.05); transform: translateY(-3px); }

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
        @keyframes shimmer { from { background-position: -200% 0; } to { background-position: 200% 0; } }
        .shimmer-card {
          height: 240px; border-radius: 18px; border: 1px solid var(--border);
          background: linear-gradient(90deg, var(--card) 25%, var(--bg) 50%, var(--card) 75%);
          background-size: 200% 100%; animation: shimmer 1.4s infinite;
        }
      `}</style>

      <div>
        <DashboardHeader
          title="My Resumes"
          subtitle={loading ? 'Loading resumes...' : `${resumes.length} resumes`}
          action={{ label: 'New Resume', href: '/dashboard/resume-builder' }}
        />
        <div className="resumes-layout-container">
          {/* Toolbar */}
          <div style={{ display: 'flex', gap: 12, marginBottom: 24 }}>
            <div style={{ flex: 1, position: 'relative' }}>
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="var(--text-muted)" strokeWidth="2"
                style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }}>
                <circle cx="11" cy="11" r="8" /><path d="M21 21l-4.35-4.35" />
              </svg>
              <input
                placeholder="Search resumes..."
                className="search-input"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </div>

          {/* Grid */}
          <div className="grid-3 fade-in-up stagger-1">
            {loading ? (
              <>
                <div className="shimmer-card" />
                <div className="shimmer-card" />
                <div className="shimmer-card" />
              </>
            ) : (
              <>
                {filteredResumes.map(r => <ResumeCard key={r.id} resume={r} />)}
                <Link href="/dashboard/resume-builder" className="new-card">
                  <div style={{ width: 48, height: 48, borderRadius: 14, background: 'rgba(200,169,81,0.08)', border: '1px solid rgba(200,169,81,0.18)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="var(--accent-primary)" strokeWidth="2.5">
                      <path d="M12 5v14M5 12h14" />
                    </svg>
                  </div>
                  <div style={{ textAlign: 'center' }}>
                    <p style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-primary)', fontFamily: 'DM Sans, sans-serif', margin: '0 0 4px' }}>Create New Resume</p>
                    <p style={{ fontSize: 13, color: 'var(--text-muted)', fontFamily: 'DM Sans, sans-serif', margin: 0 }}>AI-powered builder</p>
                  </div>
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </>
  );
}