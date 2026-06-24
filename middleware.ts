import { NextRequest, NextResponse } from 'next/server';

export async function middleware(req: NextRequest) {
  const url = req.nextUrl;
  const hostname = req.headers.get('host') || '';

  // Exclude static assets, Next.js internal files, and API routes from rewriting
  if (
    url.pathname.startsWith('/api') ||
    url.pathname.startsWith('/_next') ||
    url.pathname.startsWith('/static') ||
    url.pathname.includes('.')
  ) {
    return NextResponse.next();
  }

  const baseDomain = process.env.NEXT_PUBLIC_BASE_DOMAIN || 'ReshireAI.app';

  // 1. Check if the request is for a Subdomain (e.g., john-doe.ReshireAI.app)
  const isSubdomain = hostname.endsWith(`.${baseDomain}`) && hostname !== baseDomain && !hostname.startsWith('www.');

  if (isSubdomain) {
    const slug = hostname.replace(`.${baseDomain}`, '');
    // Rewrite internally to /p/[slug]
    return NextResponse.rewrite(new URL(`/p/${slug}${url.pathname}`, req.url));
  }

  // 2. Check if the request is for a Custom Domain (e.g., myname.com)
  const isMainDomain = hostname === baseDomain || hostname === `www.${baseDomain}` || hostname === 'localhost:3002' || hostname === 'localhost:3000';

  if (!isMainDomain) {
    try {
      const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
      const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

      if (supabaseUrl && supabaseKey) {
        // Direct REST query to Supabase (safe for Edge runtime) to find portfolio ID
        const dbRes = await fetch(
          `${supabaseUrl}/rest/v1/portfolios?select=id&customDomain=eq.${hostname.toLowerCase().trim()}&domainStatus=eq.active`,
          {
            headers: {
              apikey: supabaseKey,
              Authorization: `Bearer ${supabaseKey}`,
            },
          }
        );

        const data = await dbRes.json();
        if (Array.isArray(data) && data.length > 0) {
          const portfolioId = data[0].id;
          // Rewrite internally to /p/[portfolioId]
          return NextResponse.rewrite(new URL(`/p/${portfolioId}${url.pathname}`, req.url));
        }
      }
    } catch (err) {
      console.error('[Middleware Custom Domain Error]:', err);
    }
  }

  // Pass through by default
  return NextResponse.next();
}

// Match all routes except standard static exclusions
export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|api/).*)'],
};
