import { defineConfig, devices } from "@playwright/test";

const port = Number(process.env.PORT ?? 3000);

export default defineConfig({
  testDir: "tests/e2e",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  use: { baseURL: process.env.BASE_URL ?? `http://localhost:${port}`, trace: "on-first-retry" },
  projects: [
    {
      name: "mobile",
      use: { ...devices["iPhone 13"], browserName: "chromium", viewport: { width: 375, height: 812 } },
    },
    { name: "desktop", use: { ...devices["Desktop Chrome"] } },
  ],
  webServer: process.env.BASE_URL
    ? undefined
    : {
        command: `pnpm start --port ${port}`,
        port,
        reuseExistingServer: !process.env.CI,
        env: {
          QUIZ_INCLUDE_UNVERIFIED: "true",
          QUIZ_SESSION_SECRET: "e2e-test-secret-mindestens-32-zeichen-lang",
        },
      },
});
