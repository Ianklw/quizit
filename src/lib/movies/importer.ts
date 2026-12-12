import { categoryOf } from "../game/types";
import { TMDB_ATTRIBUTION, toMovieRecord, type MovieRecord, type TmdbClient } from "../tmdb/client";
import { generateQuestions, type GeneratedQuestion } from "./generator";

/** Speicherziel des Imports (Supabase oder ein Test-Speicher). */
export interface MovieStore {
  upsertMovie(record: MovieRecord, attribution: string): Promise<string>;
  upsertBackdrop(movieId: string, path: string): Promise<string>;
  upsertQuestion(
    question: GeneratedQuestion,
    refs: { movieId: string; mediaAssetId: string | null; categorySlug: string; source: string },
  ): Promise<void>;
}

export type ImportResult = { movies: number; questions: number; skipped: number };

/**
 * Importiert die populärsten Filme aus TMDB und erzeugt daraus Fragen.
 * Wiederholbar: Filme, Bilder und Fragen werden über stabile Schlüssel aktualisiert statt doppelt angelegt.
 */
export async function importPopularMovies(
  tmdb: TmdbClient,
  store: MovieStore,
  options: { pages: number; log?: (line: string) => void },
): Promise<ImportResult> {
  const log = options.log ?? (() => undefined);
  const records: MovieRecord[] = [];
  let skipped = 0;

  for (let page = 1; page <= options.pages; page++) {
    const list = await tmdb.popular(page);
    for (const item of list.results) {
      const detail = await tmdb.detail(item.id);
      if (detail.adult) {
        skipped++;
        continue;
      }
      records.push(toMovieRecord(detail));
    }
    log(`Seite ${page}/${options.pages}: ${records.length} Filme`);
    if (page >= list.total_pages) break;
  }

  const movieIds = new Map<string, string>();
  const assetIds = new Map<string, string>();
  for (const record of records) {
    const movieId = await store.upsertMovie(record, TMDB_ATTRIBUTION);
    movieIds.set(record.externalId, movieId);
    if (record.backdropPath)
      assetIds.set(record.externalId, await store.upsertBackdrop(movieId, record.backdropPath));
  }

  const questions = generateQuestions(records);
  for (const q of questions) {
    await store.upsertQuestion(q, {
      movieId: movieIds.get(q.movieExternalId)!,
      mediaAssetId: q.type === "pixel" ? (assetIds.get(q.movieExternalId) ?? null) : null,
      categorySlug: categoryOf(q.type),
      source: TMDB_ATTRIBUTION,
    });
  }
  log(`${records.length} Filme, ${questions.length} Fragen importiert`);
  return { movies: records.length, questions: questions.length, skipped };
}
