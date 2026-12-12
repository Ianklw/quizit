import { z } from "zod";

/**
 * TMDB-Client (API v3). Nur lesend, mit Read Access Token.
 * Attribution-Pflicht: «This product uses the TMDB API but is not endorsed or certified by TMDB.»
 */
export const TMDB_API = "https://api.themoviedb.org/3";
export const TMDB_IMAGE = "https://image.tmdb.org/t/p";
export const TMDB_ATTRIBUTION = "Daten und Bilder: TMDB (themoviedb.org)";

const listSchema = z.object({
  page: z.number(),
  total_pages: z.number(),
  results: z.array(z.object({ id: z.number(), title: z.string(), popularity: z.number().optional() })),
});

const detailSchema = z.object({
  id: z.number(),
  title: z.string(),
  original_title: z.string(),
  original_language: z.string().optional(),
  release_date: z.string().optional().default(""),
  popularity: z.number().optional(),
  adult: z.boolean().optional(),
  genres: z.array(z.object({ name: z.string() })).default([]),
  credits: z
    .object({
      cast: z
        .array(z.object({ name: z.string(), character: z.string().nullish(), order: z.number() }))
        .default([]),
      crew: z.array(z.object({ name: z.string(), job: z.string() })).default([]),
    })
    .default({ cast: [], crew: [] }),
  images: z
    .object({
      backdrops: z
        .array(
          z.object({
            file_path: z.string(),
            iso_639_1: z.string().nullable().optional(),
            vote_average: z.number().optional(),
            width: z.number().optional(),
          }),
        )
        .default([]),
    })
    .default({ backdrops: [] }),
});

export type TmdbMovieDetail = z.infer<typeof detailSchema>;

/** Normalisierte Filmdaten, wie sie in die Tabelle movies kommen. */
export type MovieRecord = {
  externalId: string;
  title: string;
  titleDe: string;
  year: number | null;
  director: string | null;
  cast: { name: string; character: string | null }[];
  genres: string[];
  popularity: number | null;
  /** Bester Backdrop ohne Text (iso_639_1 = null), für den Pixel-Reveal */
  backdropPath: string | null;
};

type FetchLike = (url: string, init?: RequestInit) => Promise<Response>;

export class TmdbClient {
  constructor(
    private token: string,
    private fetchImpl: FetchLike = fetch,
  ) {}

  private async get<T>(path: string, schema: z.ZodType<T>): Promise<T> {
    const response = await this.fetchImpl(`${TMDB_API}${path}`, {
      headers: { Authorization: `Bearer ${this.token}`, Accept: "application/json" },
    });
    if (!response.ok) throw new Error(`TMDB ${response.status} für ${path}`);
    return schema.parse(await response.json());
  }

  popular(page: number) {
    return this.get(`/movie/popular?language=de-DE&region=CH&page=${page}`, listSchema);
  }

  detail(id: number) {
    return this.get(
      `/movie/${id}?language=de-DE&append_to_response=credits,images&include_image_language=null,en`,
      detailSchema,
    );
  }
}

/** Wählt den besten Backdrop: zuerst textfreie Bilder, dann nach Bewertung. */
export function pickBackdrop(detail: TmdbMovieDetail): string | null {
  const sorted = [...detail.images.backdrops].sort((a, b) => {
    const textA = a.iso_639_1 ? 1 : 0;
    const textB = b.iso_639_1 ? 1 : 0;
    return textA - textB || (b.vote_average ?? 0) - (a.vote_average ?? 0);
  });
  return sorted[0]?.file_path ?? null;
}

export function toMovieRecord(detail: TmdbMovieDetail): MovieRecord {
  const year = /^\d{4}/.test(detail.release_date) ? Number(detail.release_date.slice(0, 4)) : null;
  const directors = detail.credits.crew.filter((c) => c.job === "Director").map((c) => c.name);
  return {
    externalId: String(detail.id),
    title: detail.original_title,
    titleDe: detail.title,
    year,
    director: directors.length === 1 ? directors[0] : null,
    cast: [...detail.credits.cast]
      .sort((a, b) => a.order - b.order)
      .slice(0, 5)
      .map((c) => ({ name: c.name, character: c.character ?? null })),
    genres: detail.genres.map((g) => g.name),
    popularity: detail.popularity ?? null,
    backdropPath: pickBackdrop(detail),
  };
}

export function tmdbImageUrl(path: string, size: "w780" | "w1280" | "original" = "w1280"): string {
  return `${TMDB_IMAGE}/${size}${path}`;
}
