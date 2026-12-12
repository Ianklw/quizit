import { describe, expect, it } from "vitest";
import matrix from "../tmdb/__fixtures__/matrix.json";
import { TmdbClient } from "../tmdb/client";
import { importPopularMovies, type MovieStore } from "./importer";

function fakeTmdb() {
  const ids = [1, 2, 3, 4, 5, 99];
  return new TmdbClient("x", async (url) => {
    if (url.includes("/movie/popular")) {
      return new Response(
        JSON.stringify({ page: 1, total_pages: 1, results: ids.map((id) => ({ id, title: `T${id}` })) }),
      );
    }
    const id = Number(/\/movie\/(\d+)/.exec(url)![1]);
    return new Response(
      JSON.stringify({
        ...matrix,
        id,
        adult: id === 99,
        title: `Film ${id}`,
        original_title: `Movie ${id}`,
        release_date: `${1990 + id}-01-01`,
        credits: {
          cast: [{ name: `Star ${id}`, character: `Rolle ${id}`, order: 0 }],
          crew: [{ name: `Regie ${id}`, job: "Director" }],
        },
      }),
    );
  });
}

function memoryStore() {
  const movies = new Map<string, string>();
  const assets = new Map<string, string>();
  const questions = new Map<string, { categorySlug: string; mediaAssetId: string | null }>();
  const store: MovieStore = {
    async upsertMovie(record) {
      if (!movies.has(record.externalId)) movies.set(record.externalId, `m${movies.size}`);
      return movies.get(record.externalId)!;
    },
    async upsertBackdrop(movieId, path) {
      if (!assets.has(path)) assets.set(path, `a${assets.size}`);
      return assets.get(path)!;
    },
    async upsertQuestion(q, refs) {
      questions.set(q.generatorKey, { categorySlug: refs.categorySlug, mediaAssetId: refs.mediaAssetId });
    },
  };
  return { store, movies, assets, questions };
}

describe("importPopularMovies", () => {
  it("importiert Filme ohne Erwachseneninhalte und erzeugt Fragen", async () => {
    const mem = memoryStore();
    const result = await importPopularMovies(fakeTmdb(), mem.store, { pages: 3 });
    expect(result).toMatchObject({ movies: 5, skipped: 1 });
    expect(mem.questions.get("pixel:1")).toMatchObject({ categorySlug: "pixel" });
    expect(mem.questions.get("pixel:1")?.mediaAssetId).toBeTruthy();
    expect(mem.questions.get("director:2")).toMatchObject({ categorySlug: "fakten", mediaAssetId: null });
  });

  it("ist wiederholbar ohne Duplikate", async () => {
    const mem = memoryStore();
    await importPopularMovies(fakeTmdb(), mem.store, { pages: 1 });
    const count = mem.questions.size;
    await importPopularMovies(fakeTmdb(), mem.store, { pages: 1 });
    expect(mem.questions.size).toBe(count);
    expect(mem.movies.size).toBe(5);
  });
});
