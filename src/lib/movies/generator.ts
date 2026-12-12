import { seededRandom, shuffle } from "../game/random";
import type { QuestionType } from "../game/types";
import type { MovieRecord } from "../tmdb/client";

/**
 * Erzeugt Quizfragen aus Filmdaten einer lizenzierten Quelle.
 * Nur Fakten aus den Daten; fehlt etwas oder ist es mehrdeutig, entsteht keine Frage.
 */
export type GeneratedQuestion = {
  generatorKey: string;
  type: Exclude<QuestionType, "plot">;
  movieExternalId: string;
  prompt: string;
  correct: string;
  distractors: [string, string, string];
  difficulty: 1 | 2 | 3;
};

function difficultyOf(movie: MovieRecord): 1 | 2 | 3 {
  const p = movie.popularity ?? 0;
  return p >= 100 ? 1 : p >= 40 ? 2 : 3;
}

/** Drei verschiedene Werte aus pool, die nicht in exclude vorkommen; ähnliche (gleiches Genre) zuerst. */
function pickDistractors(
  pool: { value: string; genres: string[] }[],
  exclude: Set<string>,
  genres: string[],
  random: () => number,
): [string, string, string] | null {
  const seen = new Set<string>();
  const candidates = shuffle(pool, random)
    .filter((c) => !exclude.has(c.value.toLowerCase()))
    .sort((a, b) => sharedGenres(b.genres, genres) - sharedGenres(a.genres, genres));
  const picked: string[] = [];
  for (const c of candidates) {
    const key = c.value.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    picked.push(c.value);
    if (picked.length === 3) return [picked[0], picked[1], picked[2]];
  }
  return null;
}

function sharedGenres(a: string[], b: string[]): number {
  return a.filter((g) => b.includes(g)).length;
}

/** Rollenname nur, wenn eindeutig und kurz (z. B. nicht «Thomas A. Anderson / Neo» oder «(voice)»). */
export function usableCharacter(character: string | null): string | null {
  if (!character) return null;
  const c = character.trim();
  if (!c || c.length > 40 || /[/()]|uncredited|voice|himself|herself/i.test(c)) return null;
  return c;
}

function yearDistractors(year: number, random: () => number): [string, string, string] {
  const current = new Date().getFullYear();
  const candidates = [...shuffle([-6, -4, -3, -2, 2, 3, 4, 6], random), -7, -8, -9].map((o) => year + o);
  const picked = [...new Set(candidates.filter((y) => y <= current && y !== year))].slice(0, 3);
  return picked.map(String) as [string, string, string];
}

export function generateQuestions(movies: readonly MovieRecord[]): GeneratedQuestion[] {
  const out: GeneratedQuestion[] = [];
  const titles = movies.map((m) => ({ value: m.titleDe, genres: m.genres }));
  const directors = movies.flatMap((m) => (m.director ? [{ value: m.director, genres: m.genres }] : []));
  const actors = movies.flatMap((m) => m.cast.slice(0, 3).map((c) => ({ value: c.name, genres: m.genres })));

  for (const movie of movies) {
    const random = seededRandom(`gen|${movie.externalId}`);
    const base = { movieExternalId: movie.externalId, difficulty: difficultyOf(movie) };
    const label = movie.year ? `«${movie.titleDe}» (${movie.year})` : `«${movie.titleDe}»`;

    if (movie.year) {
      out.push({
        ...base,
        generatorKey: `year:${movie.externalId}`,
        type: "year",
        prompt: `In welchem Jahr kam «${movie.titleDe}» in die Kinos?`,
        correct: String(movie.year),
        distractors: yearDistractors(movie.year, random),
      });
    }

    if (movie.director) {
      const d = pickDistractors(directors, new Set([movie.director.toLowerCase()]), movie.genres, random);
      if (d) {
        out.push({
          ...base,
          generatorKey: `director:${movie.externalId}`,
          type: "director",
          prompt: `Wer führte bei ${label} Regie?`,
          correct: movie.director,
          distractors: d,
        });
      }
    }

    const lead = movie.cast[0];
    const role = usableCharacter(lead?.character ?? null);
    if (lead && role) {
      const exclude = new Set(movie.cast.map((c) => c.name.toLowerCase()));
      const d = pickDistractors(actors, exclude, movie.genres, random);
      if (d) {
        out.push({
          ...base,
          generatorKey: `cast:${movie.externalId}`,
          type: "cast",
          prompt: `Wer spielt in ${label} die Rolle von ${role}?`,
          correct: lead.name,
          distractors: d,
        });
      }
    }

    if (movie.backdropPath) {
      const exclude = new Set([movie.titleDe.toLowerCase(), movie.title.toLowerCase()]);
      const d = pickDistractors(titles, exclude, movie.genres, random);
      if (d) {
        out.push({
          ...base,
          generatorKey: `pixel:${movie.externalId}`,
          type: "pixel",
          prompt: "Welcher Film ist das?",
          correct: movie.titleDe,
          distractors: d,
        });
      }
    }
  }
  return out;
}
