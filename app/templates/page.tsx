'use client';
import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/landing/Navbar';
import { Footer } from '@/components/landing/TestimonialsFooter';
import { useAuth } from '@/lib/auth-context';

interface Template {
    id: string; name: string; description: string; category: string;
    tags: string[]; preview_url: string; thumbnail_url: string;
    is_free: boolean; sort_order: number; downloads: number;
    template_data: { accent_color?: string; header_style?: string };
    created_at: string;
}

const CATEGORIES = ['All', 'Professional', 'Creative', 'Executive', 'Minimal', 'Modern', 'Technical', 'Academic'];

const MOCK_TEMPLATES: Template[] = [
    { id: 'm1', name: 'Modern Indigo', description: 'Clean two-column layout with purple accents. Perfect for tech roles.', category: 'Modern', tags: ['ATS-Friendly', 'Tech', '2-Column'], preview_url: '', thumbnail_url: '', is_free: true, sort_order: 0, downloads: 2840, template_data: { accent_color: '#5b52e8', header_style: 'dark' }, created_at: '' },
    { id: 'm2', name: 'Executive Navy', description: 'Premium executive layout. Ideal for senior and leadership roles.', category: 'Executive', tags: ['Senior', 'Leadership', 'Premium'], preview_url: '', thumbnail_url: '', is_free: false, sort_order: 1, downloads: 1920, template_data: { accent_color: '#1d4ed8', header_style: 'gradient' }, created_at: '' },
    { id: 'm3', name: 'Minimal Green', description: 'Ultra-clean single-column design. ATS optimized for maximum compatibility.', category: 'Minimal', tags: ['ATS-Friendly', 'Clean', '1-Column'], preview_url: '', thumbnail_url: '', is_free: true, sort_order: 2, downloads: 3210, template_data: { accent_color: '#059669', header_style: 'minimal' }, created_at: '' },
    { id: 'm4', name: 'Creative Rose', description: 'Bold creative layout for designers and marketing professionals.', category: 'Creative', tags: ['Creative', 'Design', 'Marketing'], preview_url: '', thumbnail_url: '', is_free: false, sort_order: 3, downloads: 1640, template_data: { accent_color: '#e11d48', header_style: 'gradient' }, created_at: '' },
    { id: 'm5', name: 'Technical Slate', description: 'Clean technical resume focused on skills and projects. Great for engineers.', category: 'Technical', tags: ['Engineering', 'Skills-First', 'Technical'], preview_url: '', thumbnail_url: '', is_free: true, sort_order: 4, downloads: 2190, template_data: { accent_color: '#475569', header_style: 'dark' }, created_at: '' },
    { id: 'm6', name: 'Professional Violet', description: 'Timeless professional layout with elegant typography and structure.', category: 'Professional', tags: ['Classic', 'Professional', 'Traditional'], preview_url: '', thumbnail_url: '', is_free: true, sort_order: 5, downloads: 1880, template_data: { accent_color: '#7c3aed', header_style: 'dark' }, created_at: '' },
];

