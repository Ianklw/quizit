export const locales = ["de-CH", "en"] as const;
export type Locale = (typeof locales)[number];

/** Standard-Sprache. Englisch ist vorbereitet, aber noch nicht übersetzt. */
export const defaultLocale: Locale = "de-CH";

export function isLocale(value: string): value is Locale {
  return (locales as readonly string[]).includes(value);
}
