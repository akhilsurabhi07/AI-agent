// eslint-disable-next-line @typescript-eslint/no-explicit-any
import { createClient, SupabaseClient } from '@supabase/supabase-js';

// ── Browser client (anon key, respects RLS) ──────────────────────────────────
// Lazy singleton so the module can be imported at build time without crashing
// when NEXT_PUBLIC_* env vars are not yet injected.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
let _supabase: SupabaseClient<any> | null = null;

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function getBrowserClient(): SupabaseClient<any> {
  if (_supabase) return _supabase;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL!;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
  _supabase = createClient<any>(url, key, {
    auth: {
      autoRefreshToken: true,
      persistSession: true,
      detectSessionInUrl: true,
    },
  });
  return _supabase;
}

// Re-export as a getter-based proxy so existing `supabase.xxx` call sites
// keep working without any changes across the codebase.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const supabase: SupabaseClient<any> = new Proxy({} as SupabaseClient<any>, {
  get(_target, prop, receiver) {
    return Reflect.get(getBrowserClient(), prop, receiver);
  },
});

// ── Server-side admin client (service role key, bypasses RLS) ────────────────
// Singleton reused across warm lambda invocations — avoids re-creating the
// Supabase client and its HTTP connection pool on every request.
// Only used in API routes, never in browser.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const g = globalThis as typeof globalThis & { _supabaseAdmin?: SupabaseClient<any> };
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function createAdminClient(): SupabaseClient<any> {
  if (g._supabaseAdmin) return g._supabaseAdmin;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL!;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!serviceKey) throw new Error('SUPABASE_SERVICE_ROLE_KEY is not set');
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  g._supabaseAdmin = createClient<any>(url, serviceKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
  return g._supabaseAdmin;
}

// Helper: get current session user from server-side request headers
export async function getServerUser() {
  const { data: { session } } = await supabase.auth.getSession();
  return session?.user ?? null;
}

