export type QuestionType = "plot" | "year" | "director" | "cast";
export type CategorySlug = "handlung" | "fakten";

export type Movie = {
  /** Originaltitel */
  title: string;
  /** Deutscher Titel (CH-Schreibweise) */
  titleDe: string;
  year: number;
};

/** Frage wie in der Datenbank. Enthält die richtige Antwort, verlässt den Server nie. */
export type Question = {
  id: string;
  type: QuestionType;
  prompt: string;
  correct: string;
  distractors: readonly [string, string, string];
  movie: Movie;
  difficulty: 1 | 2 | 3 | 4 | 5;
  source: string;
  verified: boolean;
};

/** Was der Client sieht: keine richtige Antwort, Antwort-IDs nicht erratbar. */
export type PublicQuestion = {
  id: string;
  type: QuestionType;
  prompt: string;
  options: { id: string; text: string }[];
  index: number;
  total: number;
  timeLimitMs: number;
};

export function categoryOf(type: QuestionType): CategorySlug {
  return type === "plot" ? "handlung" : "fakten";
}
