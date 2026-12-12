import { describe, expect, it } from "vitest";
import { decideStageAccess } from "./pixel-access";
import { isValidStageSignature, pixelStageUrl } from "./pixel-url";
import type { SessionState } from "./session";

const state: SessionState = {
  v: 1,
  id: "spiel-123456",
  mode: "classic",
  category: "pixel",
  questionIds: ["q0", "q1", "q2"],
  index: 1,
  questionStartedAt: 10_000,
  score: 0,
  answers: [],
};

describe("decideStageAccess", () => {
  it("gibt beantwortete Fragen vollständig frei", () => {
    expect(decideStageAccess(state, "q0", 5, 10_000)).toBe("ok");
  });

  it("gibt bei der aktuellen Frage nur erreichte Stufen frei", () => {
    expect(decideStageAccess(state, "q1", 1, 10_000)).toBe("ok");
    expect(decideStageAccess(state, "q1", 2, 11_000)).toBe("too-early");
    expect(decideStageAccess(state, "q1", 2, 13_000)).toBe("ok");
    expect(decideStageAccess(state, "q1", 5, 21_000)).toBe("too-early");
    expect(decideStageAccess(state, "q1", 5, 22_000)).toBe("ok");
  });

  it("sperrt künftige und fremde Fragen", () => {
    expect(decideStageAccess(state, "q2", 1, 99_000)).toBe("forbidden");
    expect(decideStageAccess(state, "fremd", 1, 99_000)).toBe("forbidden");
  });
});

describe("pixelStageUrl", () => {
  it("enthält eine Signatur, die nur für dieses Spiel und diese Stufe gilt", () => {
    const url = new URL(pixelStageUrl("geheim", "spiel-1", "q1", 3), "https://x.test");
    const sig = url.searchParams.get("s");
    expect(url.pathname).toBe("/api/pixel/q1/3");
    expect(isValidStageSignature("geheim", "spiel-1", "q1", 3, sig)).toBe(true);
    expect(isValidStageSignature("geheim", "spiel-1", "q1", 4, sig)).toBe(false);
    expect(isValidStageSignature("geheim", "spiel-2", "q1", 3, sig)).toBe(false);
    expect(isValidStageSignature("geheim", "spiel-1", "q1", 3, null)).toBe(false);
  });
});
