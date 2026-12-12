"use server";

import { randomUUID } from "node:crypto";
import { z } from "zod";
import { getSessionSecret, includeUnverifiedQuestions } from "@/lib/game/config";
import { readGameState, writeGameState } from "@/lib/game/cookie";
import { seededRandom } from "@/lib/game/random";
import { questionRepository } from "@/lib/game/repository";
import { CLASSIC_QUESTION_COUNT, FEEDBACK_DELAY_MS } from "@/lib/game/scoring";
import { pickQuestions } from "@/lib/game/selection";
import {
  answerQuestion,
  createSession,
  GameError,
  isFinished,
  markQuestionServed,
  toPublicQuestion,
} from "@/lib/game/session";
import { CATEGORY_SLUGS, type CategorySlug, type PublicQuestion } from "@/lib/game/types";

const startSchema = z.object({ category: z.enum(CATEGORY_SLUGS).nullable() });

export type StartResult = { ok: true; question: PublicQuestion } | { ok: false; error: "no-questions" };

/** Startet eine Klassisch-Runde. Die Fragenreihenfolge und die Startzeit legt der Server fest. */
export async function startClassicGame(input: { category: CategorySlug | null }): Promise<StartResult> {
  const { category } = startSchema.parse(input);
  const id = randomUUID();
  const pool = await questionRepository.all();
  const questions = pickQuestions(
    pool,
    {
      count: CLASSIC_QUESTION_COUNT,
      category: category ?? undefined,
      includeUnverified: includeUnverifiedQuestions(),
    },
    seededRandom(id),
  );
  if (questions.length === 0) return { ok: false, error: "no-questions" };

  const state = createSession({ id, questions, category, now: Date.now() });
  await writeGameState(state);
  return { ok: true, question: toPublicQuestion(state, questions[0], getSessionSecret()) };
}

const answerSchema = z.object({
  questionId: z.string().min(1).max(64),
  optionId: z.string().min(1).max(64).nullable(),
  text: z.string().max(120).nullable().optional(),
});

export type AnswerResult =
  | {
      ok: true;
      correct: boolean;
      timedOut: boolean;
      points: number;
      correctOptionId: string;
      score: number;
      next: PublicQuestion | null;
    }
  | { ok: false; error: "no-game" | "finished" | "wrong-question" };

/** Prüft eine Antwort. Ob sie richtig ist und wie viele Punkte sie gibt, entscheidet nur der Server. */
export async function submitAnswer(input: {
  questionId: string;
  optionId: string | null;
  text?: string | null;
}): Promise<AnswerResult> {
  const { questionId, optionId, text } = answerSchema.parse(input);
  const state = await readGameState();
  if (!state) return { ok: false, error: "no-game" };

  const question = await questionRepository.byId(questionId);
  if (!question) return { ok: false, error: "wrong-question" };

  const secret = getSessionSecret();
  try {
    const now = Date.now();
    const outcome = answerQuestion({
      state,
      question,
      questionId,
      selectedOptionId: optionId,
      selectedText: text,
      now,
      secret,
    });
    let nextState = outcome.state;
    let next: PublicQuestion | null = null;
    if (!isFinished(nextState)) {
      const nextQuestion = await questionRepository.byId(nextState.questionIds[nextState.index]);
      if (!nextQuestion) return { ok: false, error: "wrong-question" };
      next = toPublicQuestion(nextState, nextQuestion, secret);
      // Der Client zeigt zuerst das Feedback; die Uhr der nächsten Frage startet danach.
      nextState = markQuestionServed(nextState, now + FEEDBACK_DELAY_MS);
    }
    await writeGameState(nextState);
    return {
      ok: true,
      correct: outcome.record.correct,
      timedOut: outcome.record.timedOut,
      points: outcome.record.points,
      correctOptionId: outcome.correctOptionId,
      score: nextState.score,
      next,
    };
  } catch (error) {
    if (error instanceof GameError) return { ok: false, error: error.code };
    throw error;
  }
}
