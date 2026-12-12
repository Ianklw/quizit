import { createHmac } from "node:crypto";
import { createClient } from "@supabase/supabase-js";
import { describe, expect, it } from "vitest";
import type { AdminClient } from "../supabase/admin";
import matrix from "../tmdb/__fixtures__/matrix.json";
import { TmdbClient } from "../tmdb/client";
import { loadQuestionsFromDb } from "./db-questions";
import { importPopularMovies } from "./importer";
import { createSupabaseMovieStore } from "./supabase-store";

const url = process.env.POSTGREST_URL!;
const secret = process.env.POSTGREST_JWT_SECRET!;

function jwt(role: string): string {
  const b64 = (o: object) => Buffer.from(JSON.stringify(o)).toString("base64url");
  const body = `${b64({ alg: "HS256", typ: "JWT" })}.${b64({ role, exp: Math.floor(Date.now() / 1000) + 600 })}`;
  return `${body}.${createHmac("sha256", secret).update(body).digest("base64url")}`;
}

/** supabase-js spricht /rest/v1; PostgREST im Test läuft ohne Präfix. */
function client(role: string): AdminClient {
  return createClient("http://supabase.test", jwt(role), {
    auth: { persistSession: false, autoRefreshToken: false },
    global: {
      fetch: (input, init) => fetch(String(input).replace("http://supabase.test/rest/v1", url), init),
    },
  }) as AdminClient;
}

function fakeTmdb() {
  return new TmdbClient("x", async (u) => {
    if (u.includes("/movie/popular")) {
      return new Response(
        JSON.stringify({
          page: 1,
          total_pages: 1,
          results: [1, 2, 3, 4, 5].map((id) => ({ id, title: "" })),
        }),
      );
    }
    const id = Number(/\/movie\/(\d+)/.exec(u)![1]);
    return new Response(
      JSON.stringify({
        ...matrix,
        id,
        title: `Film ${id}`,
        original_title: `Movie ${id}`,
        release_date: `${1990 + id}-05-01`,
        credits: {
          cast: [{ name: `Star ${id}`, character: `Rolle ${id}`, order: 0 }],
          crew: [{ name: `Regie ${id}`, job: "Director" }],
        },
        images: { backdrops: [{ file_path: `/b${id}.jpg`, iso_639_1: null }] },
      }),
    );
  });
}

describe("Supabase-Import (PostgREST)", () => {
  const admin = client("service_role");

  it("schreibt Filme, Bilder, Fragen und Antworten und bleibt bei Wiederholung stabil", async () => {
    const store = createSupabaseMovieStore(admin);
    const first = await importPopularMovies(fakeTmdb(), store, { pages: 1 });
    expect(first.movies).toBe(5);

    // Freigaben dürfen beim erneuten Import nicht verloren gehen
    await admin.from("questions").update({ verified: true }).eq("generator_key", "pixel:1");
    await admin.from("media_assets").update({ approved: true }).eq("storage_path", "/b1.jpg");

    await importPopularMovies(fakeTmdb(), store, { pages: 1 });

    const movies = await admin.from("movies").select("id");
    expect(movies.data).toHaveLength(5);
    const questions = await admin
      .from("questions")
      .select("generator_key, verified, type, answers(text, is_correct)");
    expect(questions.data).toHaveLength(first.questions);
    const pixel = questions.data!.find((q) => q.generator_key === "pixel:1")!;
    expect(pixel).toMatchObject({ verified: true, type: "pixel_reveal" });
    expect(pixel.answers).toHaveLength(4);
    expect(pixel.answers.filter((a) => a.is_correct)).toEqual([{ text: "Film 1", is_correct: true }]);
    const asset = await admin.from("media_assets").select("approved").eq("storage_path", "/b1.jpg").single();
    expect(asset.data?.approved).toBe(true);
  });

  it("lädt live nur geprüfte Fragen mit freigegebenem Bild", async () => {
    const live = await loadQuestionsFromDb(admin, false);
    expect(live.map((q) => q.type)).toEqual(["pixel"]);
    expect(live[0]).toMatchObject({
      correct: "Film 1",
      movie: { title: "Movie 1", titleDe: "Film 1", year: 1991 },
    });
    const all = await loadQuestionsFromDb(admin, true);
    expect(all.length).toBeGreaterThan(10);
  });

  it("zeigt Gästen Filme, aber keine Fragen und Antworten", async () => {
    const anon = client("anon");
    expect((await anon.from("movies").select("id")).data?.length).toBe(5);
    expect((await anon.from("questions").select("id")).data).toEqual([]);
    expect((await anon.from("answers").select("id")).data).toEqual([]);
  });
});
