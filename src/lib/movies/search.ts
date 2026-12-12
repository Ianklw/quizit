import { normalizeTitle } from "./title-match";

export type MovieSuggestion = { titleDe: string; title: string; year: number | null };

/** Sucht in einer Filmliste (Fallback ohne Datenbank). Treffer am Titelanfang zuerst. */
export function searchMovies(
  movies: readonly MovieSuggestion[],
  query: string,
  limit = 8,
): MovieSuggestion[] {
  const q = normalizeTitle(query);
  if (q.length < 2) return [];
  const scored = movies.flatMap((m) => {
    const names = [normalizeTitle(m.titleDe), normalizeTitle(m.title)];
    if (names.some((n) => n.startsWith(q))) return [{ m, score: 0 }];
    if (names.some((n) => n.includes(q))) return [{ m, score: 1 }];
    return [];
  });
  const seen = new Set<string>();
  return scored
    .sort((a, b) => a.score - b.score || a.m.titleDe.localeCompare(b.m.titleDe, "de"))
    .map((s) => s.m)
    .filter((m) => !seen.has(m.titleDe) && !!seen.add(m.titleDe))
    .slice(0, limit);
}
