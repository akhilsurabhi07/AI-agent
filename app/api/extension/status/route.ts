import { NextResponse } from 'next/server';
import { getServerUser, createAdminClient } from '@/lib/supabase';
import { PLANS } from '@/lib/plans';

export const runtime = 'edge';

// Handle preflight CORS requests from the extension
export async function OPTIONS(req: Request) {
  const origin = req.headers.get('origin');
  
  // In a real app, you'd validate the extension ID here. 
  // For now, we allow any extension origin (chrome-extension://*)
  const isExtension = origin?.startsWith('chrome-extension://');
  
  return new NextResponse(null, {
    status: 204,
    headers: {
      'Access-Control-Allow-Origin': isExtension && origin ? origin : '*',
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization',
      'Access-Control-Allow-Credentials': 'true',
    },
  });
}

// Add CORS headers to all responses
function corsResponse(data: any, status = 200, origin?: string | null) {
  const isExtension = origin?.startsWith('chrome-extension://');
  return NextResponse.json(data, {
    status,
    headers: {
      'Access-Control-Allow-Origin': isExtension && origin ? origin : '*',
      'Access-Control-Allow-Credentials': 'true',
    },
  });
}

export async function GET(req: Request) {
  const origin = req.headers.get('origin');
  
  try {
    const user = await getServerUser();
    
    if (!user) {
      return corsResponse({ error: 'Unauthorized' }, 401, origin);
    }

    const admin = createAdminClient();
    const { data: dbProfile } = await admin
      .from('profiles')
      .select('plan, name')
      .eq('id', user.id)
      .single();
    
    const dbPlan = dbProfile?.plan || 'free';
    const mappedPlan = dbPlan === 'premium' ? 'gold' : dbPlan;
    
    const profile = {
      resume: "Senior Frontend Engineer with 5 years of experience in React, TypeScript, and Next.js.",
      headline: "Frontend Engineer",
      location: "Bengaluru"
    };

    return corsResponse({
      id: user.id,
      email: user.email,
      plan: mappedPlan,
      profile
    }, 200, origin);
    
  } catch (error) {
    console.error('Extension status error:', error);
    return corsResponse({ error: 'Internal Server Error' }, 500, origin);
  }
}
