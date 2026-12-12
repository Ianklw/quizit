import { describe, expect, it } from "vitest";
import type { MovieRecord } from "../tmdb/client";
import { generateQuestions, usableCharacter } from "./generator";

const movie = (id: string, overrides: Partial<MovieRecord> = {}): MovieRecord => ({
  externalId: id,
  title: `Original ${id}`,
  titleDe: `Film ${id}`,
  year: 2000 + Number(id),
  director: `Regie ${id}`,
  cast: [
    { name: `Star ${id}`, character: `Held ${id}` },
    { name: `Neben ${id}`, character: "Freund" },
  ],
  genres: ["Drama"],
  popularity: 50,
  backdropPath: `/b${id}.jpg`,
  ...overrides,
});

const movies = ["1", "2", "3", "4", "5"].map((id) => movie(id));

describe("generateQuestions", () => {
  const questions = generateQuestions(movies);

  it("erzeugt pro Film Jahr, Regie, Besetzung und Pixel-Frage", () => {
    expect(
      questions
        .filter((q) => q.movieExternalId === "1")
        .map((q) => q.type)
        .sort(),
    ).toEqual(["cast", "director", "pixel", "year"]);
  });

  it("hat immer vier verschiedene Antworten und die richtige ist keine Falschantwort", () => {
    for (const q of questions) {
      const all = [q.correct, ...q.distractors].map((a) => a.toLowerCase());
      expect(new Set(all).size, q.generatorKey).toBe(4);
    }
  });

  it("nutzt echte Fakten aus den Daten", () => {
    const year = questions.find((q) => q.generatorKey === "year:3");
    expect(year?.correct).toBe("2003");
    const cast = questions.find((q) => q.generatorKey === "cast:2");
    expect(cast).toMatchObject({
      correct: "Star 2",
      prompt: "Wer spielt in «Film 2» (2002) die Rolle von Held 2?",
    });
    expect(cast?.distractors).not.toContain("Neben 2");
  });

  it("hat stabile Schlüssel (wiederholbarer Import)", () => {
    expect(generateQuestions(movies)).toEqual(questions);
    expect(new Set(questions.map((q) => q.generatorKey)).size).toBe(questions.length);
  });

  it("lässt Fragen weg, wenn Fakten fehlen", () => {
    const sparse = [...movies, movie("9", { year: null, director: null, cast: [], backdropPath: null })];
    expect(generateQuestions(sparse).filter((q) => q.movieExternalId === "9")).toEqual([]);
  });

  it("erzeugt ohne genug andere Filme keine Auswahlfragen", () => {
    expect(generateQuestions([movie("1")]).map((q) => q.type)).toEqual(["year"]);
  });

  it("verwendet keine Jahre in der Zukunft", () => {
    const now = new Date().getFullYear();
    const recent = generateQuestions([movie("1", { year: now })]);
    for (const d of recent[0].distractors) expect(Number(d)).toBeLessThanOrEqual(now);
    expect(new Set([recent[0].correct, ...recent[0].distractors]).size).toBe(4);
  });
});

describe("usableCharacter", () => {
  it("filtert mehrdeutige Rollennamen", () => {
    expect(usableCharacter("Trinity")).toBe("Trinity");
    expect(usableCharacter("Thomas A. Anderson / Neo")).toBeNull();
    expect(usableCharacter("Woody (voice)")).toBeNull();
    expect(usableCharacter(null)).toBeNull();
  });
});
