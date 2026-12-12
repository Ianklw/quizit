import { expect, test } from "@playwright/test";

const pages = [
  "/",
  "/kategorien",
  "/quiz",
  "/ergebnis",
  "/rangliste",
  "/profil",
  "/multiplayer",
  "/admin",
  "/impressum",
  "/datenschutz",
  "/agb",
];

test.describe("Grundgerüst", () => {
  for (const path of pages) {
    test(`${path} lädt ohne Konsolenfehler`, async ({ page }) => {
      const errors: string[] = [];
      page.on("console", (msg) => msg.type() === "error" && errors.push(msg.text()));
      page.on("pageerror", (err) => errors.push(err.message));
      const response = await page.goto(path);
      expect(response?.status()).toBe(200);
      await expect(page.locator("h1").first()).toBeVisible();
      expect(errors).toEqual([]);
    });
  }

  test("Startseite zeigt Daily Challenge und Schnell spielen", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { name: "5 Fragen. Für alle dieselben." })).toBeVisible();
    await expect(page.getByRole("link", { name: /Schnell spielen/ })).toBeVisible();
    await expect(page.getByRole("link", { name: "Challenge starten" })).toBeVisible();
  });

  test("kein horizontales Scrollen", async ({ page }) => {
    await page.goto("/");
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow).toBeLessThanOrEqual(0);
  });

  test("unbekannte Seite zeigt 404", async ({ page }) => {
    const response = await page.goto("/gibt-es-nicht");
    expect(response?.status()).toBe(404);
    await expect(page.getByRole("heading", { name: "Seite nicht gefunden" })).toBeVisible();
  });
});
