import type { MessageKey } from "@/i18n/translate";

export type NavItem = { href: string; label: MessageKey; icon: string };

export const navItems: NavItem[] = [
  { href: "/", label: "nav.home", icon: "🎬" },
  { href: "/kategorien", label: "nav.categories", icon: "🎞️" },
  { href: "/rangliste", label: "nav.leaderboard", icon: "🏆" },
  { href: "/multiplayer", label: "nav.multiplayer", icon: "👥" },
  { href: "/profil", label: "nav.profile", icon: "👤" },
];

export function isActive(pathname: string, href: string): boolean {
  return href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);
}
