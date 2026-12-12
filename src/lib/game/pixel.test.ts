import { describe, expect, it } from "vitest";
import { isStageUnlocked, pointsForStage, stageAt, stageEmoji, STAGE_INTERVAL_MS } from "./pixel";

describe("stageAt", () => {
  it("wechselt alle 3 Sekunden die Stufe", () => {
    expect(stageAt(0)).toBe(1);
    expect(stageAt(2_999)).toBe(1);
    expect(stageAt(3_000)).toBe(2);
    expect(stageAt(6_000)).toBe(3);
    expect(stageAt(9_000)).toBe(4);
    expect(stageAt(12_000)).toBe(5);
  });

  it("bleibt bei Stufe 5 und behandelt negative Zeiten als 0", () => {
    expect(stageAt(60_000)).toBe(5);
    expect(stageAt(-500)).toBe(1);
  });
});

describe("isStageUnlocked", () => {
  it("gibt Stufe 1 sofort frei", () => {
    expect(isStageUnlocked(1, 0)).toBe(true);
  });

  it("sperrt spätere Stufen bis zu ihrer Zeit (mit kleiner Toleranz)", () => {
    expect(isStageUnlocked(2, 1_000)).toBe(false);
    expect(isStageUnlocked(2, STAGE_INTERVAL_MS - 200)).toBe(true);
    expect(isStageUnlocked(5, 11_000)).toBe(false);
    expect(isStageUnlocked(5, 12_000)).toBe(true);
  });
});

describe("pointsForStage", () => {
  it("gibt für frühes Erraten mehr Punkte", () => {
    expect([1, 2, 3, 4, 5].map((s) => pointsForStage(s as 1))).toEqual([250, 200, 160, 130, 100]);
  });
});

describe("stageEmoji", () => {
  it("zeigt die Stufe als Farbe", () => {
    expect(stageEmoji(1)).toBe("🟩");
    expect(stageEmoji(3)).toBe("🟨");
    expect(stageEmoji(5)).toBe("🟧");
    expect(stageEmoji(null)).toBe("⬛");
  });
});
