import { isStageUnlocked, type Stage } from "./pixel";
import type { SessionState } from "./session";

export type StageAccess = "ok" | "too-early" | "forbidden";

/**
 * Darf der Spieler diese Stufe jetzt sehen?
 * - aktuelle Frage: nur Stufen, deren Zeit (serverseitig gemessen) erreicht ist
 * - beantwortete Frage: alle Stufen, inklusive scharfem Bild
 * - spätere Fragen: nie
 */
export function decideStageAccess(
  state: SessionState,
  questionId: string,
  stage: Stage,
  now: number,
): StageAccess {
  const index = state.questionIds.indexOf(questionId);
  if (index === -1 || index > state.index) return "forbidden";
  if (index < state.index) return "ok";
  return isStageUnlocked(stage, now - state.questionStartedAt) ? "ok" : "too-early";
}
