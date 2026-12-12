import { describe, expect, it } from "vitest";
import { searchMovies } from "./search";

const movies = [
  { titleDe: "Der weisse Hai", title: "Jaws", year: 1975 },
  { titleDe: "Matrix", title: "The Matrix", year: 1999 },
  { titleDe: "Die Mumie", title: "The Mummy", year: 1999 },
  { titleDe: "Matrix", title: "The Matrix", year: 1999 },
];

describe("searchMovies", () => {
  it("findet deutsche und Originaltitel ohne Artikel", () => {
    expect(searchMovies(movies, "jaw").map((m) => m.titleDe)).toEqual(["Der weisse Hai"]);
    expect(searchMovies(movies, "weiss").map((m) => m.titleDe)).toEqual(["Der weisse Hai"]);
    expect(searchMovies(movies, "mat").map((m) => m.titleDe)).toEqual(["Matrix"]);
  });

  it("sucht erst ab 2 Zeichen", () => {
    expect(searchMovies(movies, "m")).toEqual([]);
  });

  it("findet auch Treffer mitten im Titel", () => {
    expect(searchMovies(movies, "mumi").map((m) => m.titleDe)).toEqual(["Die Mumie"]);
    expect(searchMovies(movies, "hai").map((m) => m.titleDe)).toEqual(["Der weisse Hai"]);
  });
});
