"use client";

import { AnimatePresence, motion } from "motion/react";
import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useRef, useState, useTransition } from "react";
import { startClassicGame, submitAnswer, type AnswerResult } from "@/app/quiz/actions";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { t } from "@/i18n/translate";
import { FEEDBACK_DELAY_MS } from "@/lib/game/scoring";
import type { CategorySlug, PublicQuestion } from "@/lib/game/types";
import { cn } from "@/lib/utils";
import { PixelReveal } from "./pixel-reveal";
import { QuizTimer } from "./quiz-timer";
import { TitleInput } from "./title-input";

type Feedback = Extract<AnswerResult, { ok: true }> & { selectedId: string | null; typedText: string | null };

type Phase =
  | { kind: "start" }
  | { kind: "question"; question: PublicQuestion; score: number }
  | { kind: "feedback"; question: PublicQuestion; feedback: Feedback }
  | { kind: "error"; message: string };

const CATEGORY_CHOICES: { value: CategorySlug | null; label: string; disabled?: boolean }[] = [
  { value: null, label: t("quiz.mixed") },
  { value: "handlung", label: t("categories.plot.name") },
  { value: "fakten", label: t("categories.facts.name") },
  { value: "pixel", label: t("categories.pixel.name") },
  { value: null, label: `${t("categories.soundtrack.name")} (${t("quiz.soon")})`, disabled: true },
];

function vibrate(pattern: number | number[]) {
  if (typeof navigator !== "undefined" && "vibrate" in navigator) navigator.vibrate(pattern);
}

function parseCategory(value: string | null): CategorySlug | null {
  return value === "pixel" || value === "handlung" || value === "fakten" ? value : null;
}

