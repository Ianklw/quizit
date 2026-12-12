import { stageEmoji, type Stage } from "./pixel";
import { resultEmoji } from "./scoring";
import type { SessionState } from "./session";

export type RatingKey = "top" | "good" | "ok" | "low";

export function summarize(state: SessionState) {
  const total = state.questionIds.length;
  const correct = state.answers.filter((a) => a.correct).length;
  const ratio = total === 0 ? 0 : correct / total;
  const rating: RatingKey = ratio >= 0.9 ? "top" : ratio >= 0.7 ? "good" : ratio >= 0.4 ? "ok" : "low";
  return {
    score: state.score,
    correct,
    total,
    rating,
    emojiLine: state.answers
      .map((a) =>
        a.revealStage ? stageEmoji(a.correct ? (a.revealStage as Stage) : null) : resultEmoji(a.points),
      )
      .join(""),
  };
}
