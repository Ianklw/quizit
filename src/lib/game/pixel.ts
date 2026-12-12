/** Pixel-Reveal: 5 Stufen, alle 3 Sekunden schärfer. */
export const PIXEL_SIZES = [64, 32, 16, 8, 1] as const;
export const STAGE_COUNT = PIXEL_SIZES.length;
export const STAGE_INTERVAL_MS = 3_000;
/** Punkte je nach Stufe, in der richtig geantwortet wurde (Stufe 1 = am stärksten verpixelt). */
export const STAGE_POINTS = [250, 200, 160, 130, 100] as const;
/** Toleranz für Uhren-Abweichung zwischen Client und Server beim Abrufen der nächsten Stufe */
export const STAGE_CLOCK_TOLERANCE_MS = 250;

export type Stage = 1 | 2 | 3 | 4 | 5;

export function isStage(value: number): value is Stage {
  return Number.isInteger(value) && value >= 1 && value <= STAGE_COUNT;
}

/** Stufe, die nach elapsedMs sichtbar ist. */
export function stageAt(elapsedMs: number): Stage {
  const stage = Math.floor(Math.max(0, elapsedMs) / STAGE_INTERVAL_MS) + 1;
  return Math.min(stage, STAGE_COUNT) as Stage;
}

/** Darf diese Stufe schon ausgeliefert werden? */
export function isStageUnlocked(stage: Stage, elapsedMs: number): boolean {
  return elapsedMs + STAGE_CLOCK_TOLERANCE_MS >= (stage - 1) * STAGE_INTERVAL_MS;
}

export function pointsForStage(stage: Stage): number {
  return STAGE_POINTS[stage - 1];
}

/** Emoji für die teilbare Ergebniszeile beim Pixel-Reveal. */
export function stageEmoji(stage: Stage | null): string {
  if (stage === null) return "⬛";
  return stage <= 2 ? "🟩" : stage <= 4 ? "🟨" : "🟧";
}
