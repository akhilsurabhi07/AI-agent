import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

// Browser client (uses anon key, respects RLS)
export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    // When a token refresh fails (e.g. stale refresh token) Supabase will
    // automatically clear the session and emit SIGNED_OUT — no manual cleanup needed.
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: true,
  },
});

// Server-side admin client (service role key, bypasses RLS)
// Only used in API routes — never exposed to browser
export function createAdminClient() {
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!serviceKey) throw new Error('SUPABASE_SERVICE_ROLE_KEY is not set');
  return createClient(supabaseUrl, serviceKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
}

// Helper: get current session user from server-side request headers
export async function getServerUser() {
  const { data: { session } } = await supabase.auth.getSession();
  return session?.user ?? null;
}
