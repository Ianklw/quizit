import type { Metadata } from "next";
import { Suspense } from "react";
import { PageIntro } from "@/components/layout/page-intro";
import { ResultView } from "@/components/quiz/result-view";
import { t } from "@/i18n/translate";

export const metadata: Metadata = { title: t("pages.result.title") };

export default function ResultPage() {
  return (
    <Suspense fallback={<PageIntro title={t("result.title")} />}>
      <ResultView />
    </Suspense>
  );
}
