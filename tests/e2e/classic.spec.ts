import { expect, test } from "@playwright/test";

test("eine ganze Klassisch-Runde bis zum Ergebnis", async ({ page }) => {
  test.setTimeout(90_000);
  await page.goto("/quiz");
  await page.getByRole("button", { name: "Los geht's" }).click();

  for (let i = 1; i <= 10; i++) {
    await expect(page.getByText(`Frage ${i} von 10`)).toBeVisible();
    const answers = page.getByRole("list", { name: "Antworten" }).getByRole("button");
    await expect(answers).toHaveCount(4);
    await answers.first().click();
    await expect(page.getByText(/Richtig!|Leider falsch/)).toBeVisible();
  }

  await expect(page).toHaveURL(/\/ergebnis$/);
  await expect(page.getByTestId("score")).toBeVisible();
  await expect(page.getByText(/von 10 richtig/)).toBeVisible();
  await expect(page.getByRole("heading", { name: "Deine Antworten" })).toBeVisible();
});

test("Kategorie-Filter Handlung zeigt nur Handlungsfragen", async ({ page }) => {
  await page.goto("/quiz?kategorie=handlung");
  await expect(page.getByRole("button", { name: "Handlung" })).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("button", { name: "Los geht's" }).click();
  await expect(page.getByText("Frage 1 von 10")).toBeVisible();
  await expect(page.getByRole("heading", { level: 1 })).not.toHaveText(/Regie|Rolle von|In welchem Jahr/);
});

test("Ergebnis ohne gespielte Runde zeigt Hinweis", async ({ page }) => {
  await page.goto("/ergebnis");
  await expect(page.getByText("Noch kein Ergebnis")).toBeVisible();
});
