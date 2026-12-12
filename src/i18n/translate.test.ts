import { describe, expect, it } from "vitest";
import deCH from "./messages/de-CH.json";
import { t, translate } from "./translate";

function collectStrings(node: unknown, out: string[] = []): string[] {
  if (typeof node === "string") out.push(node);
  else if (node && typeof node === "object") Object.values(node).forEach((v) => collectStrings(v, out));
  return out;
}

describe("translate", () => {
  it("liefert deutsche Texte", () => {
    expect(t("nav.quickPlay")).toBe("Schnell spielen");
  });

  it("ersetzt Platzhalter", () => {
    expect(t("footer.copyright", { year: 2026 })).toBe("© 2026 Quizit!");
  });

  it("lässt unbekannte Platzhalter stehen", () => {
    expect(t("home.daily.date")).toBe("Challenge vom {date}");
  });

  it("fällt bei fehlender englischer Übersetzung auf Deutsch zurück", () => {
    expect(translate("en", "nav.home")).toBe("Start");
  });
});

describe("Schweizer Schreibweise", () => {
  it("verwendet kein ß", () => {
    const offenders = collectStrings(deCH).filter((s) => s.includes("ß"));
    expect(offenders).toEqual([]);
  });
});
