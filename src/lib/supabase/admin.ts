import { createClient } from "@supabase/supabase-js";

/**
 * Supabase-Client mit Secret Key: umgeht RLS. Nur auf dem Server und in Skripten verwenden,
 * nie in Client Components importieren.
 */
export function createSupabaseAdminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY;
  if (!url || !key) return null;
  return createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
}

export type AdminClient = NonNullable<ReturnType<typeof createSupabaseAdminClient>>;
