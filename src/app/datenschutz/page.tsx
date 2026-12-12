import type { Metadata } from "next";
import { PageIntro } from "@/components/layout/page-intro";
import { t } from "@/i18n/translate";

export const metadata: Metadata = { title: t("pages.privacy.title") };

export default function Page() {
  return <PageIntro title={t("pages.privacy.title")}>{t("pages.privacy.text")}</PageIntro>;
}
