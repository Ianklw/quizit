import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { mediaAssets } from "./media-assets";
import { categoryOf } from "@/lib/game/types";
import { seedQuestions } from "./seed-questions";

describe("Seed-Fragen", () => {
  it("haben eindeutige IDs", () => {
    const ids = seedQuestions.map((q) => q.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("haben mindestens 30 Fragen pro Kategorie", () => {
    expect(seedQuestions.filter((q) => categoryOf(q.type) === "handlung").length).toBeGreaterThanOrEqual(30);
    expect(seedQuestions.filter((q) => categoryOf(q.type) === "fakten").length).toBeGreaterThanOrEqual(30);
  });

  it("haben vier verschiedene Antworten", () => {
    for (const q of seedQuestions) {
      expect(new Set([q.correct, ...q.distractors]).size, q.id).toBe(4);
    }
  });

  it("sind als KI-generiert und ungeprüft markiert", () => {
    for (const q of seedQuestions) {
      expect(q.verified, q.id).toBe(false);
      expect(q.source, q.id).toMatch(/KI-generiert|Platzhalter/);
    }
  });

  it("verraten bei Handlungsfragen den Titel nicht", () => {
    for (const q of seedQuestions.filter((x) => x.type === "plot")) {
      expect(q.prompt.toLowerCase(), q.id).not.toContain(q.correct.toLowerCase());
    }
  });

  it("haben bei Pixel-Fragen ein freigegebenes Bild", () => {
    const assets = new Map(mediaAssets.map((a) => [a.id, a]));
    const pixel = seedQuestions.filter((q) => q.type === "pixel");
    expect(pixel.length).toBeGreaterThanOrEqual(10);
    for (const q of pixel) {
      expect(assets.get(q.mediaAssetId ?? "")?.approved, q.id).toBe(true);
      expect(existsSync(`assets/pixel-placeholders/${q.mediaAssetId}.png`), q.id).toBe(true);
    }
  });

  it("verwenden kein ß", () => {
    expect(JSON.stringify(seedQuestions)).not.toContain("ß");
  });
});
