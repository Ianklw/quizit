import type { NextRequest } from "next/server";
import { seedQuestions } from "@/content/seed-questions";
import { searchMovies, type MovieSuggestion } from "@/lib/movies/search";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

const seedMovies: MovieSuggestion[] = seedQuestions.map((q) => q.movie);

/** Autovervollständigung für Freitext-Antworten. Liefert nur öffentliche Filmdaten. */
export async function GET(request: NextRequest) {
  const query = (request.nextUrl.searchParams.get("q") ?? "").slice(0, 60);
  const headers = { "Cache-Control": "public, max-age=300" };
  if (query.trim().length < 2) return Response.json([], { headers });

  const db = createSupabaseAdminClient();
  if (!db) return Response.json(searchMovies(seedMovies, query), { headers });

  const pattern = `%${query.trim().replace(/[%_,()]/g, " ")}%`;
  const { data, error } = await db
    .from("movies")
    .select("title_de, title, year, popularity")
    .or(`title_de.ilike.${pattern},title.ilike.${pattern}`)
    .order("popularity", { ascending: false, nullsFirst: false })
    .limit(8);
  if (error) return Response.json([], { status: 500 });
  return Response.json(
    data.map((m) => ({ titleDe: m.title_de, title: m.title, year: m.year })),
    { headers },
  );
}
