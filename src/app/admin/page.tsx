import type { Metadata } from "next";
import { PageIntro } from "@/components/layout/page-intro";
import { t } from "@/i18n/translate";

export const metadata: Metadata = { title: t("pages.admin.title") };

export default function Page() {
  return <PageIntro title={t("pages.admin.title")}>{t("pages.admin.text")}</PageIntro>;
}
