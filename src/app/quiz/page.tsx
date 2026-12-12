import type { Metadata } from "next";
import { PageIntro } from "@/components/layout/page-intro";
import { t } from "@/i18n/translate";

export const metadata: Metadata = { title: t("pages.quiz.title") };

export default function Page() {
  return <PageIntro title={t("pages.quiz.title")}>{t("pages.quiz.text")}</PageIntro>;
}
