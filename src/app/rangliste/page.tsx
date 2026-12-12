import type { Metadata } from "next";
import { PageIntro } from "@/components/layout/page-intro";
import { t } from "@/i18n/translate";

export const metadata: Metadata = { title: t("pages.leaderboard.title") };

export default function Page() {
  return <PageIntro title={t("pages.leaderboard.title")}>{t("pages.leaderboard.text")}</PageIntro>;
}
