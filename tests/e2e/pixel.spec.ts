import { expect, test } from "@playwright/test";

test("Pixel-Reveal wird stufenweise schärfer und ist geschützt", async ({ page }) => {
  test.setTimeout(60_000);
  const stageRequests: string[] = [];
  page.on("request", (r) => r.url().includes("/api/pixel/") && stageRequests.push(r.url()));

  await page.goto("/quiz?kategorie=pixel");
  await page.getByRole("button", { name: "Los geht's" }).click();
  const image = page.getByTestId("pixel-image").last();
  await expect(image).toHaveAttribute("data-stage", "1");
  await expect(page.getByText("Stufe 1 von 5")).toBeVisible();

  // Die URL einer Stufe lässt sich nicht auf eine andere Stufe umschreiben.
  const stage1 = stageRequests.find((u) => /\/1\?s=/.test(u));
  expect(stage1).toBeTruthy();
  const forged = await page.request.get(stage1!.replace(/\/1\?s=/, "/5?s="));
  expect(forged.status()).toBe(404);

  // Ohne Spiel-Cookie gibt es gar nichts.
  const anonymous = await page.request.get(stage1!, { headers: { cookie: "" } });
  expect([403, 404]).toContain(anonymous.status());

  await expect(image).toHaveAttribute("data-stage", "2", { timeout: 6_000 });

  // Nach der Antwort erscheint das scharfe Bild.
  await page.getByRole("list", { name: "Antworten" }).getByRole("button").first().click();
  await expect(page.getByText(/Richtig!|Leider falsch/)).toBeVisible();
  await expect(image).toHaveAttribute("data-stage", "5");
});
