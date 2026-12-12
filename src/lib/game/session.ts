import { z } from "zod";
import { seededRandom, shuffle } from "./random";
import { isInTime, computePoints, QUESTION_TIME_MS } from "./scoring";
import { pixelStageUrl } from "./pixel-url";
import { pointsForStage, STAGE_COUNT, STAGE_INTERVAL_MS, stageAt, type Stage } from "./pixel";
import { CATEGORY_SLUGS } from "./types";
import { titleMatches } from "../movies/title-match";
import { optionId } from "./token";
import type { PublicQuestion, Question } from "./types";

/**
 * Zustand einer Klassisch-Runde. Wird signiert im httpOnly-Cookie gespeichert;
 * Zeitmessung und Punkte entstehen nur hier auf dem Server.
 */
export const sessionStateSchema = z.object({
  v: z.literal(1),
  id: z.string().min(8),
  mode: z.literal("classic"),
  category: z.enum(CATEGORY_SLUGS).nullable(),
  questionIds: z.array(z.string()).min(1),
  index: z.number().int().min(0),
  questionStartedAt: z.number(),
  score: z.number().int().min(0),
  answers: z.array(
    z.object({
      questionId: z.string(),
      correct: z.boolean(),
      timedOut: z.boolean(),
      responseMs: z.number().int().min(0),
      points: z.number().int().min(0),
      /** Pixel-Reveal: Stufe, in der geantwortet wurde */
      revealStage: z.number().int().min(1).max(5).nullable().optional(),
    }),
  ),
});

export type SessionState = z.infer<typeof sessionStateSchema>;
export type AnswerRecord = SessionState["answers"][number];

export function isFinished(state: SessionState): boolean {
  return state.index >= state.questionIds.length;
}

export function createSession(params: {
  id: string;
  questions: readonly Question[];
  category: SessionState["category"];
  now: number;
}): SessionState {
  return {
    v: 1,
    id: params.id,
    mode: "classic",
    category: params.category,
    questionIds: params.questions.map((q) => q.id),
    index: 0,
    questionStartedAt: params.now,
    score: 0,
    answers: [],
  };
}

/** Bereitet eine Frage für den Client vor: gemischte Antworten, IDs ohne Hinweis auf die richtige. */
export function toPublicQuestion(state: SessionState, question: Question, secret: string): PublicQuestion {
  const texts = shuffle(
    [question.correct, ...question.distractors],
    seededRandom(`${state.id}|${question.id}`),
  );
  return {
    id: question.id,
    type: question.type,
    prompt: question.prompt,
    options: texts.map((text) => ({ id: optionId(secret, state.id, question.id, text), text })),
    index: state.index,
    total: state.questionIds.length,
    timeLimitMs: QUESTION_TIME_MS,
    media:
      question.type === "pixel"
        ? {
            kind: "pixel",
            stageUrls: Array.from({ length: STAGE_COUNT }, (_, i) =>
              pixelStageUrl(secret, state.id, question.id, (i + 1) as Stage),
            ),
            stageIntervalMs: STAGE_INTERVAL_MS,
          }
        : undefined,
  };
}

export class GameError extends Error {
  constructor(public code: "finished" | "wrong-question") {
    super(code);
  }
}

export type AnswerOutcome = {
  state: SessionState;
  record: AnswerRecord;
  correctOptionId: string;
};

/**
 * Wertet eine Antwort aus. selectedOptionId = null bedeutet: Zeit abgelaufen.
 * Die Antwortzeit wird aus dem serverseitigen Startzeitpunkt berechnet, nicht vom Client übernommen.
 */
export function answerQuestion(params: {
  state: SessionState;
  question: Question;
  questionId: string;
  selectedOptionId: string | null;
  /** Freitext-Antwort (nur Film-Titel-Fragen: Pixel-Reveal, Handlung) */
  selectedText?: string | null;
  now: number;
  secret: string;
}): AnswerOutcome {
  const { state, question, questionId, selectedOptionId, selectedText, now, secret } = params;
  if (isFinished(state)) throw new GameError("finished");
  if (state.questionIds[state.index] !== questionId || question.id !== questionId) {
    throw new GameError("wrong-question");
  }

  const correctOptionId = optionId(secret, state.id, question.id, question.correct);
  const responseMs = Math.max(0, now - state.questionStartedAt);
  const acceptsText = question.type === "pixel" || question.type === "plot";
  const answeredByText = acceptsText && !!selectedText?.trim();
  const correct = answeredByText
    ? titleMatches(selectedText!, [question.correct, question.movie.titleDe, question.movie.title])
    : selectedOptionId !== null && selectedOptionId === correctOptionId;
  const gaveAnswer = answeredByText || selectedOptionId !== null;
  const isPixel = question.type === "pixel";
  const revealStage = isPixel ? stageAt(responseMs) : null;
  const points = isPixel
    ? correct && isInTime(responseMs)
      ? pointsForStage(revealStage as Stage)
      : 0
    : computePoints({ correct, responseMs });
  const record: AnswerRecord = {
    questionId,
    correct: correct && points > 0,
    timedOut: !gaveAnswer || (correct && points === 0),
    responseMs,
    points,
    ...(isPixel ? { revealStage } : {}),
  };

  return {
    correctOptionId,
    record,
    state: {
      ...state,
      index: state.index + 1,
      questionStartedAt: now,
      score: state.score + points,
      answers: [...state.answers, record],
    },
  };
}

/** Startzeit der nächsten Frage neu setzen, sobald sie wirklich ausgeliefert wird. */
export function markQuestionServed(state: SessionState, now: number): SessionState {
  return { ...state, questionStartedAt: now };
}
