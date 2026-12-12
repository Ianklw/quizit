import type { Metadata } from "next";
import { PageIntro } from "@/components/layout/page-intro";
import { t } from "@/i18n/translate";

export const metadata: Metadata = { title: t("pages.imprint.title") };

export default function Page() {
  return <PageIntro title={t("pages.imprint.title")}>{t("pages.imprint.text")}</PageIntro>;
}
