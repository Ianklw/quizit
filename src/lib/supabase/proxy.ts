import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { readPublicEnv } from "@/lib/env";

/** Erneuert die Supabase-Session (falls vorhanden) bei jeder Anfrage. Gäste bleiben Gäste. */
export async function updateSession(request: NextRequest) {
  let response = NextResponse.next({ request });
  const env = readPublicEnv();
  if (!env) return response;

  const supabase = createServerClient(
    env.NEXT_PUBLIC_SUPABASE_URL,
    env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
    {
      cookies: {
        getAll: () => request.cookies.getAll(),
        setAll: (cookiesToSet, headers) => {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
          response = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
          Object.entries(headers).forEach(([key, value]) => response.headers.set(key, value));
        },
      },
    },
  );

  // Nicht entfernen: löst die Token-Erneuerung aus.
  await supabase.auth.getClaims();
  return response;
}
