import type { Metadata } from "next";
import { PageIntro } from "@/components/layout/page-intro";
import { t } from "@/i18n/translate";

export const metadata: Metadata = { title: t("pages.result.title") };

export default function Page() {
  return <PageIntro title={t("pages.result.title")}>{t("pages.result.text")}</PageIntro>;
}
