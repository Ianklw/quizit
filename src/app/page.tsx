import Link from "next/link";
import { ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { t, type MessageKey } from "@/i18n/translate";

const categories: { slug: string; icon: string; name: MessageKey; text: MessageKey; accent: string }[] = [
  {
    slug: "pixel",
    icon: "🟪",
    name: "categories.pixel.name",
    text: "categories.pixel.text",
    accent: "hover:shadow-glow-magenta",
  },
  {
    slug: "handlung",
    icon: "📜",
    name: "categories.plot.name",
    text: "categories.plot.text",
    accent: "hover:shadow-glow-cyan",
  },
  {
    slug: "fakten",
    icon: "🎬",
    name: "categories.facts.name",
    text: "categories.facts.text",
    accent: "hover:shadow-glow-magenta",
  },
  {
    slug: "soundtrack",
    icon: "🎵",
    name: "categories.soundtrack.name",
    text: "categories.soundtrack.text",
    accent: "hover:shadow-glow-cyan",
  },
];

const modes: { icon: string; name: MessageKey; text: MessageKey }[] = [
  { icon: "🎯", name: "modes.classic.name", text: "modes.classic.text" },
  { icon: "⏱️", name: "modes.timeAttack.name", text: "modes.timeAttack.text" },
  { icon: "💀", name: "modes.survival.name", text: "modes.survival.text" },
  { icon: "👥", name: "modes.multiplayer.name", text: "modes.multiplayer.text" },
];

export default function HomePage() {
  return (
    <div className="flex flex-col gap-10">
      <section aria-labelledby="daily-title">
        <Card className="relative overflow-hidden border-neon-magenta/50 bg-gradient-to-br from-night-700 via-night-800 to-night-900 p-6 shadow-glow-magenta md:p-10">
          <p className="font-display text-xs font-semibold tracking-[0.25em] text-neon-cyan uppercase">
            {t("home.daily.eyebrow")}
          </p>
          <h1 id="daily-title" className="mt-3 font-display text-3xl leading-tight font-black md:text-5xl">
            {t("home.daily.title")}
          </h1>
          <p className="mt-3 max-w-md text-ink-muted">{t("home.daily.text")}</p>
          <div className="mt-6 flex gap-2" aria-hidden>
            {["🟩", "🟨", "🟩", "⬛", "🟩"].map((square, i) => (
              <span key={i} className="text-2xl">
                {square}
              </span>
            ))}
          </div>
          <ButtonLink href="/quiz?modus=daily" size="lg" className="mt-6 w-full sm:w-auto">
            {t("home.daily.cta")}
          </ButtonLink>
        </Card>
      </section>

      <section aria-labelledby="categories-title">
        <h2 id="categories-title" className="mb-4 font-display text-xl font-bold">
          {t("home.categoriesTitle")}
        </h2>
        <ul className="grid grid-cols-2 gap-3 md:grid-cols-4">
          {categories.map((c) => (
            <li key={c.slug}>
              <Link href={`/kategorien#${c.slug}`} className="block h-full">
                <Card className={`h-full transition ${c.accent} hover:border-transparent`}>
                  <span aria-hidden className="text-3xl">
                    {c.icon}
                  </span>
                  <h3 className="mt-3 font-display text-base font-bold">{t(c.name)}</h3>
                  <p className="mt-1 text-sm text-ink-muted">{t(c.text)}</p>
                </Card>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="modes-title">
        <h2 id="modes-title" className="mb-4 font-display text-xl font-bold">
          {t("home.modesTitle")}
        </h2>
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {modes.map((m) => (
            <li key={m.name}>
              <Card className="flex items-center gap-4">
                <span aria-hidden className="text-2xl">
                  {m.icon}
                </span>
                <div>
                  <h3 className="font-display text-sm font-bold">{t(m.name)}</h3>
                  <p className="text-sm text-ink-muted">{t(m.text)}</p>
                </div>
              </Card>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
