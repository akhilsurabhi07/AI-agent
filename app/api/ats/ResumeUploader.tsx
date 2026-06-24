'use client';

/**
 * ResumeUploader.tsx
 *
 * Drop-zone component used on the ATS Score page.
 * Accepts PDF / DOCX / TXT, POSTs to /api/ats as multipart/form-data,
 * and calls onResult() with the analysis response.
 *
 * Props
 * ─────
 *   onResult      – receives the parsed analysis from the API
 *   jobDescription – optional, forwarded to the API for job-match scoring
 *   resumeId       – optional Supabase resume ID to persist the result
 *   token          – Supabase auth token (pass from session)
 */

import { useCallback, useRef, useState } from 'react';

// ── Types ────────────────────────────────────────────────────────────────────

export interface ATSAnalysis {
    score: number;
    breakdown: Record<string, number>;
    missingKeywords: string[];
    weakBullets: string[];
    formattingIssues: string[];
    suggestions: string[];
    strengths: string[];
}

export interface ATSResult {
    success: boolean;
    analysis: ATSAnalysis;
    savedId?: string;
    fileName?: string;
    creditsRemaining: number | 'unlimited';
}

interface Props {
    onResult: (result: ATSResult) => void;
    jobDescription?: string;
    resumeId?: string;
    token: string;
}

// ── Constants ────────────────────────────────────────────────────────────────

const ALLOWED_MIME = [
    'application/pdf',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'text/plain',
];
const ALLOWED_EXT = ['.pdf', '.docx', '.txt'];
const MAX_MB = 5;
const MAX_BYTES = MAX_MB * 1024 * 1024;

// ── Component ─────────────────────────────────────────────────────────────────

