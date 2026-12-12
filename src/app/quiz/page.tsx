import type { Metadata } from "next";
import { Suspense } from "react";
import { QuizGame } from "@/components/quiz/quiz-game";
import { t } from "@/i18n/translate";

export const metadata: Metadata = { title: t("pages.quiz.title") };

// Kein Werbeplatz auf dieser Seite (Quiz-Screen bleibt werbefrei).
export default function QuizPage() {
  return (
    <Suspense>
      <QuizGame />
    </Suspense>
  );
}
