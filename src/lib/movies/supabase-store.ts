import type { AdminClient } from "../supabase/admin";
import type { MovieStore } from "./importer";

const TMDB_LICENSE_NOTE =
  "Bildrechte bei den jeweiligen Rechteinhabern. Bereitgestellt über die TMDB-API, nur nicht-kommerzielle Nutzung gemäss TMDB-Bedingungen.";

function dbType(type: string): string {
  return type === "pixel" ? "pixel_reveal" : type;
}

/** Speichert Importdaten in Supabase. «verified» und «approved» werden nie überschrieben. */
export function createSupabaseMovieStore(db: AdminClient): MovieStore {
  let categories: Map<string, number> | null = null;

  async function categoryId(slug: string): Promise<number> {
    if (!categories) {
      const { data, error } = await db.from("categories").select("id, slug");
      if (error) throw error;
      categories = new Map(data.map((c) => [c.slug as string, c.id as number]));
    }
    const id = categories.get(slug);
    if (!id) throw new Error(`Kategorie ${slug} fehlt`);
    return id;
  }

  return {
    async upsertMovie(record, attribution) {
      const { data, error } = await db
        .from("movies")
        .upsert(
          {
            source: "tmdb",
            external_id: record.externalId,
            title: record.title,
            title_de: record.titleDe,
            year: record.year,
            director: record.director,
            cast: record.cast.map((c) => c.name),
            genres: record.genres,
            popularity: record.popularity,
            attribution,
            updated_at: new Date().toISOString(),
          },
          { onConflict: "source,external_id" },
        )
        .select("id")
        .single();
      if (error) throw error;
      return data.id as string;
    },

    async upsertBackdrop(movieId, path) {
      const { data, error } = await db
        .from("media_assets")
        .upsert(
          {
            movie_id: movieId,
            type: "image",
            provider: "tmdb",
            storage_path: path,
            license_type: "tmdb-api",
            license_source: "TMDB (themoviedb.org)",
            license_note: TMDB_LICENSE_NOTE,
          },
          { onConflict: "provider,storage_path" },
        )
        .select("id")
        .single();
      if (error) throw error;
      return data.id as string;
    },

    async upsertQuestion(q, refs) {
      const { data, error } = await db
        .from("questions")
        .upsert(
          {
            generator_key: q.generatorKey,
            category_id: await categoryId(refs.categorySlug),
            movie_id: refs.movieId,
            media_asset_id: refs.mediaAssetId,
            type: dbType(q.type),
            prompt: q.prompt,
            difficulty: q.difficulty,
            source: refs.source,
          },
          { onConflict: "generator_key" },
        )
        .select("id")
        .single();
      if (error) throw error;
      const questionId = data.id as string;
      const del = await db.from("answers").delete().eq("question_id", questionId);
      if (del.error) throw del.error;
      const ins = await db
        .from("answers")
        .insert([
          { question_id: questionId, text: q.correct, is_correct: true },
          ...q.distractors.map((text) => ({ question_id: questionId, text, is_correct: false })),
        ]);
      if (ins.error) throw ins.error;
    },
  };
}
