import { ButtonLink } from "@/components/ui/button";
import { t } from "@/i18n/translate";
import { Logo } from "./logo";
import { DesktopNav } from "./main-nav";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-night-600/50 bg-night-950/80 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4">
        <Logo />
        <DesktopNav />
        <ButtonLink href="/quiz" size="sm">
          ⚡ {t("nav.quickPlay")}
        </ButtonLink>
      </div>
    </header>
  );
}
