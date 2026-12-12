/** Fragen pro Klassisch-Runde */
export const CLASSIC_QUESTION_COUNT = 10;
/** So lange zeigt der Client das Feedback, bevor die nächste Frage erscheint */
export const FEEDBACK_DELAY_MS = 1_400;
/** Zeit pro Frage im Klassisch-Modus */
export const QUESTION_TIME_MS = 15_000;
/** Toleranz für Netzwerk-Latenz, bevor eine Antwort als zu spät gilt */
export const LATENCY_GRACE_MS = 1_500;
export const BASE_POINTS = 100;
export const MAX_TIME_BONUS = 100;

export type ScoreInput = { correct: boolean; responseMs: number; timeLimitMs?: number };

/** true, wenn die Antwort innerhalb der Zeit (plus Latenz-Toleranz) eintraf. */
export function isInTime(responseMs: number, timeLimitMs = QUESTION_TIME_MS): boolean {
  return responseMs >= 0 && responseMs <= timeLimitMs + LATENCY_GRACE_MS;
}

/**
 * Punkte für eine Antwort: 100 Basispunkte plus bis zu 100 Zeitbonus,
 * linear abnehmend über die verfügbare Zeit. Falsch oder zu spät: 0.
 */
export function computePoints({ correct, responseMs, timeLimitMs = QUESTION_TIME_MS }: ScoreInput): number {
  if (!correct || !isInTime(responseMs, timeLimitMs)) return 0;
  const remaining = Math.max(0, timeLimitMs - responseMs);
  return BASE_POINTS + Math.round((MAX_TIME_BONUS * remaining) / timeLimitMs);
}

/** Emoji für die teilbare Ergebniszeile: schnell richtig, langsam richtig, falsch. */
export function resultEmoji(points: number): string {
  if (points <= 0) return "⬛";
  return points >= BASE_POINTS + MAX_TIME_BONUS / 2 ? "🟩" : "🟨";
}
