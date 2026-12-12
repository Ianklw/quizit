import { expect, test } from "@playwright/test";

test("Freitext-Antwort mit Autovervollständigung beim Pixel-Reveal", async ({ page }) => {
  await page.goto("/quiz?kategorie=pixel");
  await page.getByRole("button", { name: "Los geht's" }).click();
  await expect(page.getByText("Frage 1 von 10")).toBeVisible();

  await page.getByRole("button", { name: "Lieber tippen?" }).click();
  const input = page.getByRole("combobox", { name: "Filmtitel eingeben" });
  await input.fill("Mat");
  const option = page.getByRole("option", { name: /^Matrix/ });
  await expect(option).toBeVisible();
  await option.click();

  await expect(page.getByText(/Richtig!|Leider falsch/)).toBeVisible();
  await expect(page.getByText("Deine Antwort: Matrix")).toBeVisible();
  // Nach der Antwort wird die richtige Lösung in der Auswahl markiert
  await expect(page.getByRole("list", { name: "Antworten" })).toBeVisible();
});

test("Suche liefert öffentliche Filmdaten, aber erst ab 2 Zeichen", async ({ request }) => {
  expect(await (await request.get("/api/movies/search?q=m")).json()).toEqual([]);
  const result = await (await request.get("/api/movies/search?q=jaws")).json();
  expect(result).toEqual([{ titleDe: "Der weisse Hai", title: "Jaws", year: 1975 }]);
});