export function QuizGame() {
  const router = useRouter();
  const params = useSearchParams();
  const [category, setCategory] = useState<CategorySlug | null>(parseCategory(params.get("kategorie")));
  const [phase, setPhase] = useState<Phase>({ kind: "start" });
  const [pending, startTransition] = useTransition();
  const answering = useRef(false);
  const isDaily = params.get("modus") === "daily";

  const start = () =>
    startTransition(async () => {
      const result = await startClassicGame({ category });
      if (!result.ok) {
        setPhase({ kind: "error", message: t("quiz.errorNoQuestions") });
        return;
      }
      answering.current = false;
      setPhase({ kind: "question", question: result.question, score: 0 });
    });

  const [typing, setTyping] = useState(false);

  const answer = useCallback(
    (question: PublicQuestion, optionId: string | null, text: string | null = null) => {
      if (answering.current) return;
      answering.current = true;
      startTransition(async () => {
        const result = await submitAnswer({ questionId: question.id, optionId, text });
        if (!result.ok) {
          setPhase({ kind: "error", message: t("quiz.errorGeneric") });
          return;
        }
        vibrate(result.correct ? 30 : [70, 40, 70]);
        setPhase({
          kind: "feedback",
          question,
          feedback: { ...result, selectedId: optionId, typedText: text },
        });
      });
    },
    [],
  );

  // Nach dem Feedback zur nächsten Frage oder zum Ergebnis.
  useEffect(() => {
    if (phase.kind !== "feedback") return;
    const { feedback } = phase;
    const timer = setTimeout(() => {
      if (feedback.next) {
        answering.current = false;
        setTyping(false);
        setPhase({ kind: "question", question: feedback.next, score: feedback.score });
      } else {
        router.push("/ergebnis");
      }
    }, FEEDBACK_DELAY_MS);
    return () => clearTimeout(timer);
  }, [phase, router]);

  if (phase.kind === "start") {
    return (
      <Card className="mx-auto max-w-xl p-6 md:p-8">
        {isDaily ? <p className="mb-4 text-sm text-neon-cyan">{t("quiz.dailyNotice")}</p> : null}
        <h1 className="font-display text-3xl font-black">{t("quiz.modeName")}</h1>
        <p className="mt-3 text-ink-muted">{t("quiz.intro")}</p>
        <fieldset className="mt-6">
          <legend className="mb-3 text-sm font-semibold text-ink-muted">{t("quiz.chooseCategory")}</legend>
          <div className="flex flex-wrap gap-2">
            {CATEGORY_CHOICES.map((choice) => {
              const active = !choice.disabled && choice.value === category;
              return (
                <button
                  key={choice.label}
                  type="button"
                  disabled={choice.disabled}
                  aria-pressed={active}
                  onClick={() => setCategory(choice.value)}
                  className={cn(
                    "h-11 rounded-full border px-4 text-sm font-medium transition disabled:opacity-40",
                    active
                      ? "border-neon-cyan bg-neon-cyan/15 text-neon-cyan shadow-glow-cyan"
                      : "border-night-600 text-ink-muted hover:text-ink",
                  )}
                >
                  {choice.label}
                </button>
              );
            })}
          </div>
        </fieldset>
        <Button size="lg" className="mt-8 w-full" onClick={start} disabled={pending}>
          {pending ? t("quiz.loading") : t("quiz.start")}
        </Button>
      </Card>
    );
  }

  if (phase.kind === "error") {
    return (
      <Card className="mx-auto max-w-xl p-6 text-center" role="alert">
        <p>{phase.message}</p>
        <Button className="mt-6" variant="secondary" onClick={() => setPhase({ kind: "start" })}>
          {t("quiz.restart")}
        </Button>
      </Card>
    );
  }

  const { question } = phase;
  const feedback = phase.kind === "feedback" ? phase.feedback : null;
  const score = phase.kind === "feedback" ? phase.feedback.score : phase.score;

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-5">
      <div className="flex items-center justify-between text-sm font-semibold">
        <span className="text-ink-muted">
          {t("quiz.progress", { current: question.index + 1, total: question.total })}
        </span>
        <span className="font-display text-neon-cyan" aria-live="polite">
          {t("quiz.score", { score })}
        </span>
      </div>

      <QuizTimer
        key={question.id}
        durationMs={question.timeLimitMs}
        running={!feedback && !pending}
        onExpire={() => answer(question, null)}
      />

      <AnimatePresence mode="wait">
        <motion.div
          key={question.id}
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -16 }}
          transition={{ duration: 0.25 }}
          className="flex flex-col gap-5"
        >
          {question.media?.kind === "pixel" ? (
            <PixelReveal
              stageUrls={question.media.stageUrls}
              stageIntervalMs={question.media.stageIntervalMs}
              revealed={!!feedback}
            />
          ) : null}
          <Card className={cn("p-6", !question.media && "min-h-32")}>
            <h1 className="font-display text-xl leading-snug font-bold md:text-2xl">{question.prompt}</h1>
          </Card>

          {typing && !feedback ? (
            <TitleInput disabled={pending} onSubmit={(text) => answer(question, null, text)} />
          ) : (
            <ul
              className={cn("grid gap-3 sm:grid-cols-2", question.media && "grid-cols-2")}
              aria-label={t("quiz.answersLabel")}
            >
              {question.options.map((option) => {
                const isCorrect = feedback?.correctOptionId === option.id;
                const isWrongPick = feedback && feedback.selectedId === option.id && !isCorrect;
                return (
                  <li key={option.id}>
                    <motion.button
                      type="button"
                      disabled={!!feedback || pending}
                      onClick={() => answer(question, option.id)}
                      animate={
                        isWrongPick ? { x: [0, -10, 10, -6, 6, 0] } : isCorrect ? { scale: [1, 1.04, 1] } : {}
                      }
                      transition={{ duration: 0.4 }}
                      className={cn(
                        "flex min-h-touch w-full items-center rounded-2xl border-2 px-5 py-4 text-left text-base font-semibold transition md:text-lg",
                        "border-night-600 bg-night-800",
                        !feedback && "hover:border-neon-magenta hover:shadow-glow-magenta",
                        feedback && "opacity-50",
                        isCorrect && "border-correct bg-correct/15 text-correct opacity-100",
                        isWrongPick && "border-wrong bg-wrong/15 text-wrong opacity-100",
                      )}
                    >
                      {option.text}
                    </motion.button>
                  </li>
                );
              })}
            </ul>
          )}
          {feedback?.typedText ? (
            <p className="text-center text-sm text-ink-muted">
              {t("quiz.yourAnswer", { answer: feedback.typedText })}
            </p>
          ) : null}
          {(question.type === "pixel" || question.type === "plot") && !feedback ? (
            <button
              type="button"
              onClick={() => setTyping((v) => !v)}
              className="self-center text-sm font-semibold text-neon-cyan underline-offset-4 hover:underline"
            >
              {typing ? t("quiz.switchToChoice") : t("quiz.switchToType")}
            </button>
          ) : null}
        </motion.div>
      </AnimatePresence>

      <div aria-live="assertive" className="min-h-8 text-center font-display text-lg font-bold">
        {feedback ? (
          <motion.p
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            className={feedback.correct ? "text-correct" : "text-wrong"}
          >
            {feedback.correct
              ? `${t("quiz.correct")} ${t("quiz.points", { points: feedback.points })}`
              : feedback.timedOut
                ? t("quiz.timeout")
                : t("quiz.wrong")}
          </motion.p>
        ) : null}
      </div>
    </div>
  );
}
