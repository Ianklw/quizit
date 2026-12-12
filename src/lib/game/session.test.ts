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

describe("Pixel-Reveal", () => {
  const pixel: Question = {
    ...q("p"),
    type: "pixel",
    prompt: "Welcher Film ist das?",
    mediaAssetId: "asset-p",
  };
  const pixelStart = () =>
    createSession({ id: "spiel-pixel1", questions: [pixel], category: "pixel", now: 0 });

  it("liefert signierte URLs für alle 5 Stufen, aber keine Antwort", () => {
    const pub = toPublicQuestion(pixelStart(), pixel, SECRET);
    expect(pub.media?.stageUrls).toHaveLength(5);
    expect(pub.media?.stageUrls[0]).toMatch(/^\/api\/pixel\/p\/1\?s=/);
    expect(JSON.stringify(pub)).not.toContain("asset-p");
  });

  it("vergibt Punkte nach Stufe", () => {
    const state = pixelStart();
    const correctId = optionId(SECRET, state.id, "p", "richtig-p");
    const at = (ms: number) =>
      answerQuestion({
        state,
        question: pixel,
        questionId: "p",
        selectedOptionId: correctId,
        now: ms,
        secret: SECRET,
      }).record;
    expect(at(1_000)).toMatchObject({ points: 250, revealStage: 1 });
    expect(at(4_000)).toMatchObject({ points: 200, revealStage: 2 });
    expect(at(7_000)).toMatchObject({ points: 160, revealStage: 3 });
    expect(at(10_000)).toMatchObject({ points: 130, revealStage: 4 });
    expect(at(14_000)).toMatchObject({ points: 100, revealStage: 5 });
    expect(at(30_000)).toMatchObject({ points: 0, timedOut: true });
  });

  it("gibt für falsche Pixel-Antworten 0 Punkte", () => {
    const out = answerQuestion({
      state: pixelStart(),
      question: pixel,
      questionId: "p",
      selectedOptionId: "x",
      now: 1_000,
      secret: SECRET,
    });
    expect(out.record).toMatchObject({ correct: false, points: 0, revealStage: 1 });
  });
});

describe("Freitext-Antworten", () => {
  const pixel: Question = {
    ...q("t"),
    type: "pixel",
    correct: "Der weisse Hai",
    movie: { title: "Jaws", titleDe: "Der weisse Hai", year: 1975 },
    mediaAssetId: "x",
  };
  const fact: Question = { ...q("f"), type: "year", correct: "1999" };
  const run = (question: Question, text: string) =>
    answerQuestion({
      state: createSession({ id: "spiel-text01", questions: [question], category: null, now: 0 }),
      question,
      questionId: question.id,
      selectedOptionId: null,
      selectedText: text,
      now: 1_000,
      secret: SECRET,
    }).record;

  it("akzeptiert deutschen und Originaltitel mit kleinen Fehlern", () => {
    expect(run(pixel, "jaws")).toMatchObject({ correct: true, points: 250 });
    expect(run(pixel, "Der weiße Hai")).toMatchObject({ correct: true });
    expect(run(pixel, "Weisser Hai")).toMatchObject({ correct: true });
  });

  it("lehnt falsche Titel ab, ohne als Zeitüberschreitung zu zählen", () => {
    expect(run(pixel, "Titanic")).toMatchObject({ correct: false, points: 0, timedOut: false });
  });

  it("ignoriert Freitext bei Fakten-Fragen", () => {
    expect(run(fact, "1999")).toMatchObject({ correct: false, timedOut: true });
  });
});
