import type { Question, QuestionType } from "../game/types";
import type { AdminClient } from "../supabase/admin";

type Row = {
  id: string;
  type: string;
  prompt: string;
  difficulty: number;
  source: string;
  verified: boolean;
  media_asset_id: string | null;
  answers: { text: string; is_correct: boolean }[];
  movies: { title: string; title_de: string; year: number | null } | null;
  media_assets: { approved: boolean } | null;
};

const TYPES: Record<string, QuestionType> = {
  pixel_reveal: "pixel",
  plot: "plot",
  year: "year",
  director: "director",
  cast: "cast",
};

/** Wandelt eine DB-Zeile in eine Frage um; unvollständige Fragen werden verworfen. */
export function rowToQuestion(row: Row): Question | null {
  const type = TYPES[row.type];
  const correct = row.answers.filter((a) => a.is_correct);
  const wrong = row.answers.filter((a) => !a.is_correct);
  if (!type || correct.length !== 1 || wrong.length < 3) return null;
  if (type === "pixel" && !row.media_asset_id) return null;
  return {
    id: row.id,
    type,
    prompt: row.prompt,
    correct: correct[0].text,
    distractors: [wrong[0].text, wrong[1].text, wrong[2].text],
    movie: {
      title: row.movies?.title ?? correct[0].text,
      titleDe: row.movies?.title_de ?? correct[0].text,
      year: row.movies?.year ?? 0,
    },
    difficulty: Math.min(5, Math.max(1, row.difficulty)) as Question["difficulty"],
    source: row.source,
    verified: row.verified,
    mediaAssetId: row.media_asset_id ?? undefined,
  };
}

/**
 * Lädt spielbare Fragen. Live: geprüft und (ohne Medien oder Bild freigegeben).
 * Mit includeUnverified (Entwicklung/Vorschau) zusätzlich ungeprüfte Fragen und Bilder.
 */
export async function loadQuestionsFromDb(db: AdminClient, includeUnverified: boolean): Promise<Question[]> {
  let query = db
    .from("questions")
    .select(
      "id, type, prompt, difficulty, source, verified, media_asset_id, answers(text, is_correct), movies(title, title_de, year), media_assets(approved)",
    )
    .neq("type", "soundtrack")
    .limit(5000);
  if (!includeUnverified) query = query.eq("verified", true);
  const { data, error } = await query;
  if (error) throw error;
  return (data as unknown as Row[])
    .filter((row) => includeUnverified || !row.media_asset_id || row.media_assets?.approved)
    .map(rowToQuestion)
    .filter((q): q is Question => q !== null);
}
