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
    template_data: { accent_color?: string; header_style?: string; layout?: string; bg_color?: string; sidebar_color?: string };
    created_at: string;
    tier?: 'free' | 'pro' | 'premium';
}

const CATEGORIES = ['All', 'Professional', 'Creative', 'Executive', 'Minimal', 'Modern', 'Technical', 'Academic'];
const TIERS = [
    { key: 'all', label: 'All' },
    { key: 'free', label: '🆓 Free' },
    { key: 'pro', label: '⚡ Pro' },
    { key: 'premium', label: '👑 Gold' },
];

const MOCK_TEMPLATES: Template[] = [
    // ── FREE (4) ──────────────────────────────────────────────────────────────
    { id: 'clean-slate', name: 'Clean Slate', description: 'Minimal single-column layout with slate gray accents. Perfect for any role.', category: 'Minimal', tags: ['ATS-Friendly', 'Clean', '1-Column'], preview_url: '', thumbnail_url: '', is_free: true, sort_order: 0, downloads: 3420, template_data: { accent_color: '#374151', header_style: 'minimal', layout: 'single' }, tier: 'free', created_at: '' },
    { id: 'minimal-green', name: 'Minimal Green', description: 'Ultra-clean ATS-first design with emerald accents. Maximum compatibility.', category: 'Minimal', tags: ['ATS-Friendly', 'Clean', '1-Column'], preview_url: '', thumbnail_url: '', is_free: true, sort_order: 1, downloads: 3210, template_data: { accent_color: '#059669', header_style: 'minimal', layout: 'single' }, tier: 'free', created_at: '' },
    { id: 'classic-charcoal', name: 'Classic Charcoal', description: 'Traditional dark header with white body. Timeless professional look.', category: 'Professional', tags: ['Classic', 'Professional', 'Traditional'], preview_url: '', thumbnail_url: '', is_free: true, sort_order: 2, downloads: 2950, template_data: { accent_color: '#1c1917', header_style: 'dark', layout: 'single' }, tier: 'free', created_at: '' },
    { id: 'modern-indigo', name: 'Modern Indigo', description: 'Clean tech-focused layout with indigo accents. Great for tech roles.', category: 'Modern', tags: ['ATS-Friendly', 'Tech', '2-Column'], preview_url: '', thumbnail_url: '', is_free: true, sort_order: 3, downloads: 2840, template_data: { accent_color: '#5b52e8', header_style: 'dark', layout: 'single' }, tier: 'free', created_at: '' },
    // ── PRO (4) ───────────────────────────────────────────────────────────────
    { id: 'ocean-blue', name: 'Ocean Blue', description: 'Two-column with vibrant blue sidebar. Stands out while staying professional.', category: 'Creative', tags: ['Creative', '2-Column', 'Sidebar'], preview_url: '', thumbnail_url: '', is_free: false, sort_order: 4, downloads: 2100, template_data: { accent_color: '#0ea5e9', header_style: 'dark', layout: 'sidebar', sidebar_color: '#0284c7' }, tier: 'pro', created_at: '' },
    { id: 'sunset-coral', name: 'Sunset Coral', description: 'Bold creative layout with gradient header. Perfect for designers and marketers.', category: 'Creative', tags: ['Creative', 'Design', 'Marketing'], preview_url: '', thumbnail_url: '', is_free: false, sort_order: 5, downloads: 1640, template_data: { accent_color: '#f97316', header_style: 'gradient', layout: 'single' }, tier: 'pro', created_at: '' },
    { id: 'forest-emerald', name: 'Forest Emerald', description: 'Rich dark green sidebar layout. Professional and distinctive.', category: 'Professional', tags: ['Professional', 'Sidebar', 'Distinctive'], preview_url: '', thumbnail_url: '', is_free: false, sort_order: 6, downloads: 1880, template_data: { accent_color: '#047857', header_style: 'dark', layout: 'sidebar', sidebar_color: '#065f46' }, tier: 'pro', created_at: '' },
    { id: 'royal-purple', name: 'Royal Purple', description: 'Deep purple gradient header with modern typography. Bold and refined.', category: 'Modern', tags: ['Modern', 'Gradient', 'Bold'], preview_url: '', thumbnail_url: '', is_free: false, sort_order: 7, downloads: 1720, template_data: { accent_color: '#7c3aed', header_style: 'gradient', layout: 'single' }, tier: 'pro', created_at: '' },
    // ── PREMIUM (4) ───────────────────────────────────────────────────────────
    { id: 'midnight-gold', name: 'Midnight Gold', description: 'Full dark navy background with gold accents. Luxurious executive presence.', category: 'Executive', tags: ['Executive', 'Dark', 'Luxury'], preview_url: '', thumbnail_url: '', is_free: false, sort_order: 8, downloads: 1920, template_data: { accent_color: '#d4a017', header_style: 'dark', layout: 'single', bg_color: '#0f172a' }, tier: 'premium', created_at: '' },
    { id: 'diamond-frost', name: 'Diamond Frost', description: 'Frosted icy blue background with elegant two-column layout. Crisp and premium.', category: 'Executive', tags: ['Executive', 'Elegant', '2-Column'], preview_url: '', thumbnail_url: '', is_free: false, sort_order: 9, downloads: 1560, template_data: { accent_color: '#0ea5e9', header_style: 'minimal', layout: 'two-col', bg_color: '#f0f9ff' }, tier: 'premium', created_at: '' },
    { id: 'obsidian-elite', name: 'Obsidian Elite', description: 'Full black background with platinum accents and sidebar. Ultimate dark mode.', category: 'Executive', tags: ['Executive', 'Dark', 'Elite'], preview_url: '', thumbnail_url: '', is_free: false, sort_order: 10, downloads: 1340, template_data: { accent_color: '#a1a1aa', header_style: 'dark', layout: 'sidebar', bg_color: '#09090b' }, tier: 'premium', created_at: '' },
    { id: 'executive-burgundy', name: 'Executive Burgundy', description: 'Burgundy sidebar with warm cream body. Sophisticated and commanding.', category: 'Executive', tags: ['Executive', 'Sidebar', 'Luxury'], preview_url: '', thumbnail_url: '', is_free: false, sort_order: 11, downloads: 1480, template_data: { accent_color: '#7f1d1d', header_style: 'dark', layout: 'sidebar', sidebar_color: '#7f1d1d', bg_color: '#fef3c7' }, tier: 'premium', created_at: '' },
];

