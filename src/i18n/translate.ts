import deCH from "./messages/de-CH.json";
import en from "./messages/en.json";
import { defaultLocale, type Locale } from "./config";

export type Messages = typeof deCH;

type Leaves<T, P extends string = ""> = {
  [K in keyof T & string]: T[K] extends string
    ? `${P}${K}`
    : T[K] extends object
      ? Leaves<T[K], `${P}${K}.`>
      : never;
}[keyof T & string];

/** Alle gültigen Übersetzungsschlüssel, z. B. "home.daily.title". */
export type MessageKey = Leaves<Messages>;

const catalogs: Record<Locale, unknown> = { "de-CH": deCH, en };

function lookup(catalog: unknown, key: string): string | undefined {
  let node: unknown = catalog;
  for (const part of key.split(".")) {
    if (node && typeof node === "object" && part in node) {
      node = (node as Record<string, unknown>)[part];
    } else {
      return undefined;
    }
  }
  return typeof node === "string" ? node : undefined;
}

/**
 * Übersetzt einen Schlüssel. Fehlt der Text in der gewählten Sprache,
 * wird auf Deutsch (de-CH) zurückgefallen. Platzhalter: {name}.
 */
export function translate(locale: Locale, key: MessageKey, vars?: Record<string, string | number>): string {
  const text = lookup(catalogs[locale], key) ?? lookup(catalogs[defaultLocale], key) ?? key;
  if (!vars) return text;
  return text.replace(/\{(\w+)\}/g, (match, name: string) => (name in vars ? String(vars[name]) : match));
}

/** Kurzform mit Standard-Sprache, bis die Sprachwahl in einer späteren Phase kommt. */
export function t(key: MessageKey, vars?: Record<string, string | number>): string {
  return translate(defaultLocale, key, vars);
}
