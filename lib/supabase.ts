// eslint-disable-next-line @typescript-eslint/no-explicit-any
import { createClient, SupabaseClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

// Browser client (uses anon key, respects RLS)
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const supabase = createClient<any>(supabaseUrl, supabaseAnonKey, {
  auth: {
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: true,
  },
});

// Server-side admin client (service role key, bypasses RLS)
// Singleton reused across warm lambda invocations — avoids re-creating the Supabase client
// and its HTTP connection pool on every request. Only used in API routes, never in browser.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const g = globalThis as typeof globalThis & { _supabaseAdmin?: SupabaseClient<any> };
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function createAdminClient(): SupabaseClient<any> {
  if (g._supabaseAdmin) return g._supabaseAdmin;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!serviceKey) throw new Error('SUPABASE_SERVICE_ROLE_KEY is not set');
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  g._supabaseAdmin = createClient<any>(supabaseUrl, serviceKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
  return g._supabaseAdmin;
}

// Helper: get current session user from server-side request headers
export async function getServerUser() {
  const { data: { session } } = await supabase.auth.getSession();
  return session?.user ?? null;
}
