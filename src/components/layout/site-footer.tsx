import Link from "next/link";
import { t } from "@/i18n/translate";

export function SiteFooter({ year }: { year: number }) {
  return (
    <footer className="mt-16 border-t border-night-600/50 pb-24 md:pb-8">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-8 text-sm text-ink-muted">
        <nav aria-label="Rechtliches" className="flex flex-wrap gap-x-6 gap-y-2">
          <Link href="/impressum" className="hover:text-ink">
            {t("footer.imprint")}
          </Link>
          <Link href="/datenschutz" className="hover:text-ink">
            {t("footer.privacy")}
          </Link>
          <Link href="/agb" className="hover:text-ink">
            {t("footer.terms")}
          </Link>
        </nav>
        {/* TODO: offizielles TMDB-Logo gemäss Logo-Richtlinien ergänzen, sobald Filmdaten angebunden sind */}
        <p className="text-xs">{t("footer.tmdbNotice")}</p>
        <p className="text-xs">{t("footer.copyright", { year })}</p>
      </div>
    </footer>
  );
}
