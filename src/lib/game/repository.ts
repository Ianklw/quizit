import "server-only";
import { seedQuestions } from "@/content/seed-questions";
import type { Question } from "./types";

/**
 * Fragenquelle. Vorerst die Seed-Fragen im Code; sobald Supabase verbunden ist,
 * wird diese Schnittstelle durch eine Datenbank-Implementierung ersetzt.
 */
export interface QuestionRepository {
  all(): Promise<readonly Question[]>;
  byId(id: string): Promise<Question | undefined>;
}

const byId = new Map(seedQuestions.map((q) => [q.id, q]));

export const questionRepository: QuestionRepository = {
  all: async () => seedQuestions,
  byId: async (id) => byId.get(id),
};
