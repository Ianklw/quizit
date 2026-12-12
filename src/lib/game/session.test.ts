import { describe, expect, it } from "vitest";
import { QUESTION_TIME_MS } from "./scoring";
import { answerQuestion, createSession, GameError, isFinished, toPublicQuestion } from "./session";
import { optionId } from "./token";
import type { Question } from "./types";

const SECRET = "test-secret";
const q = (id: string): Question => ({
  id,
  type: "plot",
  prompt: `Frage ${id}`,
  correct: `richtig-${id}`,
  distractors: [`f1-${id}`, `f2-${id}`, `f3-${id}`],
  movie: { title: "T", titleDe: "T", year: 2000 },
  difficulty: 1,
  source: "test",
  verified: true,
});

const questions = [q("a"), q("b")];
const start = () => createSession({ id: "spiel-123456", questions, category: null, now: 1_000 });

describe("toPublicQuestion", () => {
  it("enthält keine richtige Antwort und vier Optionen", () => {
    const pub = toPublicQuestion(start(), questions[0], SECRET);
    expect(pub.options).toHaveLength(4);
    expect(JSON.stringify(pub)).not.toContain("correct");
    expect(pub.options.map((o) => o.text)).toContain("richtig-a");
    expect(pub).toMatchObject({ index: 0, total: 2, timeLimitMs: QUESTION_TIME_MS });
  });

  it("mischt die Antworten, aber stabil pro Spiel", () => {
    const one = toPublicQuestion(start(), questions[0], SECRET);
    const two = toPublicQuestion(start(), questions[0], SECRET);
    expect(one).toEqual(two);
  });
});

describe("answerQuestion", () => {
  it("wertet eine schnelle richtige Antwort mit Zeitbonus", () => {
    const state = start();
    const correctId = optionId(SECRET, state.id, "a", "richtig-a");
    const out = answerQuestion({
      state,
      question: questions[0],
      questionId: "a",
      selectedOptionId: correctId,
      now: 1_000,
      secret: SECRET,
    });
    expect(out.record).toMatchObject({ correct: true, points: 200, responseMs: 0, timedOut: false });
    expect(out.state.score).toBe(200);
    expect(out.state.index).toBe(1);
    expect(out.correctOptionId).toBe(correctId);
  });

  it("misst die Zeit serverseitig ab dem Start der Frage", () => {
    const state = start();
    const correctId = optionId(SECRET, state.id, "a", "richtig-a");
    const out = answerQuestion({
      state,
      question: questions[0],
      questionId: "a",
      selectedOptionId: correctId,
      now: 1_000 + 7_500,
      secret: SECRET,
    });
    expect(out.record.points).toBe(150);
    expect(out.state.questionStartedAt).toBe(8_500);
  });

  it("gibt 0 Punkte für falsche Antworten", () => {
    const out = answerQuestion({
      state: start(),
      question: questions[0],
      questionId: "a",
      selectedOptionId: "falsch",
      now: 2_000,
      secret: SECRET,
    });
    expect(out.record).toMatchObject({ correct: false, points: 0, timedOut: false });
  });

  it("wertet eine richtige, aber viel zu späte Antwort als Zeitüberschreitung", () => {
    const state = start();
    const correctId = optionId(SECRET, state.id, "a", "richtig-a");
    const out = answerQuestion({
      state,
      question: questions[0],
      questionId: "a",
      selectedOptionId: correctId,
      now: 60_000,
      secret: SECRET,
    });
    expect(out.record).toMatchObject({ correct: false, points: 0, timedOut: true });
  });

  it("wertet null als abgelaufene Zeit", () => {
    const out = answerQuestion({
      state: start(),
      question: questions[0],
      questionId: "a",
      selectedOptionId: null,
      now: 16_000,
      secret: SECRET,
    });
    expect(out.record).toMatchObject({ correct: false, timedOut: true, points: 0 });
  });

  it("lehnt Antworten auf eine andere als die aktuelle Frage ab", () => {
    expect(() =>
      answerQuestion({
        state: start(),
        question: questions[1],
        questionId: "b",
        selectedOptionId: null,
        now: 2_000,
        secret: SECRET,
      }),
    ).toThrow(GameError);
  });

  it("lehnt Antworten nach Spielende ab", () => {
    let state = start();
    for (const question of questions) {
      state = answerQuestion({
        state,
        question,
        questionId: question.id,
        selectedOptionId: null,
        now: 2_000,
        secret: SECRET,
      }).state;
    }
    expect(isFinished(state)).toBe(true);
    expect(() =>
      answerQuestion({
        state,
        question: questions[0],
        questionId: "a",
        selectedOptionId: null,
        now: 3_000,
        secret: SECRET,
      }),
    ).toThrow(GameError);
  });
});
