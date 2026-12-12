export type QuestionType = "pixel" | "plot" | "year" | "director" | "cast";
export type CategorySlug = "pixel" | "handlung" | "fakten";
export const CATEGORY_SLUGS = ["pixel", "handlung", "fakten"] as const satisfies readonly CategorySlug[];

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
  /** Bild für Pixel-Reveal (Eintrag in media_assets) */
  mediaAssetId?: string;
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
  /** Pixel-Reveal: signierte URLs der Stufen 1–5, abrufbar erst zur jeweiligen Zeit */
  media?: { kind: "pixel"; stageUrls: string[]; stageIntervalMs: number };
};

export function categoryOf(type: QuestionType): CategorySlug {
  if (type === "pixel") return "pixel";
  return type === "plot" ? "handlung" : "fakten";
}
