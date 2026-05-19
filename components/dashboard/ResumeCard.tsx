'use client';
import Link from 'next/link';
import { Resume } from '@/types';
import { getScoreColor } from '@/lib/data';

export default function ResumeCard({ resume }: { resume: Resume }) {
  const sc = getScoreColor(resume.atsScore);
  const isComplete = resume.status === 'complete';

  return (
    <>
      <style>{`
        .rc {
          background: #faf7f4; border: 1px solid #cdc8c0; border-radius: 18px;
          padding: 18px; transition: all 0.22s ease;
          box-shadow: 0 1px 4px rgba(0,0,0,0.05); position: relative; overflow: hidden;
        }
        .rc:hover { transform: translateY(-3px); box-shadow: 0 10px 28px rgba(0,0,0,0.09), 0 0 0 2px #c4c0f8; border-color: #7b74f0; }
        .rc-overlay {
          display: none; position: absolute; inset: 0; border-radius: 18px;
          background: rgba(250,247,244,0.92); align-items: center; justify-content: center;
          backdrop-filter: blur(4px);
        }
        .rc:hover .rc-overlay { display: flex; }
        .rc-edit-btn {
          padding: 9px 22px; border-radius: 10px; background: #5b52e8;
          color: white; font-size: 13px; font-weight: 600; text-decoration: none;
          font-family: 'DM Sans', sans-serif; transition: all 0.2s;
        }
        .rc-edit-btn:hover { background: #4f47d0; transform: translateY(-1px); }
      `}</style>

      <div className="rc">
        {/* Preview area */}
        <div style={{
          height: 130, background: '#efece7', border: '1px solid #e0dbd3',
          borderRadius: 12, marginBottom: 16, display: 'flex', alignItems: 'center',
          justifyContent: 'center', position: 'relative', overflow: 'hidden',
        }}>
          {/* Mini resume mockup */}
          <div style={{
            width: 100, height: 108, background: 'white', borderRadius: 6,
            padding: '8px 10px', boxShadow: '0 2px 8px rgba(0,0,0,0.10)',
            border: '1px solid #e5e7eb',
          }}>
            <div style={{ height: 8, background: '#1c1917', borderRadius: 2, marginBottom: 4 }} />
            <div style={{ height: 5, background: '#e5e7eb', borderRadius: 2, marginBottom: 8, width: '70%' }} />
            {[1, 2, 3].map(j => (
              <div key={j} style={{ display: 'flex', gap: 4, marginBottom: 4, alignItems: 'center' }}>
                <div style={{ width: 4, height: 4, borderRadius: '50%', background: '#5b52e8', flexShrink: 0 }} />
                <div style={{ flex: 1, height: 4, background: '#f3f4f6', borderRadius: 2 }} />
              </div>
            ))}
            <div style={{ height: 1, background: '#e5e7eb', margin: '8px 0' }} />
            {[1, 2].map(j => (
              <div key={j} style={{ height: 4, background: '#f9fafb', borderRadius: 2, marginBottom: 4, width: j === 1 ? '100%' : '75%' }} />
            ))}
          </div>

          {/* Status badge */}
          <div style={{
            position: 'absolute', top: 8, left: 8,
            fontSize: 11, fontWeight: 600, padding: '3px 10px', borderRadius: 99,
            background: isComplete ? 'rgba(22,163,74,0.10)' : 'rgba(180,83,9,0.10)',
            color: isComplete ? '#16a34a' : '#b45309',
            border: `1px solid ${isComplete ? 'rgba(22,163,74,0.22)' : 'rgba(180,83,9,0.22)'}`,
            fontFamily: 'DM Sans, sans-serif',
          }}>
            {isComplete ? 'Complete' : 'Draft'}
          </div>

          {/* Hover overlay */}
          <div className="rc-overlay">
            <Link href={`/dashboard/resume-builder?id=${resume.id}`} className="rc-edit-btn">
              Edit Resume
            </Link>
          </div>
        </div>

        {/* Info row */}
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 8 }}>
          <div style={{ minWidth: 0 }}>
            <p style={{ fontSize: 14, fontWeight: 600, color: '#1c1917', fontFamily: 'DM Sans, sans-serif', margin: '0 0 3px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {resume.title}
            </p>
            <p style={{ fontSize: 12, color: '#a8a29e', fontFamily: 'DM Sans, sans-serif', margin: 0 }}>
              {resume.template} · {resume.lastEdited}
            </p>
          </div>
          <div style={{ textAlign: 'right', flexShrink: 0 }}>
            <p style={{ fontSize: 18, fontWeight: 700, color: sc, fontFamily: 'Syne, sans-serif', margin: '0 0 1px' }}>
              {resume.atsScore}
            </p>
            <p style={{ fontSize: 10, color: '#a8a29e', fontFamily: 'DM Sans, sans-serif', margin: 0 }}>ATS</p>
          </div>
        </div>

        {/* ATS progress bar */}
        <div style={{ marginTop: 12, height: 5, background: '#efece7', borderRadius: 99, overflow: 'hidden' }}>
          <div style={{ height: '100%', width: `${resume.atsScore}%`, background: sc, borderRadius: 99, transition: 'width 0.8s ease' }} />
        </div>
      </div>
    </>
  );
}