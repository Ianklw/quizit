import "server-only";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { readPublicEnv } from "@/lib/env";

/**
 * Supabase-Client für Server Components, Server Actions und Route Handlers.
 * Hinweis (Cache Components): liest Cookies, also nur innerhalb von <Suspense> verwenden.
 */
export async function createSupabaseServerClient() {
  const env = readPublicEnv();
  if (!env) return null;
  const cookieStore = await cookies();
  return createServerClient(env.NEXT_PUBLIC_SUPABASE_URL, env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY, {
    cookies: {
      getAll: () => cookieStore.getAll(),
      setAll: (cookiesToSet) => {
        try {
          cookiesToSet.forEach(({ name, value, options }) => cookieStore.set(name, value, options));
        } catch {
          // In Server Components können keine Cookies gesetzt werden; das übernimmt der Proxy.
        }
      },
    },
  });
}
