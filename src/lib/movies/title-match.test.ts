import { describe, expect, it } from "vitest";
import { levenshtein, normalizeTitle, titleMatches } from "./title-match";

describe("normalizeTitle", () => {
  it("vereinheitlicht Schreibweisen", () => {
    expect(normalizeTitle("Der weiße Hai")).toBe("weisse hai");
    expect(normalizeTitle("Der weisse Hai")).toBe("weisse hai");
    expect(normalizeTitle("Jäger des verlorenen Schatzes")).toBe("jaeger des verlorenen schatzes");
    expect(normalizeTitle("Thelma & Louise")).toBe("thelma und louise");
    expect(normalizeTitle("  The Matrix!! ")).toBe("matrix");
    expect(normalizeTitle("Amélie")).toBe("amelie");
  });
});

describe("levenshtein", () => {
  it("zählt Änderungen", () => {
    expect(levenshtein("matrix", "matrx")).toBe(1);
    expect(levenshtein("abc", "abc")).toBe(0);
    expect(levenshtein("", "abc")).toBe(3);
  });
});

describe("titleMatches", () => {
  const jaws = ["Der weisse Hai", "Jaws"];

  it("akzeptiert deutschen und Originaltitel", () => {
    expect(titleMatches("der weisse hai", jaws)).toBe(true);
    expect(titleMatches("JAWS", jaws)).toBe(true);
    expect(titleMatches("Weisser Hai", jaws)).toBe(true);
  });

  it("verzeiht kleine Tippfehler bei längeren Titeln", () => {
    expect(titleMatches("Interstelar", ["Interstellar"])).toBe(true);
    expect(titleMatches("Jurasic Park", ["Jurassic Park"])).toBe(true);
  });

  it("ist bei kurzen Titeln streng", () => {
    expect(titleMatches("Hex", ["Her"])).toBe(false);
    expect(titleMatches("Her", ["Her"])).toBe(true);
  });

  it("akzeptiert den Titel ohne Untertitel", () => {
    expect(titleMatches("Der Marsianer", ["Der Marsianer – Rettet Mark Watney", "The Martian"])).toBe(true);
    expect(titleMatches("Life of Pi", ["Life of Pi: Schiffbruch mit Tiger"])).toBe(true);
  });

  it("lehnt falsche Filme und leere Eingaben ab", () => {
    expect(titleMatches("Titanic", jaws)).toBe(false);
    expect(titleMatches("   ", jaws)).toBe(false);
    expect(titleMatches("Der", jaws)).toBe(false);
  });
});
