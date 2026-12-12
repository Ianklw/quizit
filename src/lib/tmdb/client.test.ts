import { describe, expect, it, vi } from "vitest";
import matrix from "./__fixtures__/matrix.json";
import { TmdbClient, toMovieRecord, tmdbImageUrl } from "./client";

describe("TmdbClient", () => {
  it("sendet das Token und prüft die Antwort", async () => {
    const fetchMock = vi.fn(async () => new Response(JSON.stringify(matrix)));
    const client = new TmdbClient("token-123", fetchMock);
    const detail = await client.detail(603);
    expect(detail.original_title).toBe("The Matrix");
    const [url, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toContain("/movie/603?language=de-DE&append_to_response=credits,images");
    expect((init.headers as Record<string, string>).Authorization).toBe("Bearer token-123");
  });

  it("meldet HTTP-Fehler", async () => {
    const client = new TmdbClient("x", async () => new Response("{}", { status: 401 }));
    await expect(client.popular(1)).rejects.toThrow("TMDB 401");
  });

  it("lehnt unerwartete Antworten ab", async () => {
    const client = new TmdbClient("x", async () => new Response(JSON.stringify({ falsch: true })));
    await expect(client.detail(1)).rejects.toThrow();
  });
});

describe("toMovieRecord", () => {
  const client = new TmdbClient("x", async () => new Response(JSON.stringify(matrix)));

  it("übernimmt Titel, Jahr, Besetzung in Reihenfolge und Genres", async () => {
    const record = toMovieRecord(await client.detail(603));
    expect(record).toMatchObject({
      externalId: "603",
      title: "The Matrix",
      titleDe: "Matrix",
      year: 1999,
      genres: ["Action", "Science Fiction"],
    });
    expect(record.cast.map((c) => c.name)).toEqual([
      "Keanu Reeves",
      "Laurence Fishburne",
      "Carrie-Anne Moss",
    ]);
  });

  it("setzt bei mehreren Regisseuren keinen einzelnen Namen (keine halben Fakten)", async () => {
    expect(toMovieRecord(await client.detail(603)).director).toBeNull();
  });

  it("wählt den besten Backdrop ohne Text", async () => {
    expect(toMovieRecord(await client.detail(603)).backdropPath).toBe("/ohne-text-gut.jpg");
  });
});

describe("tmdbImageUrl", () => {
  it("baut die Bild-URL", () => {
    expect(tmdbImageUrl("/a.jpg")).toBe("https://image.tmdb.org/t/p/w1280/a.jpg");
  });
});
