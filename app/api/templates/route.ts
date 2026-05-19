import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

// Fallback templates served when the DB table is empty or not yet seeded
const FALLBACK_TEMPLATES = [
  { id: 'modern', name: 'Modern Indigo', description: 'Clean two-column layout with purple accents. Perfect for tech roles.', category: 'Modern', tags: ['ATS-Friendly', 'Tech', '2-Column'], preview_url: '', thumbnail_url: '', is_free: true, sort_order: 0, downloads: 0, template_data: { accent_color: '#5b52e8', header_style: 'dark' }, created_at: '' },
  { id: 'classic', name: 'Executive Navy', description: 'Premium executive layout. Ideal for senior and leadership roles.', category: 'Executive', tags: ['Senior', 'Leadership', 'Classic'], preview_url: '', thumbnail_url: '', is_free: true, sort_order: 1, downloads: 0, template_data: { accent_color: '#1d4ed8', header_style: 'gradient' }, created_at: '' },
  { id: 'minimal', name: 'Minimal Green', description: 'Ultra-clean single-column design. ATS optimized for maximum compatibility.', category: 'Minimal', tags: ['ATS-Friendly', 'Clean', '1-Column'], preview_url: '', thumbnail_url: '', is_free: true, sort_order: 2, downloads: 0, template_data: { accent_color: '#059669', header_style: 'minimal' }, created_at: '' },
  { id: 'executive', name: 'Professional Violet', description: 'Timeless professional layout with elegant typography and structure.', category: 'Professional', tags: ['Classic', 'Professional', 'Traditional'], preview_url: '', thumbnail_url: '', is_free: true, sort_order: 3, downloads: 0, template_data: { accent_color: '#7c3aed', header_style: 'dark' }, created_at: '' },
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
