import { PageIntro } from "@/components/layout/page-intro";
import { ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { t } from "@/i18n/translate";
import { readGameState } from "@/lib/game/cookie";
import { questionRepository } from "@/lib/game/repository";
import { isFinished } from "@/lib/game/session";
import { summarize } from "@/lib/game/summary";
import { cn } from "@/lib/utils";
import { ShareButton } from "./share-button";

/** Ergebnis der letzten Runde. Erst nach Spielende werden die richtigen Antworten gezeigt. */
export async function ResultView() {
  const state = await readGameState();
  if (!state || !isFinished(state)) {
    return (
      <div>
        <PageIntro title={t("result.title")}>{t("result.noResult")}</PageIntro>
        <ButtonLink href="/quiz">{t("nav.quickPlay")}</ButtonLink>
      </div>
    );
  }

  const summary = summarize(state);
  const questions = await Promise.all(state.answers.map((a) => questionRepository.byId(a.questionId)));
  const shareText = [
    t("result.shareText", {
      mode: t("quiz.modeName"),
      score: summary.score,
      correct: summary.correct,
      total: summary.total,
    }),
    summary.emojiLine,
  ].join("\n");

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-6">
      <Card className="border-neon-magenta/50 p-6 text-center shadow-glow-magenta md:p-10">
        <p className="font-display text-xs font-semibold tracking-[0.25em] text-neon-cyan uppercase">
          {t("result.title")}
        </p>
        <h1 className="mt-3 font-display text-2xl font-black">{t(`result.rating.${summary.rating}`)}</h1>
        <p
          className="mt-4 font-display text-6xl font-black text-neon-magenta text-glow-magenta"
          data-testid="score"
        >
          {summary.score}
        </p>
        <p className="text-sm text-ink-muted">{t("result.points")}</p>
        <p className="mt-4 font-semibold">
          {t("result.correctCount", { correct: summary.correct, total: summary.total })}
        </p>
        <p className="mt-3 text-xl break-all sm:text-2xl" aria-hidden>
          {summary.emojiLine}
        </p>
        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
          <ShareButton text={shareText} />
          <ButtonLink href="/quiz" variant="secondary" size="lg">
            {t("result.playAgain")}
          </ButtonLink>
        </div>
      </Card>

      <section aria-labelledby="breakdown">
        <h2 id="breakdown" className="mb-3 font-display text-lg font-bold">
          {t("result.breakdown")}
        </h2>
        <ol className="flex flex-col gap-2">
          {state.answers.map((a, i) => {
            const q = questions[i];
            return (
              <li key={a.questionId}>
                <Card className="flex items-start gap-3 p-4">
                  <span
                    aria-hidden
                    className={cn(
                      "mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full text-sm font-bold",
                      a.correct ? "bg-correct/20 text-correct" : "bg-wrong/20 text-wrong",
                    )}
                  >
                    {a.correct ? "✓" : "✗"}
                  </span>
                  <div className="flex-1 text-sm">
                    <p className="font-medium">{q?.prompt}</p>
                    <p className="mt-1 text-ink-muted">
                      {a.timedOut ? `${t("result.timedOut")} · ` : ""}
                      {q ? t("result.correctAnswer", { answer: q.correct }) : null}
                    </p>
                  </div>
                  <span className="font-display text-sm font-bold text-neon-cyan">{a.points}</span>
                </Card>
              </li>
            );
          })}
        </ol>
      </section>
    </div>
  );
}
