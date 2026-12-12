import { createBrowserClient } from "@supabase/ssr";
import { readPublicEnv } from "@/lib/env";

/** Supabase-Client für Client Components. Gibt null zurück, wenn Supabase nicht konfiguriert ist. */
export function createSupabaseBrowserClient() {
  const env = readPublicEnv();
  if (!env) return null;
  return createBrowserClient(env.NEXT_PUBLIC_SUPABASE_URL, env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY);
}
