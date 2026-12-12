import { z } from "zod";

/**
 * Öffentliche Umgebungsvariablen (dürfen im Browser landen).
 * Fehlen sie, läuft die App ohne Supabase weiter (z. B. lokal ohne Projekt).
 */
const publicEnvSchema = z.object({
  NEXT_PUBLIC_SUPABASE_URL: z.url(),
  NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: z.string().min(1),
});

export type PublicEnv = z.infer<typeof publicEnvSchema>;

export function readPublicEnv(
  source: Record<string, string | undefined> = {
    NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL,
    NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
  },
): PublicEnv | null {
  const parsed = publicEnvSchema.safeParse(source);
  return parsed.success ? parsed.data : null;
}
