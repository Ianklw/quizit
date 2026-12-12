import { describe, expect, it } from "vitest";
import { rowToQuestion } from "./db-questions";

const row = {
  id: "q1",
  type: "pixel_reveal",
  prompt: "Welcher Film ist das?",
  difficulty: 2,
  source: "TMDB",
  verified: true,
  media_asset_id: "a1",
  answers: [
    { text: "Inception", is_correct: false },
    { text: "Matrix", is_correct: true },
    { text: "Tron", is_correct: false },
    { text: "Her", is_correct: false },
  ],
  movies: { title: "The Matrix", title_de: "Matrix", year: 1999 },
  media_assets: { approved: true },
};

describe("rowToQuestion", () => {
  it("baut eine Frage mit richtiger Antwort und drei Falschantworten", () => {
    expect(rowToQuestion(row)).toMatchObject({
      id: "q1",
      type: "pixel",
      correct: "Matrix",
      distractors: ["Inception", "Tron", "Her"],
      movie: { title: "The Matrix", titleDe: "Matrix", year: 1999 },
      mediaAssetId: "a1",
    });
  });

  it("verwirft Fragen ohne genau eine richtige Antwort oder ohne Bild", () => {
    expect(
      rowToQuestion({ ...row, answers: row.answers.map((a) => ({ ...a, is_correct: true })) }),
    ).toBeNull();
    expect(rowToQuestion({ ...row, answers: row.answers.slice(0, 3) })).toBeNull();
    expect(rowToQuestion({ ...row, media_asset_id: null })).toBeNull();
    expect(rowToQuestion({ ...row, type: "soundtrack" })).toBeNull();
  });
});
