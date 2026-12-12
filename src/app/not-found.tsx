import { PageIntro } from "@/components/layout/page-intro";
import { ButtonLink } from "@/components/ui/button";
import { t } from "@/i18n/translate";

export default function NotFound() {
  return (
    <div>
      <PageIntro title={t("pages.notFound.title")}>{t("pages.notFound.text")}</PageIntro>
      <ButtonLink href="/" variant="secondary">
        {t("pages.notFound.back")}
      </ButtonLink>
    </div>
  );
}