export default function ResumeUploader({ onResult, jobDescription, resumeId, token }: Props) {
    const inputRef = useRef<HTMLInputElement>(null);
    const [file, setFile] = useState<File | null>(null);
    const [error, setError] = useState<string>('');
    const [loading, setLoading] = useState(false);
    const [dragging, setDragging] = useState(false);

    // ── File validation ────────────────────────────────────────────────────────

    function validate(f: File): string {
        if (f.size > MAX_BYTES) return `File exceeds ${MAX_MB} MB limit.`;
        const name = f.name.toLowerCase();
        const ok = ALLOWED_MIME.includes(f.type) || ALLOWED_EXT.some(ext => name.endsWith(ext));
        if (!ok) return 'Only PDF, DOCX, and TXT files are supported.';
        return '';
    }

    function pickFile(f: File) {
        const err = validate(f);
        if (err) { setError(err); setFile(null); return; }
        setError('');
        setFile(f);
    }

    // ── Drag & drop ────────────────────────────────────────────────────────────

    const onDrop = useCallback((e: React.DragEvent) => {
        e.preventDefault();
        setDragging(false);
        const f = e.dataTransfer.files?.[0];
        if (f) pickFile(f);
    }, []);

    const onDragOver = (e: React.DragEvent) => { e.preventDefault(); setDragging(true); };
    const onDragLeave = () => setDragging(false);

    // ── Submit ─────────────────────────────────────────────────────────────────

    async function handleAnalyze() {
        if (!file) return;
        setLoading(true);
        setError('');

        try {
            const fd = new FormData();
            fd.append('file', file);
            if (jobDescription) fd.append('jobDescription', jobDescription);
            if (resumeId) fd.append('resumeId', resumeId);

            const res = await fetch('/api/ats', {
                method: 'POST',
                headers: { Authorization: `Bearer ${token}` },
                body: fd,
            });

            const data = await res.json();

            if (!res.ok) {
                setError(data.error ?? 'Analysis failed. Please try again.');
                return;
            }

            onResult(data as ATSResult);
        } catch {
            setError('Network error. Please check your connection and try again.');
        } finally {
            setLoading(false);
        }
    }

    // ── UI helpers ─────────────────────────────────────────────────────────────

    const formatBytes = (b: number) =>
        b < 1024 * 1024 ? `${(b / 1024).toFixed(0)} KB` : `${(b / (1024 * 1024)).toFixed(1)} MB`;

    const fileIcon = (name: string) => {
        if (name.endsWith('.pdf')) return '📄';
        if (name.endsWith('.docx')) return '📝';
        return '📃';
    };

    // ── Render ─────────────────────────────────────────────────────────────────

    return (
        <div style={{ fontFamily: "'DM Sans', sans-serif" }}>

            {/* Drop zone */}
            <div
                role="button"
                tabIndex={0}
                onClick={() => inputRef.current?.click()}
                onDrop={onDrop}
                onDragOver={onDragOver}
                onDragLeave={onDragLeave}
                onKeyDown={e => e.key === 'Enter' && inputRef.current?.click()}
                style={{
                    position: 'relative',
                    border: `2px dashed ${dragging ? '#5b52e8' : file ? '#16a34a' : '#d6d2cc'}`,
                    borderRadius: 16,
                    padding: '40px 24px',
                    textAlign: 'center',
                    cursor: 'pointer',
                    background: dragging ? '#ede9fe' : file ? '#f0fdf4' : '#fafaf9',
                    transition: 'border-color 0.2s, background 0.2s',
                    outline: 'none',
                }}
            >
                <input
                    ref={inputRef}
                    type="file"
                    accept=".pdf,.docx,.txt"
                    style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: 0, cursor: 'pointer', zIndex: 10 }}
                    onChange={e => { const f = e.target.files?.[0]; if (f) pickFile(f); }}
                />

                {file ? (
                    /* ── File selected state ── */
                    <div>
                        <div style={{ fontSize: 36, marginBottom: 10 }}>{fileIcon(file.name)}</div>
                        <p style={{ fontSize: 14, fontWeight: 600, color: '#15803d', margin: '0 0 4px' }}>
                            {file.name}
                        </p>
                        <p style={{ fontSize: 12, color: '#a8a29e', margin: '0 0 12px' }}>
                            {formatBytes(file.size)}
                        </p>
                        <button
                            onClick={e => { e.stopPropagation(); setFile(null); }}
                            style={{
                                fontSize: 12, color: '#ef4444', background: 'none',
                                border: 'none', cursor: 'pointer', fontFamily: 'inherit', padding: 0,
                            }}
                        >
                            ✕ Remove file
                        </button>
                    </div>
                ) : (
                    /* ── Empty state ── */
                    <div>
                        <div style={{ fontSize: 38, marginBottom: 12 }}>☁️</div>
                        <p style={{ fontSize: 15, fontWeight: 600, color: '#1c1917', margin: '0 0 6px' }}>
                            Drop your resume here
                        </p>
                        <p style={{ fontSize: 13, color: '#78716c', margin: '0 0 14px' }}>
                            or click to browse
                        </p>
                        <div style={{ display: 'flex', justifyContent: 'center', gap: 8, flexWrap: 'wrap' }}>
                            {['PDF', 'DOCX', 'TXT'].map(ext => (
                                <span
                                    key={ext}
                                    style={{
                                        fontSize: 11, fontWeight: 700, padding: '3px 10px',
                                        borderRadius: 99, background: '#ede9fe', color: '#5b52e8',
                                        letterSpacing: '0.04em',
                                    }}
                                >
                                    {ext}
                                </span>
                            ))}
                        </div>
                        <p style={{ fontSize: 11, color: '#c4bdb4', marginTop: 10 }}>Max file size: {MAX_MB} MB</p>
                    </div>
                )}
            </div>

            {/* Error banner */}
            {error && (
                <div style={{
                    marginTop: 12, padding: '10px 14px',
                    background: '#fef2f2', border: '1px solid #fecaca',
                    borderRadius: 10, display: 'flex', alignItems: 'center', gap: 8,
                }}>
                    <span style={{ fontSize: 16 }}>⚠️</span>
                    <span style={{ fontSize: 13, color: '#b91c1c' }}>{error}</span>
                </div>
            )}

            {/* Analyze button */}
            <button
                onClick={handleAnalyze}
                disabled={!file || loading}
                style={{
                    marginTop: 16,
                    width: '100%',
                    padding: '13px 0',
                    borderRadius: 12,
                    border: 'none',
                    background: !file || loading ? '#e5e1da' : '#5b52e8',
                    color: !file || loading ? '#a8a29e' : '#fff',
                    fontSize: 14,
                    fontWeight: 700,
                    fontFamily: "'DM Sans', sans-serif",
                    cursor: !file || loading ? 'not-allowed' : 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 8,
                    transition: 'background 0.2s',
                }}
            >
                {loading ? (
                    <>
                        <span style={{ display: 'inline-block', animation: 'spin 1s linear infinite' }}>⚙️</span>
                        Analyzing your resume…
                    </>
                ) : (
                    <>📊 Analyze ATS Score</>
                )}
            </button>

            <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
        </div>
    );
}