// ── Enhanced MiniResume preview ───────────────────────────────────────────────
function MiniResume({ accent, headerStyle, layout, bgColor, sidebarColor }: {
    accent: string; headerStyle: string; name: string;
    layout?: string; bgColor?: string; sidebarColor?: string;
}) {
    const isDarkBg = bgColor && ['#0f172a', '#09090b', '#1a1a2e'].includes(bgColor);
    const pageBg = bgColor || 'white';
    const bodyTextColor = isDarkBg ? 'rgba(255,255,255,0.55)' : '#e5e7eb';
    const bodyHeadingColor = isDarkBg ? 'rgba(255,255,255,0.85)' : '#374151';
    const sectionDivider = isDarkBg ? 'rgba(255,255,255,0.1)' : `${accent}30`;

    // ── SIDEBAR LAYOUT ───────────────────────────────────────────────────────
    if (layout === 'sidebar') {
        const sbColor = sidebarColor || accent;
        const sbBg = isDarkBg ? 'rgba(255,255,255,0.08)' : sbColor;
        const sbText = isDarkBg ? 'rgba(255,255,255,0.5)' : 'rgba(255,255,255,0.7)';
        const sbHeading = isDarkBg ? 'rgba(255,255,255,0.85)' : 'rgba(255,255,255,0.95)';
        return (
            <div style={{ width: '100%', height: '100%', background: pageBg, borderRadius: 4, overflow: 'hidden', fontFamily: 'DM Sans,sans-serif', display: 'flex' }}>
                {/* Sidebar */}
                <div style={{ width: '35%', background: sbBg, padding: '14px 10px', flexShrink: 0 }}>
                    {/* Avatar circle */}
                    <div style={{ width: 28, height: 28, borderRadius: '50%', background: isDarkBg ? accent : 'rgba(255,255,255,0.25)', margin: '0 auto 10px', border: `2px solid ${isDarkBg ? `${accent}60` : 'rgba(255,255,255,0.4)'}` }} />
                    {/* Name */}
                    <div style={{ height: 6, background: sbHeading, borderRadius: 2, marginBottom: 4, width: '80%', margin: '0 auto 4px' }} />
                    <div style={{ height: 4, background: sbText, borderRadius: 2, width: '60%', margin: '0 auto 12px' }} />
                    {/* Contact section */}
                    <div style={{ height: 4, background: sbHeading, borderRadius: 1, width: '70%', marginBottom: 6 }} />
                    <div style={{ height: 1, background: 'rgba(255,255,255,0.15)', marginBottom: 6 }} />
                    {[85, 70, 60].map((w, i) => (
                        <div key={i} style={{ height: 3, background: sbText, borderRadius: 2, marginBottom: 4, width: `${w}%` }} />
                    ))}
                    {/* Skills */}
                    <div style={{ height: 4, background: sbHeading, borderRadius: 1, width: '55%', marginTop: 10, marginBottom: 6 }} />
                    <div style={{ height: 1, background: 'rgba(255,255,255,0.15)', marginBottom: 6 }} />
                    {[1, 2, 3, 4].map(i => (
                        <div key={i} style={{ height: 10, background: 'rgba(255,255,255,0.1)', borderRadius: 3, marginBottom: 3, position: 'relative', overflow: 'hidden' }}>
                            <div style={{ height: '100%', width: `${90 - i * 15}%`, background: isDarkBg ? `${accent}90` : 'rgba(255,255,255,0.3)', borderRadius: 3 }} />
                        </div>
                    ))}
                </div>
                {/* Main body */}
                <div style={{ flex: 1, padding: '14px 12px' }}>
                    <div style={{ marginBottom: 10 }}>
                        <div style={{ height: 5, background: isDarkBg ? accent : accent, borderRadius: 1, width: '40%', marginBottom: 5 }} />
                        <div style={{ height: 1, background: sectionDivider, marginBottom: 6 }} />
                        <div style={{ height: 5, background: bodyHeadingColor, borderRadius: 2, marginBottom: 4, width: '70%', opacity: 0.8 }} />
                        <div style={{ height: 4, background: isDarkBg ? `${accent}80` : accent, borderRadius: 2, marginBottom: 5, width: '45%', opacity: 0.8 }} />
                        {[1, 2].map(j => (
                            <div key={j} style={{ display: 'flex', gap: 4, marginBottom: 3 }}>
                                <div style={{ width: 3, height: 3, borderRadius: '50%', background: accent, marginTop: 2, flexShrink: 0, opacity: 0.8 }} />
                                <div style={{ flex: 1, height: 3, background: bodyTextColor, borderRadius: 2 }} />
                            </div>
                        ))}
                    </div>
                    <div>
                        <div style={{ height: 5, background: isDarkBg ? accent : accent, borderRadius: 1, width: '35%', marginBottom: 5 }} />
                        <div style={{ height: 1, background: sectionDivider, marginBottom: 6 }} />
                        <div style={{ height: 5, background: bodyHeadingColor, borderRadius: 2, marginBottom: 4, width: '65%', opacity: 0.8 }} />
                        <div style={{ height: 4, background: isDarkBg ? `${accent}80` : accent, borderRadius: 2, marginBottom: 5, width: '40%', opacity: 0.8 }} />
                        {[1, 2].map(j => (
                            <div key={j} style={{ display: 'flex', gap: 4, marginBottom: 3 }}>
                                <div style={{ width: 3, height: 3, borderRadius: '50%', background: accent, marginTop: 2, flexShrink: 0, opacity: 0.8 }} />
                                <div style={{ flex: 1, height: 3, background: bodyTextColor, borderRadius: 2 }} />
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        );
    }

    // ── TWO-COLUMN LAYOUT ────────────────────────────────────────────────────
    if (layout === 'two-col') {
        return (
            <div style={{ width: '100%', height: '100%', background: pageBg, borderRadius: 4, overflow: 'hidden', fontFamily: 'DM Sans,sans-serif' }}>
                {/* Minimal header */}
                <div style={{ padding: '14px 16px 10px', borderBottom: `2px solid ${accent}25` }}>
                    <div style={{ height: 9, background: isDarkBg ? 'rgba(255,255,255,0.85)' : '#1c1917', borderRadius: 2, marginBottom: 5, width: '50%' }} />
                    <div style={{ height: 5, background: accent, borderRadius: 2, width: '35%', opacity: 0.8 }} />
                </div>
                {/* Two columns */}
                <div style={{ display: 'flex', gap: 10, padding: '10px 14px 14px' }}>
                    {/* Left col */}
                    <div style={{ flex: 1 }}>
                        <div style={{ height: 5, background: accent, borderRadius: 1, width: '50%', marginBottom: 5 }} />
                        <div style={{ height: 1, background: sectionDivider, marginBottom: 6 }} />
                        <div style={{ height: 5, background: bodyHeadingColor, borderRadius: 2, marginBottom: 3, width: '80%', opacity: 0.8 }} />
                        <div style={{ height: 4, background: isDarkBg ? `${accent}70` : accent, borderRadius: 2, marginBottom: 5, width: '55%', opacity: 0.7 }} />
                        {[1, 2, 3].map(j => (
                            <div key={j} style={{ display: 'flex', gap: 3, marginBottom: 3 }}>
                                <div style={{ width: 3, height: 3, borderRadius: '50%', background: accent, marginTop: 1, flexShrink: 0, opacity: 0.7 }} />
                                <div style={{ flex: 1, height: 3, background: bodyTextColor, borderRadius: 2 }} />
                            </div>
                        ))}
                        <div style={{ height: 5, background: accent, borderRadius: 1, width: '45%', marginTop: 8, marginBottom: 5 }} />
                        <div style={{ height: 1, background: sectionDivider, marginBottom: 6 }} />
                        {[90, 75, 85].map((w, i) => (
                            <div key={i} style={{ height: 3, background: bodyTextColor, borderRadius: 2, marginBottom: 3, width: `${w}%` }} />
                        ))}
                    </div>
                    {/* Right col */}
                    <div style={{ flex: 1 }}>
                        <div style={{ height: 5, background: accent, borderRadius: 1, width: '50%', marginBottom: 5 }} />
                        <div style={{ height: 1, background: sectionDivider, marginBottom: 6 }} />
                        {[80, 65, 75, 60].map((w, i) => (
                            <div key={i} style={{ height: 3, background: bodyTextColor, borderRadius: 2, marginBottom: 3, width: `${w}%` }} />
                        ))}
                        <div style={{ height: 5, background: accent, borderRadius: 1, width: '40%', marginTop: 8, marginBottom: 5 }} />
                        <div style={{ height: 1, background: sectionDivider, marginBottom: 6 }} />
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 3 }}>
                            {[40, 35, 45, 30, 38].map((w, i) => (
                                <div key={i} style={{ height: 12, background: `${accent}18`, border: `1px solid ${accent}30`, borderRadius: 3, width: w }} />
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    // ── SINGLE / DEFAULT LAYOUT ──────────────────────────────────────────────
    const hdrBg = headerStyle === 'gradient' ? `linear-gradient(135deg,${isDarkBg ? bgColor : '#1c1917'},${accent})`
        : headerStyle === 'minimal' ? (bgColor || 'white')
            : headerStyle === 'light' ? '#f8fafc'
                : isDarkBg ? accent : '#1c1917';
    const hdrText = (headerStyle === 'minimal' || headerStyle === 'light')
        ? (isDarkBg ? 'rgba(255,255,255,0.85)' : '#1c1917')
        : 'white';

    return (
        <div style={{ width: '100%', height: '100%', background: pageBg, borderRadius: 4, overflow: 'hidden', fontFamily: 'DM Sans,sans-serif' }}>
            <div style={{ padding: '14px 16px 12px', background: hdrBg }}>
                <div style={{ height: 10, background: hdrText === 'white' ? 'rgba(255,255,255,0.9)' : (isDarkBg ? 'rgba(255,255,255,0.85)' : '#1c1917'), borderRadius: 2, marginBottom: 5, width: '55%', opacity: 0.9 }} />
                <div style={{ height: 6, background: headerStyle === 'minimal' ? accent : (isDarkBg ? accent : `rgba(255,255,255,0.6)`), borderRadius: 2, marginBottom: 6, width: '38%', opacity: headerStyle === 'minimal' || headerStyle === 'light' ? 1 : 0.75 }} />
                <div style={{ display: 'flex', gap: 10 }}>
                    {['40%', '30%', '25%'].map((w, i) => (
                        <div key={i} style={{ height: 5, background: hdrText === 'white' ? 'rgba(255,255,255,0.4)' : (isDarkBg ? 'rgba(255,255,255,0.3)' : 'rgba(0,0,0,0.25)'), borderRadius: 2, width: w }} />
                    ))}
                </div>
            </div>
            <div style={{ padding: '10px 16px 14px' }}>
                <div style={{ marginBottom: 10 }}>
                    <div style={{ height: 5, background: accent, borderRadius: 1, width: '28%', marginBottom: 5 }} />
                    <div style={{ height: 1, background: sectionDivider, borderRadius: 1, marginBottom: 7 }} />
                    {[100, 100, 70].map((w, i) => <div key={i} style={{ height: 4, background: bodyTextColor, borderRadius: 2, marginBottom: 4, width: `${w}%` }} />)}
                </div>
                <div style={{ marginBottom: 10 }}>
                    <div style={{ height: 5, background: accent, borderRadius: 1, width: '34%', marginBottom: 5 }} />
                    <div style={{ height: 1, background: sectionDivider, borderRadius: 1, marginBottom: 7 }} />
                    <div style={{ height: 6, background: bodyHeadingColor, borderRadius: 2, marginBottom: 4, width: '60%', opacity: 0.8 }} />
                    <div style={{ height: 5, background: isDarkBg ? `${accent}80` : accent, borderRadius: 2, marginBottom: 6, width: '40%', opacity: 0.8 }} />
                    {[1, 2, 3].map(j => (
                        <div key={j} style={{ display: 'flex', gap: 5, marginBottom: 4 }}>
                            <div style={{ width: 4, height: 4, borderRadius: '50%', background: accent, marginTop: 3, flexShrink: 0, opacity: 0.8 }} />
                            <div style={{ flex: 1, height: 4, background: bodyTextColor, borderRadius: 2 }} />
                        </div>
                    ))}
                </div>
                <div>
                    <div style={{ height: 5, background: accent, borderRadius: 1, width: '22%', marginBottom: 5 }} />
                    <div style={{ height: 1, background: sectionDivider, borderRadius: 1, marginBottom: 7 }} />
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

// ── Premium (Gold) upgrade wall modal ────────────────────────────────────────
function PremiumModal({ templateName, onClose }: { templateName: string; onClose: () => void }) {
    return (
        <div className="modal-overlay" onClick={onClose}>
            <div onClick={e => e.stopPropagation()} style={{ background: 'linear-gradient(160deg,#1a1814,#1c1917)', borderRadius: 24, padding: '40px 36px', maxWidth: 440, width: '100%', boxShadow: '0 30px 100px rgba(0,0,0,0.45), 0 0 0 1px rgba(212,160,23,0.2)', textAlign: 'center', position: 'relative', border: '1px solid rgba(212,160,23,0.15)' }}>
                <button onClick={onClose} style={{ position: 'absolute', top: 16, right: 20, width: 32, height: 32, borderRadius: 8, background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.1)', cursor: 'pointer', fontSize: 16, color: '#a8a29e', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>✕</button>
                <div style={{ width: 68, height: 68, borderRadius: 22, background: 'linear-gradient(135deg,#d4a017,#b8860b)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px', fontSize: 30, boxShadow: '0 8px 32px rgba(212,160,23,0.3)' }}>👑</div>
                <h2 style={{ fontFamily: 'Syne,sans-serif', fontSize: 24, fontWeight: 800, color: '#fef3c7', marginBottom: 10, letterSpacing: '-0.02em' }}>
                    Gold Template
                </h2>
                <p style={{ fontSize: 14, color: 'rgba(255,255,255,0.6)', lineHeight: 1.65, fontFamily: 'DM Sans,sans-serif', marginBottom: 8 }}>
                    <strong style={{ color: '#d4a017' }}>{templateName}</strong> is an exclusive Gold template. Upgrade to Gold to unlock the most luxurious designs.
                </p>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, margin: '20px 0 24px', textAlign: 'left' }}>
                    {['All 12 templates', 'Executive designs', 'Dark & luxury themes', 'Priority support'].map(f => (
                        <div key={f} style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                            <div style={{ width: 16, height: 16, borderRadius: '50%', background: 'rgba(212,160,23,0.15)', border: '1px solid rgba(212,160,23,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                                <svg width="8" height="8" viewBox="0 0 24 24" fill="none" stroke="#d4a017" strokeWidth="3"><path d="M20 6L9 17l-5-5" /></svg>
                            </div>
                            <span style={{ fontSize: 12, color: 'rgba(255,255,255,0.7)', fontFamily: 'DM Sans,sans-serif' }}>{f}</span>
                        </div>
                    ))}
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                    <Link href="/dashboard/settings" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, padding: '14px', borderRadius: 12, background: 'linear-gradient(135deg,#d4a017,#b8860b)', color: '#1c1917', fontSize: 15, fontWeight: 700, textDecoration: 'none', fontFamily: 'DM Sans,sans-serif', boxShadow: '0 4px 16px rgba(212,160,23,0.35)' }}>
                        👑 Upgrade to Gold
                    </Link>
                    <button onClick={onClose} style={{ padding: '12px', borderRadius: 12, background: 'rgba(255,255,255,0.06)', color: 'rgba(255,255,255,0.6)', fontSize: 14, fontWeight: 600, border: '1px solid rgba(255,255,255,0.1)', cursor: 'pointer', fontFamily: 'DM Sans,sans-serif' }}>
                        Browse Other Templates
                    </button>
                </div>
            </div>
        </div>
    );
}

// ── Tier badge helpers ───────────────────────────────────────────────────────
function getTierBadge(tier?: string, isFree?: boolean) {
    if (tier === 'premium') return { text: '👑 Gold', bg: 'rgba(212,160,23,0.90)', color: '#1c1917' };
    if (tier === 'pro' || (!isFree && tier !== 'premium')) return { text: '⚡ Pro', bg: 'rgba(91,82,232,0.90)', color: 'white' };
    return { text: '✓ Free', bg: 'rgba(22,163,74,0.90)', color: 'white' };
}

function getTierModalBadge(tier?: string, isFree?: boolean) {
    if (tier === 'premium') return { text: '👑 Gold Template', bg: 'rgba(212,160,23,0.12)', color: '#d4a017', border: 'rgba(212,160,23,0.3)' };
    if (tier === 'pro') return { text: '⚡ Pro Template', bg: 'rgba(91,82,232,0.10)', color: '#5b52e8', border: 'rgba(91,82,232,0.25)' };
    return { text: '✓ Free Template', bg: 'rgba(22,163,74,0.10)', color: '#16a34a', border: 'rgba(22,163,74,0.25)' };
}

export default function TemplatesPage() {
    const router = useRouter();
    const { user, session } = useAuth();
    const [templates, setTemplates] = useState<Template[]>([]);
    const [loading, setLoading] = useState(true);
    const [plan, setPlan] = useState('free');
    const isPro = plan === 'pro' || plan === 'premium';
    const isPremium = plan === 'premium';
    const [activeCategory, setActiveCategory] = useState('All');
    const [activeTier, setActiveTier] = useState('all');
    const [selected, setSelected] = useState<Template | null>(null);
    const [signInModal, setSignInModal] = useState<Template | null>(null);
    const [proModal, setProModal] = useState<Template | null>(null);
    const [premiumModal, setPremiumModal] = useState<Template | null>(null);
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

    const filtered = templates.filter(t => {
        const catMatch = activeCategory === 'All' || t.category === activeCategory;
        const tierMatch = activeTier === 'all' || t.tier === activeTier;
        return catMatch && tierMatch;
    });

    const totalDownloads = templates.reduce((a, t) => a + (t.downloads || 0), 0);

    // Check lock status for a template
    const getLockedState = (t: Template): 'none' | 'pro' | 'premium' => {
        if (!user) return 'none'; // unauthenticated — show all, gate on click
        if (t.tier === 'premium' && !isPremium) return 'premium';
        if (t.tier === 'pro' && !isPro) return 'pro';
        if (!t.is_free && !isPro) return 'pro';
        return 'none';
    };

    // Central handler for "Use This Template" — enforces auth + plan gates
    const handleUseTemplate = (t: Template, e?: React.MouseEvent) => {
        e?.stopPropagation();
        if (loading) return;
        if (!user) {
            setSignInModal(t);
            return;
        }
        // Premium templates: only premium users
        if (t.tier === 'premium' && !isPremium) {
            setPremiumModal(t);
            return;
        }
        // Pro templates: pro or premium users
        if (t.tier === 'pro' && !isPro) {
            setProModal(t);
            return;
        }
        // Legacy fallback: non-free on free plan
        if (!t.is_free && !isPro) {
            setProModal(t);
            return;
        }
        router.push(`/dashboard/resume-builder?template=${t.id}`);
    };

    return (
        <>
            <style>{`
        @keyframes fadeUp  { from{opacity:0;transform:translateY(14px)} to{opacity:1;transform:translateY(0)} }
        @keyframes float   { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-6px)} }
        @keyframes shimmer { 0%{background-position:-200% 0} 100%{background-position:200% 0} }
        @keyframes spin    { to{transform:rotate(360deg)} }
        @keyframes pulse   { 0%,100%{opacity:1;transform:scale(1)} 50%{opacity:0.5;transform:scale(0.85)} }
        @keyframes goldShimmer { 0%{background-position:-200% 0} 100%{background-position:200% 0} }

        .tc {
          background: white; border: 1px solid #e0dbd3; border-radius: 20px;
          overflow: hidden; cursor: pointer; position: relative;
          transition: all 0.15s ease;
        }
        .tc:hover {
          transform: translateY(-4px);
          box-shadow: 0 12px 32px rgba(0,0,0,0.11), 0 0 0 2px rgba(91,82,232,0.25);
          border-color: #7b74f0;
        }
        .tc.locked {
          cursor: default;
        }
        .tc.locked:hover {
          transform: translateY(-4px) scale(1.005);
          box-shadow: 0 12px 32px rgba(0,0,0,0.09), 0 0 0 2px rgba(91,82,232,0.2);
        }
        .tc.premium-card {
          border-color: rgba(212,160,23,0.25);
        }
        .tc.premium-card:hover {
          box-shadow: 0 12px 32px rgba(212,160,23,0.15), 0 0 0 2px rgba(212,160,23,0.35);
          border-color: #d4a017;
        }

        .cat-btn {
          padding: 10px 20px; border-radius: 99px; border: 1.5px solid #e0dbd3;
          background: white; color: #57534e; font-size: 14px; font-weight: 600;
          cursor: pointer; font-family: 'DM Sans', sans-serif; transition: all 0.2s;
          white-space: nowrap;
        }
        .cat-btn:hover { border-color: #5b52e8; color: #5b52e8; background: rgba(91,82,232,0.04); }
        .cat-btn.on    { border-color: #5b52e8; background: #5b52e8; color: white; }

        .tier-btn {
          padding: 9px 18px; border-radius: 99px; border: 1.5px solid #e0dbd3;
          background: white; color: #57534e; font-size: 13px; font-weight: 700;
          cursor: pointer; font-family: 'DM Sans', sans-serif; transition: all 0.2s;
          white-space: nowrap;
        }
        .tier-btn:hover { border-color: #5b52e8; color: #5b52e8; }
        .tier-btn.on { border-color: #5b52e8; background: #5b52e8; color: white; }
        .tier-btn.on-gold { border-color: #d4a017; background: linear-gradient(135deg,#d4a017,#b8860b); color: #1c1917; }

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

        .gold-btn {
          display: flex; align-items: center; justify-content: center; gap: 8px;
          width: 100%; padding: 13px; border-radius: 12px;
          background: linear-gradient(135deg, #d4a017, #b8860b);
          color: #1c1917; font-size: 14px; font-weight: 700; border: none;
          cursor: pointer; font-family: 'DM Sans', sans-serif;
          box-shadow: 0 4px 14px rgba(212,160,23,0.28); transition: all 0.2s;
        }
        .gold-btn:hover { transform: translateY(-1px); box-shadow: 0 8px 24px rgba(212,160,23,0.4); }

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
        .premium-lock-overlay {
          position: absolute; top: 0; left: 0; right: 0; bottom: 0;
          background: linear-gradient(160deg, rgba(15,14,23,0.65), rgba(30,24,10,0.55));
          display: flex; align-items: center; justify-content: center;
          border-radius: 8px 8px 0 0; backdrop-filter: blur(3px);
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
          overflow-y: auto; box-shadow: 0 30px 100px rgba(0,0,0,0.25);
          display: grid; grid-template-columns: 1fr; max-height: 90vh;
        }
        @media (min-width: 768px) {
          .modal-box {
            grid-template-columns: 1fr 340px;
            overflow-y: hidden;
          }
        }

        .tpl-grid {
          display: grid;
          grid-template-columns: 1fr;
          gap: 20px;
        }
        @media (min-width: 640px) {
          .tpl-grid {
            grid-template-columns: repeat(2, 1fr);
          }
        }
        @media (min-width: 1024px) {
          .tpl-grid {
            grid-template-columns: repeat(3, 1fr);
          }
        }
      `}</style>

            <Navbar />

            {/* ══ HERO ══ */}
            <section ref={heroRef} style={{ paddingTop: 120, paddingBottom: 80, background: 'linear-gradient(160deg,#0f0e17 0%,#1e1b4b 50%,#0f0e17 100%)', position: 'relative', overflow: 'hidden' }}>
                <div style={{ position: 'absolute', top: -100, left: '20%', width: 500, height: 500, borderRadius: '50%', background: 'radial-gradient(circle,rgba(91,82,232,0.18) 0%,transparent 70%)', pointerEvents: 'none' }} />
                <div style={{ position: 'absolute', bottom: -80, right: '15%', width: 400, height: 400, borderRadius: '50%', background: 'radial-gradient(circle,rgba(124,58,237,0.14) 0%,transparent 70%)', pointerEvents: 'none' }} />
                <div style={{ position: 'absolute', inset: 0, backgroundImage: 'radial-gradient(circle,rgba(255,255,255,0.07) 1px,transparent 1px)', backgroundSize: '30px 30px', pointerEvents: 'none' }} />

                <div style={{ maxWidth: 900, margin: '0 auto', padding: '0 24px', textAlign: 'center', position: 'relative', zIndex: 1 }}>
                    <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '8px 20px', borderRadius: 99, background: 'rgba(91,82,232,0.2)', border: '1px solid rgba(91,82,232,0.4)', marginBottom: 28, animation: 'fadeUp 0.25s ease both' }}>
                        <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#a78bfa', animation: 'pulse 2s infinite' }} />
                        <span style={{ fontSize: 13, fontWeight: 700, color: '#c4b5fd', fontFamily: 'DM Sans,sans-serif' }}>
                            {templates.length} Professional Templates · Designed to get you hired
                        </span>
                    </div>

                    <h1 style={{ fontFamily: 'Syne,sans-serif', fontSize: 'clamp(38px,6vw,68px)', fontWeight: 800, lineHeight: 1.06, color: 'white', marginBottom: 20, letterSpacing: '-0.03em', animation: 'fadeUp 0.25s ease 0.05s both', opacity: 0 }}>
                        Resume Templates That
                        <br />
                        <span style={{ background: 'linear-gradient(135deg,#a78bfa,#60a5fa)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>
                            Actually Get Interviews
                        </span>
                    </h1>

                    <p style={{ fontSize: 18, color: 'rgba(255,255,255,0.65)', lineHeight: 1.7, maxWidth: 560, margin: '0 auto 36px', fontFamily: 'DM Sans,sans-serif', animation: 'fadeUp 0.25s ease 0.08s both', opacity: 0 }}>
                        Every template is ATS-optimized and role-specific. Pick one, fill in your details with AI, and apply with confidence.
                    </p>

                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, justifyContent: 'center', marginBottom: 48, animation: 'fadeUp 0.25s ease 0.1s both', opacity: 0 }}>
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

                    {/* Floating mini resume previews — showcase 3 different layouts */}
                    <div style={{ display: 'flex', gap: 16, justifyContent: 'center', flexWrap: 'wrap', animation: 'fadeUp 0.25s ease 0.12s both', opacity: 0 }}>
                        {[
                            { accent: '#5b52e8', hs: 'dark', delay: '0s', layout: 'single' },
                            { accent: '#0284c7', hs: 'dark', delay: '0.5s', layout: 'sidebar', sidebarColor: '#0284c7' },
                            { accent: '#d4a017', hs: 'dark', delay: '1s', layout: 'single', bgColor: '#0f172a' },
                        ].map((p, i) => (
                            <div key={i} style={{ width: 140, height: 196, borderRadius: 10, overflow: 'hidden', boxShadow: '0 16px 48px rgba(0,0,0,0.35)', border: '1px solid rgba(255,255,255,0.1)', animation: `float 2.5s ease-in-out ${p.delay} infinite`, flexShrink: 0 }}>
                                <MiniResume accent={p.accent} headerStyle={p.hs} name="Preview" layout={p.layout} bgColor={p.bgColor} sidebarColor={p.sidebarColor} />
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
                                ? isPremium
                                    ? 'Gold access — all templates unlocked. Customize any with AI in seconds.'
                                    : isPro
                                        ? 'Pro access — free & pro templates unlocked. Upgrade to Gold for executive designs.'
                                        : 'Free plan — edit any free template. Upgrade to unlock Pro and Gold designs.'
                                : 'Sign in to start editing. Free templates are available to all users.'}
                        </p>
                    </div>

                    {/* Tier filter pills */}
                    <div style={{ display: 'flex', gap: 8, justifyContent: 'center', flexWrap: 'wrap', marginBottom: 16 }}>
                        {TIERS.map(tier => (
                            <button
                                key={tier.key}
                                className={`tier-btn ${activeTier === tier.key ? (tier.key === 'premium' ? 'on-gold' : 'on') : ''}`}
                                onClick={() => setActiveTier(tier.key)}
                            >
                                {tier.label}
                                {tier.key !== 'all' && templates.filter(t => t.tier === tier.key).length > 0 && (
                                    <span style={{ marginLeft: 4, fontSize: 11, opacity: 0.8 }}>
                                        ({templates.filter(t => t.tier === tier.key).length})
                                    </span>
                                )}
                            </button>
                        ))}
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
                        <div className="tpl-grid" style={{ gap: 20 }}>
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
                                No templates match your filters.
                            </p>
                        </div>
                    )}

                    {/* Templates grid */}
                    {!loading && filtered.length > 0 && (
                        <div className="tpl-grid" style={{ gap: 22 }}>
                            {filtered.map((t, idx) => {
                                const accent = t.template_data?.accent_color || '#5b52e8';
                                const hs = t.template_data?.header_style || 'dark';
                                const templateLayout = t.template_data?.layout || 'single';
                                const bgColor = t.template_data?.bg_color;
                                const sidebarColor = t.template_data?.sidebar_color;
                                const lockState = getLockedState(t);
                                const isLocked = lockState !== 'none';
                                const badge = getTierBadge(t.tier, t.is_free);
                                const isPremiumTemplate = t.tier === 'premium';

                                return (
                                    <div
                                        key={t.id}
                                        className={`tc ${isLocked ? 'locked' : ''} ${isPremiumTemplate ? 'premium-card' : ''}`}
                                        style={{ animation: `fadeUp 0.25s ease ${(idx % 6) * 0.04}s both`, opacity: 0 }}
                                        onClick={() => setSelected(t)}
                                    >
                                        {/* Resume preview area */}
                                        <div style={{ height: 290, background: isPremiumTemplate ? '#1a1814' : '#f8f7f5', position: 'relative', padding: '16px 16px 0', display: 'flex', justifyContent: 'center' }}>
                                            <div style={{ width: '82%', height: '100%', borderRadius: '8px 8px 0 0', overflow: 'hidden', boxShadow: isPremiumTemplate ? '0 4px 24px rgba(212,160,23,0.15)' : '0 4px 20px rgba(0,0,0,0.12)', border: isPremiumTemplate ? '1px solid rgba(212,160,23,0.2)' : '1px solid #e5e7eb', borderBottom: 'none', position: 'relative' }}>
                                                {t.preview_url ? (
                                                    <img src={t.preview_url} alt={t.name} style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'top' }} />
                                                ) : (
                                                    <MiniResume accent={accent} headerStyle={hs} name={t.name} layout={templateLayout} bgColor={bgColor} sidebarColor={sidebarColor} />
                                                )}
                                                {/* Lock overlay */}
                                                {isLocked && lockState === 'premium' && (
                                                    <div className="premium-lock-overlay">
                                                        <div style={{ textAlign: 'center' }}>
                                                            <div style={{ fontSize: 28, marginBottom: 6 }}>👑</div>
                                                            <p style={{ fontSize: 12, fontWeight: 700, color: '#d4a017', fontFamily: 'DM Sans,sans-serif', margin: 0 }}>Gold Only</p>
                                                        </div>
                                                    </div>
                                                )}
                                                {isLocked && lockState === 'pro' && (
                                                    <div className="pro-lock-overlay">
                                                        <div style={{ textAlign: 'center' }}>
                                                            <div style={{ fontSize: 28, marginBottom: 6 }}>🔒</div>
                                                            <p style={{ fontSize: 12, fontWeight: 700, color: 'white', fontFamily: 'DM Sans,sans-serif', margin: 0 }}>Pro Only</p>
                                                        </div>
                                                    </div>
                                                )}
                                            </div>
                                            <div className="free-badge" style={{ background: badge.bg, color: badge.color }}>
                                                {badge.text}
                                            </div>
                                            {/* Hover overlay */}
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
                                                    {t.tier === 'premium' ? '👑 Use Gold Template →' : t.tier === 'pro' ? '⚡ Use Pro Template →' : '✨ Use Free Template →'}
                                                </button>
                                            ) : isLocked && lockState === 'premium' ? (
                                                <button
                                                    className="gold-btn"
                                                    onClick={e => handleUseTemplate(t, e)}
                                                >
                                                    👑 Upgrade to Gold →
                                                </button>
                                            ) : isLocked && lockState === 'pro' ? (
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

            {/* ══ PREMIUM (GOLD) UPGRADE MODAL ══ */}
            {premiumModal && (
                <PremiumModal
                    templateName={premiumModal.name}
                    onClose={() => setPremiumModal(null)}
                />
            )}

            {/* ══ PREVIEW MODAL ══ */}
            {selected && !signInModal && !proModal && !premiumModal && (
                <div className="modal-overlay" onClick={() => setSelected(null)}>
                    <div className="modal-box" onClick={e => e.stopPropagation()}>

                        {/* Left: large preview */}
                        <div style={{ background: selected.tier === 'premium' ? '#1a1814' : '#f0ede8', padding: '32px', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
                            <div style={{ width: '100%', maxWidth: 420, borderRadius: 14, overflow: 'hidden', boxShadow: selected.tier === 'premium' ? '0 16px 56px rgba(212,160,23,0.12)' : '0 16px 56px rgba(0,0,0,0.18)', border: selected.tier === 'premium' ? '1px solid rgba(212,160,23,0.2)' : '1px solid #e0dbd3' }}>
                                {selected.preview_url ? (
                                    <img src={selected.preview_url} alt={selected.name} style={{ width: '100%', display: 'block' }} />
                                ) : (
                                    <div style={{ height: 560 }}>
                                        <MiniResume
                                            accent={selected.template_data?.accent_color || '#5b52e8'}
                                            headerStyle={selected.template_data?.header_style || 'dark'}
                                            name={selected.name}
                                            layout={selected.template_data?.layout || 'single'}
                                            bgColor={selected.template_data?.bg_color}
                                            sidebarColor={selected.template_data?.sidebar_color}
                                        />
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Right: info + actions */}
                        <div style={{ padding: '36px 32px', display: 'flex', flexDirection: 'column', overflowY: 'auto', position: 'relative' }}>
                            <button onClick={() => setSelected(null)} style={{ position: 'absolute', top: 20, right: 24, width: 34, height: 34, borderRadius: 10, background: '#efece7', border: 'none', cursor: 'pointer', fontSize: 18, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#57534e', zIndex: 10 }}>✕</button>

                            <div style={{ flex: 1 }}>
                                {(() => { const mb = getTierModalBadge(selected.tier, selected.is_free); return (
                                    <span style={{ display: 'inline-block', padding: '5px 14px', borderRadius: 99, fontSize: 12, fontWeight: 700, fontFamily: 'DM Sans,sans-serif', background: mb.bg, color: mb.color, border: `1px solid ${mb.border}`, marginBottom: 14 }}>
                                        {mb.text}
                                    </span>
                                ); })()}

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
                                {(() => {
                                    const ls = getLockedState(selected);
                                    if (!user) return (
                                        <button className="use-btn" onClick={() => handleUseTemplate(selected)}>
                                            ✨ Sign in to Use Template →
                                        </button>
                                    );
                                    if (ls === 'premium') return (
                                        <button className="gold-btn" onClick={() => handleUseTemplate(selected)}>
                                            👑 Upgrade to Gold →
                                        </button>
                                    );
                                    if (ls === 'pro') return (
                                        <button className="pro-btn" onClick={() => handleUseTemplate(selected)}>
                                            🔒 Upgrade to Pro →
                                        </button>
                                    );
                                    return (
                                        <button className="use-btn" onClick={() => handleUseTemplate(selected)}>
                                            ✨ Use This Template →
                                        </button>
                                    );
                                })()}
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
