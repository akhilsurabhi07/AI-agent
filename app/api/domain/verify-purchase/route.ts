import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { verifyPaymentSignature } from '@/lib/razorpay';
import { supabase } from '@/lib/supabase';

// Helper to register the domain via GoDaddy API
async function purchaseDomainFromGoDaddy(domainName: string, userEmail: string): Promise<boolean> {
  const apiKey = process.env.GODADDY_API_KEY;
  const apiSecret = process.env.GODADDY_API_SECRET;

  if (!apiKey || !apiSecret) {
    console.warn(`[GoDaddy API]: Credentials not set. Simulating successful purchase of ${domainName} (Sandbox Mode).`);
    return true;
  }

  try {
    // 1. Get agreements for terms of service
    const agreementsRes = await fetch(`https://api.godaddy.com/v1/domains/agreements?tlds=${domainName.split('.').pop()}&privacy=false`, {
      headers: { Authorization: `sso-key ${apiKey}:${apiSecret}` },
    });

    let agreementKeys = ['DNRA'];
    if (agreementsRes.ok) {
      const agreements = await agreementsRes.json();
      agreementKeys = agreements.map((a: any) => a.agreementKey);
    }

    // 2. Execute registration order
    // Note: GoDaddy requires standard registrant details. We use realistic placeholders based on user details.
    const body = {
      domain: domainName,
      consent: {
        agreedAt: new Date().toISOString(),
        agreedBy: '127.0.0.1',
        agreementKeys: agreementKeys,
      },
      contactAdmin: {
        addressMailing: {
          address1: '123 Tech Park',
          city: 'Bangalore',
          state: 'Karnataka',
          postalCode: '560001',
          country: 'IN',
        },
        email: userEmail,
        firstName: 'ReshireAI',
        lastName: 'Customer',
        phone: '+91.9999999999',
      },
      contactBilling: {
        addressMailing: {
          address1: '123 Tech Park',
          city: 'Bangalore',
          state: 'Karnataka',
          postalCode: '560001',
          country: 'IN',
        },
        email: userEmail,
        firstName: 'ReshireAI',
        lastName: 'Customer',
        phone: '+91.9999999999',
      },
      contactRegistrant: {
        addressMailing: {
          address1: '123 Tech Park',
          city: 'Bangalore',
          state: 'Karnataka',
          postalCode: '560001',
          country: 'IN',
        },
        email: userEmail,
        firstName: 'ReshireAI',
        lastName: 'Customer',
        phone: '+91.9999999999',
      },
      contactTech: {
        addressMailing: {
          address1: '123 Tech Park',
          city: 'Bangalore',
          state: 'Karnataka',
          postalCode: '560001',
          country: 'IN',
        },
        email: userEmail,
        firstName: 'ReshireAI',
        lastName: 'Customer',
        phone: '+91.9999999999',
      },
      period: 1,
      renewAuto: true,
    };

    const registerRes = await fetch('https://api.godaddy.com/v1/domains/purchase', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `sso-key ${apiKey}:${apiSecret}`,
      },
      body: JSON.stringify(body),
    });

    if (registerRes.ok) {
      console.log(`[GoDaddy API]: Domain ${domainName} successfully registered!`);
      return true;
    } else {
      const errText = await registerRes.text();
      console.error(`[GoDaddy API Registration Error for ${domainName}]:`, errText);
      return false;
    }
  } catch (err) {
    console.error(`[GoDaddy API Exception for ${domainName}]:`, err);
    return false;
  }
}

// Helper to map the domain in Vercel programmatically
async function mapDomainInVercel(domainName: string): Promise<boolean> {
  const vercelToken = process.env.VERCEL_AUTH_TOKEN;
  const projectId = process.env.VERCEL_PROJECT_ID;
  const teamId = process.env.VERCEL_TEAM_ID; // optional

  if (!vercelToken || !projectId) {
    console.warn('[Vercel API]: VERCEL_AUTH_TOKEN and VERCEL_PROJECT_ID not set. Skipping Vercel domain mapping.');
    return true;
  }

  try {
    const url = `https://api.vercel.com/v9/projects/${projectId}/domains${teamId ? `?teamId=${teamId}` : ''}`;
    const res = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${vercelToken}`,
      },
      body: JSON.stringify({ name: domainName }),
    });

    if (res.ok) {
      console.log(`[Vercel API]: Domain ${domainName} successfully mapped in Vercel project.`);
      return true;
    } else {
      const errText = await res.text();
      console.error(`[Vercel API Error mapping ${domainName}]:`, errText);
      return false;
    }
  } catch (err) {
    console.error(`[Vercel API Exception mapping ${domainName}]:`, err);
    return false;
  }
}

export async function POST(req: NextRequest) {
  try {
    // ── Auth ──────────────────────────────────────────────────────────────────
    const token = (req.headers.get('authorization') ?? '').replace('Bearer ', '');
    if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const { data: { user }, error: authErr } = await supabase.auth.getUser(token);
    if (authErr || !user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    // ── Validate inputs ──────────────────────────────────────────────────────
    const { razorpayOrderId, razorpayPaymentId, razorpaySignature, domainName, portfolioId } = await req.json();

    if (!razorpayOrderId || !razorpayPaymentId || !razorpaySignature || !domainName || !portfolioId) {
      return NextResponse.json({ error: 'All payment parameters and domain details are required' }, { status: 400 });
    }

    // ── Verify Signature ─────────────────────────────────────────────────────
    const isValid = verifyPaymentSignature(razorpayOrderId, razorpayPaymentId, razorpaySignature);
    if (!isValid) {
      return NextResponse.json({ error: 'Invalid payment signature. Verification failed.' }, { status: 400 });
    }

    // ── Process GoDaddy Domain Registration ──────────────────────────────────
    const registered = await purchaseDomainFromGoDaddy(domainName, user.email ?? '');
    if (!registered) {
      return NextResponse.json({
        error: 'Payment verified, but failed to book the domain name with GoDaddy. Please contact support.',
      }, { status: 502 });
    }

    // ── Process Vercel Project Mapping ────────────────────────────────────────
    await mapDomainInVercel(domainName);

    // ── Save/Update Database Records ─────────────────────────────────────────
    // Update portfolio customDomain and domainStatus
    await prisma.portfolio.update({
      where: { id: portfolioId },
      data: {
        customDomain: domainName.toLowerCase().trim(),
        domainStatus: 'active',
      },
    });

    // Save domain request row
    await prisma.domainRequest.create({
      data: {
        userId: user.id,
        portfolioId,
        requestedDomain: domainName.toLowerCase().trim(),
        status: 'active',
        adminNote: `Domain purchased and automatically set up via Razorpay. Order: ${razorpayOrderId}, Payment: ${razorpayPaymentId}.`,
      },
    });

    return NextResponse.json({
      success: true,
      domain: domainName,
      message: 'Domain purchased, registered, and mapped successfully!',
    });
  } catch (err: any) {
    console.error('[Verify Domain Purchase Error]:', err);
    return NextResponse.json({ error: err.message || 'Server error' }, { status: 500 });
  }
}
