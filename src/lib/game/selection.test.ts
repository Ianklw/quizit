import { describe, expect, it } from "vitest";
import { seededRandom } from "./random";
import { pickQuestions } from "./selection";
import type { Question } from "./types";

const q = (id: string, type: Question["type"], verified = true): Question => ({
  id,
  type,
  prompt: id,
  correct: "a",
  distractors: ["b", "c", "d"],
  movie: { title: "T", titleDe: "T", year: 2000 },
  difficulty: 1,
  source: "test",
  verified,
});

const pool = [q("p1", "plot"), q("p2", "plot"), q("y1", "year"), q("d1", "director"), q("u1", "cast", false)];

describe("pickQuestions", () => {
  it("liefert höchstens count Fragen ohne Duplikate", () => {
    const picked = pickQuestions(pool, { count: 3, includeUnverified: true }, seededRandom("x"));
    expect(picked).toHaveLength(3);
    expect(new Set(picked.map((p) => p.id)).size).toBe(3);
  });

  it("lässt ungeprüfte Fragen weg", () => {
    const picked = pickQuestions(pool, { count: 10, includeUnverified: false }, seededRandom("x"));
    expect(picked.map((p) => p.id)).not.toContain("u1");
    expect(picked).toHaveLength(4);
  });

  it("filtert nach Kategorie", () => {
    const plot = pickQuestions(
      pool,
      { count: 10, category: "handlung", includeUnverified: true },
      seededRandom("x"),
    );
    expect(plot.map((p) => p.id).sort()).toEqual(["p1", "p2"]);
    const facts = pickQuestions(
      pool,
      { count: 10, category: "fakten", includeUnverified: true },
      seededRandom("x"),
    );
    expect(facts.map((p) => p.id).sort()).toEqual(["d1", "u1", "y1"]);
  });

  it("ist mit gleichem Seed reproduzierbar", () => {
    const a = pickQuestions(pool, { count: 4, includeUnverified: true }, seededRandom("seed"));
    const b = pickQuestions(pool, { count: 4, includeUnverified: true }, seededRandom("seed"));
    expect(a).toEqual(b);
  });
});
