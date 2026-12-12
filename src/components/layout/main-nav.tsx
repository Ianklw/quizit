"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { t } from "@/i18n/translate";
import { cn } from "@/lib/utils";
import { isActive, navItems } from "./nav-items";

/** Desktop: Links im Header. */
export function DesktopNav() {
  const pathname = usePathname();
  return (
    <nav aria-label={t("nav.mainNav")} className="hidden md:block">
      <ul className="flex items-center gap-1">
        {navItems.slice(1).map((item) => {
          const active = isActive(pathname, item.href);
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "rounded-full px-4 py-2 text-sm font-medium text-ink-muted transition hover:text-ink",
                  active && "bg-night-700 text-ink",
                )}
              >
                {t(item.label)}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

/** Mobile: Tab-Leiste unten, gut mit dem Daumen erreichbar. */
export function MobileTabBar() {
  const pathname = usePathname();
  // Im Quiz-Screen keine Ablenkung und mehr Platz für die Antworten.
  if (pathname === "/quiz") return null;
  return (
    <nav
      aria-label={t("nav.mainNav")}
      className="fixed inset-x-0 bottom-0 z-40 border-t border-night-600/70 bg-night-900/95 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden"
    >
      <ul className="grid grid-cols-5">
        {navItems.map((item) => {
          const active = isActive(pathname, item.href);
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex h-16 flex-col items-center justify-center gap-1 text-[11px] font-medium text-ink-muted",
                  active && "text-neon-cyan",
                )}
              >
                <span aria-hidden className="text-xl leading-none">
                  {item.icon}
                </span>
                {t(item.label)}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