function MiniResume({ accent, headerStyle }: { accent: string; headerStyle: string; name: string }) {
    const hdrBg = headerStyle === 'gradient' ? `linear-gradient(135deg,#1c1917,${accent})`
        : headerStyle === 'minimal' ? 'white'
            : headerStyle === 'light' ? '#f8fafc'
                : '#1c1917';
    const hdrText = (headerStyle === 'minimal' || headerStyle === 'light') ? '#1c1917' : 'white';

    return (
        <div style={{ width: '100%', height: '100%', background: 'white', borderRadius: 4, overflow: 'hidden', fontFamily: 'DM Sans,sans-serif' }}>
            <div style={{ padding: '14px 16px 12px', background: hdrBg }}>
                <div style={{ height: 10, background: hdrText === 'white' ? 'rgba(0,0,0,0.7)' : 'white', borderRadius: 2, marginBottom: 5, width: '55%', opacity: 0.9 }} />
                <div style={{ height: 6, background: accent, borderRadius: 2, marginBottom: 6, width: '38%', opacity: headerStyle === 'minimal' || headerStyle === 'light' ? 1 : 0.75 }} />
                <div style={{ display: 'flex', gap: 10 }}>
                    {['40%', '30%', '25%'].map((w, i) => (
                        <div key={i} style={{ height: 5, background: hdrText === 'white' ? 'rgba(0,0,0,0.4)' : 'rgba(255,255,255,0.45)', borderRadius: 2, width: w }} />
                    ))}
                </div>
            </div>
            <div style={{ padding: '10px 16px 14px' }}>
                <div style={{ marginBottom: 10 }}>
                    <div style={{ height: 5, background: accent, borderRadius: 1, width: '28%', marginBottom: 5 }} />
                    <div style={{ height: 1, background: accent, borderRadius: 1, marginBottom: 7, opacity: 0.3 }} />
                    {[100, 100, 70].map((w, i) => <div key={i} style={{ height: 4, background: '#e5e7eb', borderRadius: 2, marginBottom: 4, width: `${w}%` }} />)}
                </div>
                <div style={{ marginBottom: 10 }}>
                    <div style={{ height: 5, background: accent, borderRadius: 1, width: '34%', marginBottom: 5 }} />
                    <div style={{ height: 1, background: accent, borderRadius: 1, marginBottom: 7, opacity: 0.3 }} />
                    <div style={{ height: 6, background: '#374151', borderRadius: 2, marginBottom: 4, width: '60%', opacity: 0.8 }} />
                    <div style={{ height: 5, background: accent, borderRadius: 2, marginBottom: 6, width: '40%', opacity: 0.8 }} />
                    {[1, 2, 3].map(j => (
                        <div key={j} style={{ display: 'flex', gap: 5, marginBottom: 4 }}>
                            <div style={{ width: 4, height: 4, borderRadius: '50%', background: accent, marginTop: 3, flexShrink: 0, opacity: 0.8 }} />
                            <div style={{ flex: 1, height: 4, background: '#e5e7eb', borderRadius: 2 }} />
                        </div>
                    ))}
                </div>
                <div>
                    <div style={{ height: 5, background: accent, borderRadius: 1, width: '22%', marginBottom: 5 }} />
                    <div style={{ height: 1, background: accent, borderRadius: 1, marginBottom: 7, opacity: 0.3 }} />
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
                        {[55, 40, 62, 38, 50, 44].map((w, i) => (
                            <div key={i} style={{ height: 14, background: `${accent}15`, border: `1px solid ${accent}28`, borderRadius: 4, width: w }} />
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}

// ── Sign-in wall modal ────────────────────────────────────────────────────────
function SignInModal({ templateName, onClose }: { templateName: string; onClose: () => void }) {
    return (
        <div className="modal-overlay" onClick={onClose}>
            <div onClick={e => e.stopPropagation()} style={{ background: 'white', borderRadius: 24, padding: '40px 36px', maxWidth: 420, width: '100%', boxShadow: '0 30px 100px rgba(0,0,0,0.25)', textAlign: 'center', position: 'relative' }}>
                <button onClick={onClose} style={{ position: 'absolute', top: 16, right: 20, width: 32, height: 32, borderRadius: 8, background: '#efece7', border: 'none', cursor: 'pointer', fontSize: 16, color: '#57534e', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>✕</button>
                <div style={{ width: 64, height: 64, borderRadius: 20, background: 'linear-gradient(135deg,#5b52e8,#7c3aed)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px', fontSize: 28 }}>🔒</div>
                <h2 style={{ fontFamily: 'Syne,sans-serif', fontSize: 22, fontWeight: 800, color: '#1c1917', marginBottom: 10, letterSpacing: '-0.02em' }}>
                    Sign in to use this template
                </h2>
                <p style={{ fontSize: 14, color: '#57534e', lineHeight: 1.65, fontFamily: 'DM Sans,sans-serif', marginBottom: 8 }}>
                    <strong style={{ color: '#1c1917' }}>{templateName}</strong> is free to use — create your account to start editing it with AI.
                </p>
                <p style={{ fontSize: 13, color: '#a8a29e', fontFamily: 'DM Sans,sans-serif', marginBottom: 28 }}>
                    Free forever · No credit card needed
                </p>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                    <Link href="/auth/signup" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, padding: '14px', borderRadius: 12, background: 'linear-gradient(135deg,#5b52e8,#7c3aed)', color: 'white', fontSize: 15, fontWeight: 700, textDecoration: 'none', fontFamily: 'DM Sans,sans-serif', boxShadow: '0 4px 16px rgba(91,82,232,0.32)' }}>
                        ✨ Create Free Account
                    </Link>
                    <Link href="/auth/login" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, padding: '13px', borderRadius: 12, background: '#faf7f4', color: '#1c1917', fontSize: 14, fontWeight: 600, textDecoration: 'none', fontFamily: 'DM Sans,sans-serif', border: '1px solid #e0dbd3' }}>
                        Already have an account? Sign in →
                    </Link>
                </div>
            </div>
        </div>
    );
}

// ── Pro upgrade wall modal ────────────────────────────────────────────────────
function ProModal({ templateName, onClose }: { templateName: string; onClose: () => void }) {
    return (
        <div className="modal-overlay" onClick={onClose}>
            <div onClick={e => e.stopPropagation()} style={{ background: 'white', borderRadius: 24, padding: '40px 36px', maxWidth: 420, width: '100%', boxShadow: '0 30px 100px rgba(0,0,0,0.25)', textAlign: 'center', position: 'relative' }}>
                <button onClick={onClose} style={{ position: 'absolute', top: 16, right: 20, width: 32, height: 32, borderRadius: 8, background: '#efece7', border: 'none', cursor: 'pointer', fontSize: 16, color: '#57534e', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>✕</button>
                <div style={{ width: 64, height: 64, borderRadius: 20, background: 'linear-gradient(135deg,#5b52e8,#7c3aed)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px', fontSize: 28 }}>⚡</div>
                <h2 style={{ fontFamily: 'Syne,sans-serif', fontSize: 22, fontWeight: 800, color: '#1c1917', marginBottom: 10, letterSpacing: '-0.02em' }}>
                    Pro Template
                </h2>
                <p style={{ fontSize: 14, color: '#57534e', lineHeight: 1.65, fontFamily: 'DM Sans,sans-serif', marginBottom: 8 }}>
                    <strong style={{ color: '#1c1917' }}>{templateName}</strong> is a Pro template. Upgrade to unlock all premium templates and unlimited AI credits.
                </p>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, margin: '20px 0 24px', textAlign: 'left' }}>
                    {['All premium templates', 'Unlimited AI credits', 'Priority AI processing', 'PDF & DOCX export'].map(f => (
                        <div key={f} style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                            <div style={{ width: 16, height: 16, borderRadius: '50%', background: 'rgba(22,163,74,0.1)', border: '1px solid rgba(22,163,74,0.25)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                                <svg width="8" height="8" viewBox="0 0 24 24" fill="none" stroke="#16a34a" strokeWidth="3"><path d="M20 6L9 17l-5-5" /></svg>
                            </div>
                            <span style={{ fontSize: 12, color: '#374151', fontFamily: 'DM Sans,sans-serif' }}>{f}</span>
                        </div>
                    ))}
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                    <Link href="/dashboard/settings" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, padding: '14px', borderRadius: 12, background: 'linear-gradient(135deg,#5b52e8,#7c3aed)', color: 'white', fontSize: 15, fontWeight: 700, textDecoration: 'none', fontFamily: 'DM Sans,sans-serif', boxShadow: '0 4px 16px rgba(91,82,232,0.32)' }}>
                        ⚡ Upgrade to Pro
                    </Link>
                    <button onClick={onClose} style={{ padding: '12px', borderRadius: 12, background: '#faf7f4', color: '#57534e', fontSize: 14, fontWeight: 600, border: '1px solid #e0dbd3', cursor: 'pointer', fontFamily: 'DM Sans,sans-serif' }}>
                        Browse Free Templates
                    </button>
                </div>
            </div>
        </div>
    );
}

export default function TemplatesPage() {
    const router = useRouter();
    const { user, session } = useAuth();
    const [templates, setTemplates] = useState<Template[]>([]);
    const [loading, setLoading] = useState(true);
    const [plan, setPlan] = useState('free');
    const isPro = plan !== 'free';
    const [activeCategory, setActiveCategory] = useState('All');
    const [selected, setSelected] = useState<Template | null>(null);
    const [signInModal, setSignInModal] = useState<Template | null>(null);
    const [proModal, setProModal] = useState<Template | null>(null);
    const heroRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        fetch('/api/templates')
            .then(r => r.json())
            .then(d => {
                const tpls = d.templates ?? [];
                setTemplates(tpls.length > 0 ? tpls : MOCK_TEMPLATES);
            })
            .catch(() => setTemplates(MOCK_TEMPLATES))
            .finally(() => setLoading(false));
    }, []);

    // Fetch plan once authenticated
    useEffect(() => {
        if (!user || !session) return;
        fetch('/api/credits', { headers: { authorization: `Bearer ${session.access_token}` } })
            .then(r => r.json())
            .then(d => { if (d.plan) setPlan(d.plan); })
            .catch(() => {});
    }, [user, session]);

    const filtered = templates.filter(t =>
        activeCategory === 'All' || t.category === activeCategory
    );

    const totalDownloads = templates.reduce((a, t) => a + (t.downloads || 0), 0);

    // Central handler for "Use This Template" — enforces auth + plan gates
    const handleUseTemplate = (t: Template, e?: React.MouseEvent) => {
        e?.stopPropagation();
        // Don't react while auth is still initializing
        if (loading) return;
        if (!user) {
            setSignInModal(t);
            return;
        }
        if (!t.is_free && !isPro) {
            setProModal(t);
            return;
        }
        router.push(`/dashboard/resume-builder?template=${t.id}`);
    };

    return (
        <>
            <style>{`
        @keyframes fadeUp  { from{opacity:0;transform:translateY(24px)} to{opacity:1;transform:translateY(0)} }
        @keyframes float   { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-8px)} }
        @keyframes shimmer { 0%{background-position:-200% 0} 100%{background-position:200% 0} }
        @keyframes spin    { to{transform:rotate(360deg)} }
        @keyframes pulse   { 0%,100%{opacity:1;transform:scale(1)} 50%{opacity:0.5;transform:scale(0.85)} }

        .tc {
          background: white; border: 1px solid #e0dbd3; border-radius: 20px;
          overflow: hidden; cursor: pointer; position: relative;
          transition: all 0.28s cubic-bezier(0.34, 1.56, 0.64, 1);
        }
        .tc:hover {
          transform: translateY(-8px) scale(1.01);
          box-shadow: 0 20px 50px rgba(0,0,0,0.12), 0 0 0 2px rgba(91,82,232,0.3);
          border-color: #7b74f0;
        }
        .tc.locked {
          cursor: default;
        }
        .tc.locked:hover {
          transform: translateY(-4px) scale(1.005);
          box-shadow: 0 12px 32px rgba(0,0,0,0.09), 0 0 0 2px rgba(91,82,232,0.2);
        }

        .cat-btn {
          padding: 10px 20px; border-radius: 99px; border: 1.5px solid #e0dbd3;
          background: white; color: #57534e; font-size: 14px; font-weight: 600;
          cursor: pointer; font-family: 'DM Sans', sans-serif; transition: all 0.2s;
          white-space: nowrap;
        }
        .cat-btn:hover { border-color: #5b52e8; color: #5b52e8; background: rgba(91,82,232,0.04); }
        .cat-btn.on    { border-color: #5b52e8; background: #5b52e8; color: white; }

        .use-btn {
          display: flex; align-items: center; justify-content: center; gap: 8px;
          width: 100%; padding: 13px; border-radius: 12px;
          background: linear-gradient(135deg, #5b52e8, #7c3aed);
          color: white; font-size: 14px; font-weight: 700; border: none;
          cursor: pointer; font-family: 'DM Sans', sans-serif;
          box-shadow: 0 4px 14px rgba(91,82,232,0.28); transition: all 0.2s;
        }
        .use-btn:hover { transform: translateY(-1px); box-shadow: 0 8px 24px rgba(91,82,232,0.4); }

        .pro-btn {
          display: flex; align-items: center; justify-content: center; gap: 8px;
          width: 100%; padding: 13px; border-radius: 12px;
          background: linear-gradient(135deg, #1e1b4b, #5b52e8);
          color: white; font-size: 14px; font-weight: 700; border: none;
          cursor: pointer; font-family: 'DM Sans', sans-serif;
          box-shadow: 0 4px 14px rgba(30,27,75,0.28); transition: all 0.2s;
        }
        .pro-btn:hover { transform: translateY(-1px); box-shadow: 0 8px 24px rgba(30,27,75,0.4); }

        .preview-overlay {
          position: absolute; inset: 0; border-radius: 20px;
          background: rgba(91,82,232,0.88); display: flex; align-items: center;
          justify-content: center; opacity: 0; transition: opacity 0.25s;
          backdrop-filter: blur(2px);
        }
        .tc:hover .preview-overlay { opacity: 1; }

        .pro-lock-overlay {
          position: absolute; top: 0; left: 0; right: 0; bottom: 0;
          background: rgba(15,14,23,0.54); display: flex; align-items: center;
          justify-content: center; border-radius: 8px 8px 0 0;
          backdrop-filter: blur(3px);
          pointer-events: none;
        }

        .skel {
          background: linear-gradient(90deg, #f0ede8 25%, #e8e4de 50%, #f0ede8 75%);
          background-size: 200% 100%; animation: shimmer 1.5s infinite; border-radius: 8px;
        }

        .stat-pill {
          display: inline-flex; align-items: center; gap: 8px; padding: 10px 20px;
          border-radius: 99px; background: rgba(255,255,255,0.12);
          border: 1px solid rgba(255,255,255,0.18); font-size: 14px; font-weight: 600;
          color: rgba(255,255,255,0.9); font-family: 'DM Sans', sans-serif;
          backdrop-filter: blur(8px);
        }

        .free-badge {
          position: absolute; top: 12px; right: 12px; padding: 4px 11px;
          border-radius: 99px; font-size: 11px; font-weight: 700; font-family: 'DM Sans', sans-serif;
        }

        .modal-overlay {
          position: fixed; inset: 0; background: rgba(0,0,0,0.65); z-index: 1000;
          display: flex; align-items: center; justify-content: center; padding: 20px;
          backdrop-filter: blur(6px); animation: fadeUp 0.2s ease;
        }
        .modal-box {
          width: 100%; max-width: 920px; background: white; border-radius: 24px;
          overflow: hidden; box-shadow: 0 30px 100px rgba(0,0,0,0.25);
          display: grid; grid-template-columns: 1fr 340px; max-height: 90vh;
        }
      `}</style>

            <Navbar />

            {/* ══ HERO ══ */}
            <section ref={heroRef} style={{ paddingTop: 120, paddingBottom: 80, background: 'linear-gradient(160deg,#0f0e17 0%,#1e1b4b 50%,#0f0e17 100%)', position: 'relative', overflow: 'hidden' }}>
                <div style={{ position: 'absolute', top: -100, left: '20%', width: 500, height: 500, borderRadius: '50%', background: 'radial-gradient(circle,rgba(91,82,232,0.18) 0%,transparent 70%)', pointerEvents: 'none' }} />
                <div style={{ position: 'absolute', bottom: -80, right: '15%', width: 400, height: 400, borderRadius: '50%', background: 'radial-gradient(circle,rgba(124,58,237,0.14) 0%,transparent 70%)', pointerEvents: 'none' }} />
                <div style={{ position: 'absolute', inset: 0, backgroundImage: 'radial-gradient(circle,rgba(255,255,255,0.07) 1px,transparent 1px)', backgroundSize: '30px 30px', pointerEvents: 'none' }} />

                <div style={{ maxWidth: 900, margin: '0 auto', padding: '0 24px', textAlign: 'center', position: 'relative', zIndex: 1 }}>
                    <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '8px 20px', borderRadius: 99, background: 'rgba(91,82,232,0.2)', border: '1px solid rgba(91,82,232,0.4)', marginBottom: 28, animation: 'fadeUp 0.5s ease 0.1s both' }}>
                        <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#a78bfa', animation: 'pulse 2s infinite' }} />
                        <span style={{ fontSize: 13, fontWeight: 700, color: '#c4b5fd', fontFamily: 'DM Sans,sans-serif' }}>
                            {templates.length} Professional Templates · Designed to get you hired
                        </span>
                    </div>

                    <h1 style={{ fontFamily: 'Syne,sans-serif', fontSize: 'clamp(38px,6vw,68px)', fontWeight: 800, lineHeight: 1.06, color: 'white', marginBottom: 20, letterSpacing: '-0.03em', animation: 'fadeUp 0.5s ease 0.2s both', opacity: 0 }}>
                        Resume Templates That
                        <br />
                        <span style={{ background: 'linear-gradient(135deg,#a78bfa,#60a5fa)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>
                            Actually Get Interviews
                        </span>
                    </h1>

                    <p style={{ fontSize: 18, color: 'rgba(255,255,255,0.65)', lineHeight: 1.7, maxWidth: 560, margin: '0 auto 36px', fontFamily: 'DM Sans,sans-serif', animation: 'fadeUp 0.5s ease 0.3s both', opacity: 0 }}>
                        Every template is ATS-optimized and role-specific. Pick one, fill in your details with AI, and apply with confidence.
                    </p>

                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, justifyContent: 'center', marginBottom: 48, animation: 'fadeUp 0.5s ease 0.4s both', opacity: 0 }}>
                        {[
                            { icon: '📄', label: `${templates.length}+ Templates` },
                            { icon: '✅', label: '100% ATS Compatible' },
                            { icon: '⬇', label: `${(totalDownloads / 1000).toFixed(1)}k+ Downloads` },
                            { icon: '⚡', label: 'AI Auto-fill' },
                        ].map(s => (
                            <div key={s.label} className="stat-pill">
                                <span>{s.icon}</span>
                                {s.label}
                            </div>
                        ))}
                    </div>

                    {/* Floating mini resume previews */}
                    <div style={{ display: 'flex', gap: 16, justifyContent: 'center', flexWrap: 'wrap', animation: 'fadeUp 0.5s ease 0.5s both', opacity: 0 }}>
                        {[
                            { accent: '#5b52e8', hs: 'dark', delay: '0s' },
                            { accent: '#059669', hs: 'minimal', delay: '0.5s' },
                            { accent: '#7c3aed', hs: 'gradient', delay: '1s' },
                        ].map((p, i) => (
                            <div key={i} style={{ width: 140, height: 196, borderRadius: 10, overflow: 'hidden', boxShadow: '0 16px 48px rgba(0,0,0,0.35)', border: '1px solid rgba(255,255,255,0.1)', animation: `float 4s ease-in-out ${p.delay} infinite`, flexShrink: 0 }}>
                                <MiniResume accent={p.accent} headerStyle={p.hs} name="Preview" />
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* ══ TEMPLATES GRID ══ */}
            <section style={{ background: '#efece7', padding: '64px 24px 80px', minHeight: 600 }}>
                <div style={{ maxWidth: 1200, margin: '0 auto' }}>

                    <div style={{ textAlign: 'center', marginBottom: 40 }}>
                        <h2 style={{ fontFamily: 'Syne,sans-serif', fontSize: 'clamp(28px,4vw,42px)', fontWeight: 700, color: '#1c1917', marginBottom: 12, letterSpacing: '-0.02em' }}>
                            Browse All Templates
                        </h2>
                        <p style={{ fontSize: 16, color: '#57534e', fontFamily: 'DM Sans,sans-serif', maxWidth: 480, margin: '0 auto' }}>
                            {user
                                ? isPro
                                    ? 'Pro access — all templates unlocked. Customize any with AI in seconds.'
                                    : 'Free plan — edit any free template. Upgrade to Pro to unlock all premium designs.'
                                : 'Sign in to start editing. Free templates are available to all users.'}
                        </p>
                    </div>

                    {/* Category filters */}
                    <div style={{ display: 'flex', gap: 8, justifyContent: 'center', flexWrap: 'wrap', marginBottom: 44 }}>
                        {CATEGORIES.map(cat => (
                            <button
                                key={cat}
                                className={`cat-btn ${activeCategory === cat ? 'on' : ''}`}
                                onClick={() => setActiveCategory(cat)}
                            >
                                {cat}
                                {cat !== 'All' && templates.filter(t => t.category === cat).length > 0 && (
                                    <span style={{ marginLeft: 6, fontSize: 12, opacity: 0.7 }}>
                                        ({templates.filter(t => t.category === cat).length})
                                    </span>
                                )}
                            </button>
                        ))}
                    </div>

                    {/* Loading skeleton */}
                    {loading && (
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 20 }}>
                            {[1, 2, 3, 4, 5, 6].map(i => (
                                <div key={i} style={{ borderRadius: 20, overflow: 'hidden', border: '1px solid #e0dbd3' }}>
                                    <div className="skel" style={{ height: 280 }} />
                                    <div style={{ padding: 20 }}>
                                        <div className="skel" style={{ height: 16, width: '60%', marginBottom: 10 }} />
                                        <div className="skel" style={{ height: 12, width: '80%', marginBottom: 6 }} />
                                        <div className="skel" style={{ height: 12, width: '65%' }} />
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}

                    {!loading && filtered.length === 0 && (
                        <div style={{ textAlign: 'center', padding: '60px 40px' }}>
                            <p style={{ fontSize: 18, color: '#a8a29e', fontFamily: 'DM Sans,sans-serif' }}>
                                No templates in this category yet.
                            </p>
                        </div>
                    )}

                    {/* Templates grid */}
                    {!loading && filtered.length > 0 && (
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 22 }}>
                            {filtered.map((t, idx) => {
                                const accent = t.template_data?.accent_color || '#5b52e8';
                                const hs = t.template_data?.header_style || 'dark';
                                // A template is locked when: user is free plan AND template is pro
                                const isLocked = user && !isPro && !t.is_free;
                                // Unauthenticated users see all templates but must sign in to use any
                                return (
                                    <div
                                        key={t.id}
                                        className={`tc ${isLocked ? 'locked' : ''}`}
                                        style={{ animation: `fadeUp 0.5s ease ${(idx % 6) * 0.07}s both`, opacity: 0 }}
                                        onClick={() => setSelected(t)}
                                    >
                                        {/* Resume preview area */}
                                        <div style={{ height: 290, background: '#f8f7f5', position: 'relative', padding: '16px 16px 0', display: 'flex', justifyContent: 'center' }}>
                                            <div style={{ width: '82%', height: '100%', borderRadius: '8px 8px 0 0', overflow: 'hidden', boxShadow: '0 4px 20px rgba(0,0,0,0.12)', border: '1px solid #e5e7eb', borderBottom: 'none', position: 'relative' }}>
                                                {t.preview_url ? (
                                                    <img src={t.preview_url} alt={t.name} style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'top' }} />
                                                ) : (
                                                    <MiniResume accent={accent} headerStyle={hs} name={t.name} />
                                                )}
                                                {/* Lock overlay for pro templates on free plan */}
                                                {isLocked && (
                                                    <div className="pro-lock-overlay">
                                                        <div style={{ textAlign: 'center' }}>
                                                            <div style={{ fontSize: 28, marginBottom: 6 }}>🔒</div>
                                                            <p style={{ fontSize: 12, fontWeight: 700, color: 'white', fontFamily: 'DM Sans,sans-serif', margin: 0 }}>Pro Only</p>
                                                        </div>
                                                    </div>
                                                )}
                                            </div>
                                            <div className="free-badge" style={{ background: t.is_free ? 'rgba(22,163,74,0.90)' : 'rgba(91,82,232,0.90)', color: 'white' }}>
                                                {t.is_free ? '✓ Free' : '⚡ Pro'}
                                            </div>
                                            {/* Hover overlay — only for unlocked or unauthenticated (preview still allowed) */}
                                            {!isLocked && (
                                                <div className="preview-overlay">
                                                    <div style={{ textAlign: 'center' }}>
                                                        <div style={{ fontSize: 28, marginBottom: 10 }}>👁</div>
                                                        <p style={{ fontSize: 14, fontWeight: 700, color: 'white', fontFamily: 'DM Sans,sans-serif', margin: 0 }}>Preview Template</p>
                                                    </div>
                                                </div>
                                            )}
                                        </div>

                                        {/* Card info */}
                                        <div style={{ padding: '18px 20px 20px' }}>
                                            <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 8, marginBottom: 8 }}>
                                                <div>
                                                    <h3 style={{ fontFamily: 'Syne,sans-serif', fontSize: 16, fontWeight: 700, color: '#1c1917', margin: '0 0 3px' }}>{t.name}</h3>
                                                    <span style={{ fontSize: 12, color: accent, fontWeight: 600, fontFamily: 'DM Sans,sans-serif', background: `${accent}10`, padding: '2px 9px', borderRadius: 99, border: `1px solid ${accent}25` }}>
                                                        {t.category}
                                                    </span>
                                                </div>
                                                <p style={{ fontSize: 12, color: '#a8a29e', fontFamily: 'DM Sans,sans-serif', margin: 0, flexShrink: 0 }}>
                                                    ⬇ {(t.downloads || 0).toLocaleString()}
                                                </p>
                                            </div>

                                            {t.description && (
                                                <p style={{ fontSize: 13, color: '#57534e', fontFamily: 'DM Sans,sans-serif', lineHeight: 1.55, marginBottom: 12 }}>
                                                    {t.description.length > 85 ? t.description.slice(0, 85) + '...' : t.description}
                                                </p>
                                            )}

                                            {t.tags?.length > 0 && (
                                                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5, marginBottom: 14 }}>
                                                    {t.tags.slice(0, 3).map(tag => (
                                                        <span key={tag} style={{ padding: '3px 9px', borderRadius: 99, fontSize: 11, fontWeight: 600, fontFamily: 'DM Sans,sans-serif', background: '#efece7', color: '#57534e', border: '1px solid #dedad3' }}>
                                                            {tag}
                                                        </span>
                                                    ))}
                                                </div>
                                            )}

                                            {/* Action button — context-aware */}
                                            {!user ? (
                                                <button
                                                    className="use-btn"
                                                    onClick={e => handleUseTemplate(t, e)}
                                                >
                                                    {t.is_free ? '✨ Use Free Template →' : '⚡ Use Pro Template →'}
                                                </button>
                                            ) : isLocked ? (
                                                <button
                                                    className="pro-btn"
                                                    onClick={e => handleUseTemplate(t, e)}
                                                >
                                                    🔒 Upgrade to Pro →
                                                </button>
                                            ) : (
                                                <button
                                                    className="use-btn"
                                                    onClick={e => handleUseTemplate(t, e)}
                                                >
                                                    ✨ Use This Template →
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>
            </section>

            {/* ══ CTA BANNER ══ */}
            <section style={{ background: 'linear-gradient(135deg,#1e1b4b,#312e81)', padding: '80px 24px' }}>
                <div style={{ maxWidth: 800, margin: '0 auto', textAlign: 'center', position: 'relative' }}>
                    <div style={{ position: 'absolute', top: -40, left: '50%', transform: 'translateX(-50%)', width: 400, height: 400, borderRadius: '50%', background: 'radial-gradient(circle,rgba(167,139,250,0.12) 0%,transparent 70%)', pointerEvents: 'none' }} />
                    <h2 style={{ fontFamily: 'Syne,sans-serif', fontSize: 'clamp(28px,4vw,46px)', fontWeight: 800, color: 'white', marginBottom: 16, letterSpacing: '-0.025em', position: 'relative', zIndex: 1 }}>
                        Can't find the perfect template?
                    </h2>
                    <p style={{ fontSize: 17, color: 'rgba(255,255,255,0.65)', lineHeight: 1.7, marginBottom: 36, fontFamily: 'DM Sans,sans-serif', position: 'relative', zIndex: 1 }}>
                        Use our AI Resume Builder to create a fully custom resume from scratch — or upload your existing one and let AI optimize it for any role.
                    </p>
                    <div style={{ display: 'flex', gap: 14, justifyContent: 'center', flexWrap: 'wrap', position: 'relative', zIndex: 1 }}>
                        {user ? (
                            <>
                                <Link href="/dashboard/resume-builder">
                                    <button style={{ padding: '15px 32px', borderRadius: 14, background: 'white', color: '#1e1b4b', fontSize: 16, fontWeight: 700, border: 'none', cursor: 'pointer', fontFamily: 'DM Sans,sans-serif', boxShadow: '0 4px 20px rgba(255,255,255,0.2)', transition: 'all 0.2s' }}>
                                        ✨ Build with AI
                                    </button>
                                </Link>
                                <Link href="/dashboard/ats-score">
                                    <button style={{ padding: '15px 32px', borderRadius: 14, background: 'rgba(255,255,255,0.10)', color: 'white', fontSize: 16, fontWeight: 600, border: '1px solid rgba(255,255,255,0.25)', cursor: 'pointer', fontFamily: 'DM Sans,sans-serif', backdropFilter: 'blur(8px)', transition: 'all 0.2s' }}>
                                        📊 Check ATS Score
                                    </button>
                                </Link>
                            </>
                        ) : (
                            <>
                                <Link href="/auth/signup">
                                    <button style={{ padding: '15px 32px', borderRadius: 14, background: 'white', color: '#1e1b4b', fontSize: 16, fontWeight: 700, border: 'none', cursor: 'pointer', fontFamily: 'DM Sans,sans-serif', boxShadow: '0 4px 20px rgba(255,255,255,0.2)', transition: 'all 0.2s' }}>
                                        ✨ Get Started Free
                                    </button>
                                </Link>
                                <Link href="/auth/login">
                                    <button style={{ padding: '15px 32px', borderRadius: 14, background: 'rgba(255,255,255,0.10)', color: 'white', fontSize: 16, fontWeight: 600, border: '1px solid rgba(255,255,255,0.25)', cursor: 'pointer', fontFamily: 'DM Sans,sans-serif', backdropFilter: 'blur(8px)', transition: 'all 0.2s' }}>
                                        Sign in →
                                    </button>
                                </Link>
                            </>
                        )}
                    </div>
                </div>
            </section>

            <Footer />

            {/* ══ SIGN-IN WALL MODAL ══ */}
            {signInModal && (
                <SignInModal
                    templateName={signInModal.name}
                    onClose={() => setSignInModal(null)}
                />
            )}

            {/* ══ PRO UPGRADE MODAL ══ */}
            {proModal && (
                <ProModal
                    templateName={proModal.name}
                    onClose={() => setProModal(null)}
                />
            )}

            {/* ══ PREVIEW MODAL ══ */}
            {selected && !signInModal && !proModal && (
                <div className="modal-overlay" onClick={() => setSelected(null)}>
                    <div className="modal-box" onClick={e => e.stopPropagation()}>

                        {/* Left: large preview */}
                        <div style={{ background: '#f0ede8', padding: '32px', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
                            <div style={{ width: '100%', maxWidth: 420, borderRadius: 14, overflow: 'hidden', boxShadow: '0 16px 56px rgba(0,0,0,0.18)', border: '1px solid #e0dbd3' }}>
                                {selected.preview_url ? (
                                    <img src={selected.preview_url} alt={selected.name} style={{ width: '100%', display: 'block' }} />
                                ) : (
                                    <div style={{ height: 560 }}>
                                        <MiniResume
                                            accent={selected.template_data?.accent_color || '#5b52e8'}
                                            headerStyle={selected.template_data?.header_style || 'dark'}
                                            name={selected.name}
                                        />
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Right: info + actions */}
                        <div style={{ padding: '36px 32px', display: 'flex', flexDirection: 'column', overflowY: 'auto', position: 'relative' }}>
                            <button onClick={() => setSelected(null)} style={{ position: 'absolute', top: 20, right: 24, width: 34, height: 34, borderRadius: 10, background: '#efece7', border: 'none', cursor: 'pointer', fontSize: 18, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#57534e', zIndex: 10 }}>✕</button>

                            <div style={{ flex: 1 }}>
                                <span style={{ display: 'inline-block', padding: '5px 14px', borderRadius: 99, fontSize: 12, fontWeight: 700, fontFamily: 'DM Sans,sans-serif', background: selected.is_free ? 'rgba(22,163,74,0.10)' : 'rgba(91,82,232,0.10)', color: selected.is_free ? '#16a34a' : '#5b52e8', border: `1px solid ${selected.is_free ? 'rgba(22,163,74,0.25)' : 'rgba(91,82,232,0.25)'}`, marginBottom: 14 }}>
                                    {selected.is_free ? '✓ Free Template' : '⚡ Pro Template'}
                                </span>

                                <h2 style={{ fontFamily: 'Syne,sans-serif', fontSize: 26, fontWeight: 800, color: '#1c1917', margin: '0 0 8px', letterSpacing: '-0.02em' }}>
                                    {selected.name}
                                </h2>
                                <p style={{ fontSize: 14, color: '#57534e', lineHeight: 1.65, fontFamily: 'DM Sans,sans-serif', marginBottom: 20 }}>
                                    {selected.description}
                                </p>

                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 20 }}>
                                    {[
                                        { label: 'Category', value: selected.category },
                                        { label: 'Downloads', value: (selected.downloads || 0).toLocaleString() },
                                    ].map(s => (
                                        <div key={s.label} style={{ padding: '12px 16px', background: '#faf7f4', border: '1px solid #e0dbd3', borderRadius: 12 }}>
                                            <p style={{ fontSize: 10, fontWeight: 700, color: '#a8a29e', fontFamily: 'DM Sans,sans-serif', textTransform: 'uppercase', letterSpacing: '0.07em', margin: '0 0 3px' }}>{s.label}</p>
                                            <p style={{ fontSize: 14, fontWeight: 700, color: '#1c1917', fontFamily: 'DM Sans,sans-serif', margin: 0 }}>{s.value}</p>
                                        </div>
                                    ))}
                                </div>

                                {selected.tags?.length > 0 && (
                                    <div style={{ marginBottom: 20 }}>
                                        <p style={{ fontSize: 11, fontWeight: 700, color: '#a8a29e', fontFamily: 'DM Sans,sans-serif', textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: 10 }}>Tags</p>
                                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                                            {selected.tags.map(tag => (
                                                <span key={tag} style={{ padding: '5px 13px', borderRadius: 99, fontSize: 12, fontWeight: 600, fontFamily: 'DM Sans,sans-serif', background: '#efece7', color: '#57534e', border: '1px solid #dedad3' }}>{tag}</span>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                <div style={{ marginBottom: 24 }}>
                                    <p style={{ fontSize: 11, fontWeight: 700, color: '#a8a29e', fontFamily: 'DM Sans,sans-serif', textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: 10 }}>Includes</p>
                                    {[
                                        'ATS-optimized formatting',
                                        'AI auto-fill support',
                                        'Fully customizable colors & fonts',
                                        '1-click export to PDF',
                                        'Mobile responsive preview',
                                    ].map(f => (
                                        <div key={f} style={{ display: 'flex', alignItems: 'center', gap: 9, marginBottom: 8 }}>
                                            <div style={{ width: 18, height: 18, borderRadius: '50%', background: 'rgba(22,163,74,0.10)', border: '1px solid rgba(22,163,74,0.22)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                                                <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="#16a34a" strokeWidth="3"><path d="M20 6L9 17l-5-5" /></svg>
                                            </div>
                                            <span style={{ fontSize: 13, color: '#374151', fontFamily: 'DM Sans,sans-serif' }}>{f}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                                <button
                                    className={selected.is_free || isPro ? 'use-btn' : 'pro-btn'}
                                    onClick={() => handleUseTemplate(selected)}
                                >
                                    {!user
                                        ? '✨ Sign in to Use Template →'
                                        : !selected.is_free && !isPro
                                            ? '🔒 Upgrade to Pro →'
                                            : '✨ Use This Template →'}
                                </button>
                                <button onClick={() => setSelected(null)} style={{ width: '100%', padding: '12px', borderRadius: 12, border: '1px solid #e0dbd3', background: 'white', color: '#57534e', fontSize: 14, fontWeight: 600, cursor: 'pointer', fontFamily: 'DM Sans,sans-serif', transition: 'all 0.2s' }}>
                                    Browse More Templates
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}
