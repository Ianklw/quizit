// Importiert populäre Filme aus TMDB nach Supabase und erzeugt Fragen.
// Aufruf: pnpm import:tmdb [Seiten]   (20 Filme pro Seite, Standard 25 Seiten = 500 Filme)
// Benötigt: TMDB_API_READ_TOKEN, NEXT_PUBLIC_SUPABASE_URL, SUPABASE_SECRET_KEY
import { importPopularMovies } from "../src/lib/movies/importer";
import { createSupabaseMovieStore } from "../src/lib/movies/supabase-store";
import { createSupabaseAdminClient } from "../src/lib/supabase/admin";
import { TmdbClient } from "../src/lib/tmdb/client";

const token = process.env.TMDB_API_READ_TOKEN;
const db = createSupabaseAdminClient();
if (!token || !db) {
  console.error("Fehlt: TMDB_API_READ_TOKEN, NEXT_PUBLIC_SUPABASE_URL oder SUPABASE_SECRET_KEY");
  process.exit(1);
}

const pages = Number(process.argv[2] ?? 25);
const result = await importPopularMovies(new TmdbClient(token), createSupabaseMovieStore(db), {
  pages,
  log: (line) => console.log(line),
});
console.log(`Fertig: ${result.movies} Filme, ${result.questions} Fragen, ${result.skipped} übersprungen.`);
console.log(
  "Alle neuen Fragen sind ungeprüft (verified = false) und Bilder nicht freigegeben (approved = false).",
);
