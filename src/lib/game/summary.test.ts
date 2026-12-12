import { describe, expect, it } from "vitest";
import type { SessionState } from "./session";
import { summarize } from "./summary";

const answer = (points: number) => ({
  questionId: "q",
  correct: points > 0,
  timedOut: false,
  responseMs: 1000,
  points,
});

const state = (points: number[]): SessionState => ({
  v: 1,
  id: "spiel-123456",
  mode: "classic",
  category: null,
  questionIds: points.map((_, i) => `q${i}`),
  index: points.length,
  questionStartedAt: 0,
  score: points.reduce((a, b) => a + b, 0),
  answers: points.map(answer),
});

describe("summarize", () => {
  it("zählt richtige Antworten und baut die Emoji-Zeile", () => {
    const s = summarize(state([200, 120, 0, 180]));
    expect(s).toMatchObject({ score: 500, correct: 3, total: 4, emojiLine: "🟩🟨⬛🟩", rating: "good" });
  });

  it("bewertet Ergebnisse", () => {
    expect(summarize(state(Array(10).fill(200))).rating).toBe("top");
    expect(summarize(state([0, 0, 0, 0, 0, 0, 0, 0, 0, 200])).rating).toBe("low");
  });
});

describe("summarize mit Pixel-Reveal", () => {
  it("nutzt Stufen-Emojis für Pixel-Fragen", () => {
    const s = state([250, 0]);
    s.answers[0].revealStage = 1;
    s.answers[1].revealStage = 3;
    expect(summarize(s).emojiLine).toBe("🟩⬛");
  });
});
