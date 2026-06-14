import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

// Fallback templates served when the DB table is empty or not yet seeded
const FALLBACK_TEMPLATES = [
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

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const category = searchParams.get('category');
  const limit = Number(searchParams.get('limit') ?? 50);

  try {
    let query = supabase
      .from('resume_templates')
      .select('id,name,description,category,tags,preview_url,thumbnail_url,is_free,sort_order,downloads,template_data,created_at')
      .eq('is_published', true)
      .order('sort_order', { ascending: true })
      .limit(limit);

    if (category && category !== 'All') query = query.eq('category', category);

    const { data, error } = await query;

    if (error) {
      // Table may not exist yet — return fallback instead of 500
      console.warn('[/api/templates] DB error (table may not exist):', error.message);
      return NextResponse.json(
        { templates: category && category !== 'All'
            ? FALLBACK_TEMPLATES.filter(t => t.category === category)
            : FALLBACK_TEMPLATES },
        { headers: { 'Cache-Control': 's-maxage=60, stale-while-revalidate=300' } }
      );
    }

    const templates = (data && data.length > 0) ? data : FALLBACK_TEMPLATES;
    return NextResponse.json({ templates }, {
      headers: { 'Cache-Control': 's-maxage=60, stale-while-revalidate=300' },
    });
  } catch (err) {
    console.error('[/api/templates] Unexpected error:', err);
    return NextResponse.json({ templates: FALLBACK_TEMPLATES }, {
      headers: { 'Cache-Control': 's-maxage=60, stale-while-revalidate=300' },
    });
  }
}
