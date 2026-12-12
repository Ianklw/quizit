import { describe, expect, it } from "vitest";
import { computePoints, isInTime, LATENCY_GRACE_MS, QUESTION_TIME_MS, resultEmoji } from "./scoring";

describe("computePoints", () => {
  it("gibt 200 Punkte für eine sofortige richtige Antwort", () => {
    expect(computePoints({ correct: true, responseMs: 0 })).toBe(200);
  });

  it("gibt 150 Punkte bei halber Zeit", () => {
    expect(computePoints({ correct: true, responseMs: QUESTION_TIME_MS / 2 })).toBe(150);
  });

  it("gibt 100 Punkte am Zeitende (innerhalb der Toleranz)", () => {
    expect(computePoints({ correct: true, responseMs: QUESTION_TIME_MS + 500 })).toBe(100);
  });

  it("gibt 0 Punkte für falsche Antworten", () => {
    expect(computePoints({ correct: false, responseMs: 100 })).toBe(0);
  });

  it("gibt 0 Punkte für zu späte Antworten", () => {
    expect(computePoints({ correct: true, responseMs: QUESTION_TIME_MS + LATENCY_GRACE_MS + 1 })).toBe(0);
  });

  it("respektiert ein eigenes Zeitlimit", () => {
    expect(computePoints({ correct: true, responseMs: 5_000, timeLimitMs: 10_000 })).toBe(150);
  });
});

describe("isInTime", () => {
  it("lehnt negative Zeiten ab", () => {
    expect(isInTime(-1)).toBe(false);
  });
});

describe("resultEmoji", () => {
  it("unterscheidet schnell, langsam und falsch", () => {
    expect(resultEmoji(200)).toBe("🟩");
    expect(resultEmoji(150)).toBe("🟩");
    expect(resultEmoji(149)).toBe("🟨");
    expect(resultEmoji(0)).toBe("⬛");
  });
});
