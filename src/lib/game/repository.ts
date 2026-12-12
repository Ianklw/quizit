import "server-only";
import { seedQuestions } from "@/content/seed-questions";
import { loadQuestionsFromDb } from "@/lib/movies/db-questions";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { includeUnverifiedQuestions } from "./config";
import type { Question } from "./types";

/**
 * Fragenquelle: Supabase, sobald NEXT_PUBLIC_SUPABASE_URL und SUPABASE_SECRET_KEY gesetzt sind,
 * sonst die Seed-Fragen im Code.
 */
export interface QuestionRepository {
  all(): Promise<readonly Question[]>;
  byId(id: string): Promise<Question | undefined>;
}

const CACHE_MS = 60_000;
let cache: { at: number; list: readonly Question[]; byId: Map<string, Question> } | null = null;

async function load(): Promise<NonNullable<typeof cache>> {
  if (cache && Date.now() - cache.at < CACHE_MS) return cache;
  const db = createSupabaseAdminClient();
  const list = db ? await loadQuestionsFromDb(db, includeUnverifiedQuestions()) : seedQuestions;
  cache = { at: Date.now(), list, byId: new Map(list.map((q) => [q.id, q])) };
  return cache;
}

export const questionRepository: QuestionRepository = {
  all: async () => (await load()).list,
  byId: async (id) => {
    const hit = (await load()).byId.get(id);
    if (hit) return hit;
    cache = null; // Frage evtl. neu: einmal frisch laden
    return (await load()).byId.get(id);
  },
};
