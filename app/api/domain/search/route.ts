import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import dns from 'dns';

const dnsResolve = dns.promises.resolve;

const TLD_PRICES: Record<string, number> = {
  com: 899,
  in: 499,
  net: 799,
};

// Official registrar check using GoDaddy (fallback)
async function checkRegistrarAvailability(domain: string): Promise<boolean | null> {
  const apiKey = process.env.GODADDY_API_KEY;
  const apiSecret = process.env.GODADDY_API_SECRET;

  if (!apiKey || !apiSecret) {
    return null; // Skip if credentials are not configured
  }

  try {
    const res = await fetch(`https://api.godaddy.com/v1/domains/available?domain=${domain}`, {
      headers: {
        Authorization: `sso-key ${apiKey}:${apiSecret}`,
      },
    });

    if (res.ok) {
      const data = await res.json();
      return !!data.available;
    }
  } catch (err) {
    console.error(`[GoDaddy API Check Error for ${domain}]:`, err);
  }
  return null;
}

// Live DNS-based check (resolving domain to see if it exists online)
async function checkDnsAvailability(domain: string): Promise<boolean> {
  try {
    // If it resolves A records or lookup works, it is registered/active
    const addresses = await dnsResolve(domain, 'A');
    return addresses.length === 0;
  } catch {
    // DNS resolution failed -> domain is likely available
    return true;
  }
}

// Check database records to see if any user requested it
async function checkDbAvailability(domain: string): Promise<boolean> {
  const existingPortfolio = await prisma.portfolio.findFirst({
    where: { customDomain: domain.toLowerCase().trim() },
  });

  if (existingPortfolio) return false;

  const existingRequest = await prisma.domainRequest.findFirst({
    where: {
      requestedDomain: domain.toLowerCase().trim(),
      status: { in: ['pending', 'active'] },
    },
  });

  return !existingRequest;
}

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const query = searchParams.get('query');

    if (!query) {
      return NextResponse.json({ error: 'Search query is required' }, { status: 400 });
    }

    // Sanitize query: lowercase, strip protocol, spaces, and existing extensions
    let cleanQuery = query.toLowerCase().trim().replace(/^(https?:\/\/)?(www\.)?/, '');
    // Strip trailing slash or dot
    cleanQuery = cleanQuery.replace(/[\/\.]+$/, '');
    // Remove existing extension if typed (e.g. peterparker.com -> peterparker)
    cleanQuery = cleanQuery.split('.')[0];

    // Simple alphanumeric and hyphen validation
    if (!/^[a-z0-9\-]{3,63}$/.test(cleanQuery)) {
      return NextResponse.json({ error: 'Invalid domain prefix. Use 3-63 alphanumeric characters or hyphens.' }, { status: 400 });
    }

    const extensions = Object.keys(TLD_PRICES);
    const results = [];

    for (const ext of extensions) {
      const domainName = `${cleanQuery}.${ext}`;
      const price = TLD_PRICES[ext];

      // 1. Check local DB availability
      const dbAvailable = await checkDbAvailability(domainName);
      let available = dbAvailable;

      if (available) {
        // 2. Check official GoDaddy API if keys present
        const registrarAvailable = await checkRegistrarAvailability(domainName);
        if (registrarAvailable !== null) {
          available = registrarAvailable;
        } else {
          // 3. Fallback to live DNS lookup
          const dnsAvailable = await checkDnsAvailability(domainName);
          available = dnsAvailable;
        }
      }

      results.push({
        domain: domainName,
        available,
        price,
        currency: 'INR',
      });
    }

    return NextResponse.json({
      query: cleanQuery,
      results,
    });
  } catch (err: any) {
    console.error('[Domain Search GET Error]:', err);
    return NextResponse.json({ error: 'Failed to search domains' }, { status: 500 });
  }
}
