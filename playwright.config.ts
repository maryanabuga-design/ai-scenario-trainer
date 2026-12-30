import { defineConfig, devices } from "@playwright/test";

/** Browser checks of the built app. Run with `npm run test:e2e` while nothing else uses port 3100. */
export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  reporter: "list",
  use: { baseURL: "http://localhost:3100" },
  webServer: {
    command: "npm run build && npm run start -- -p 3100",
    url: "http://localhost:3100",
    reuseExistingServer: true,
    timeout: 240_000,
  },
  projects: [
    { name: "student", testMatch: /\/student-.*\.spec\.ts/, use: { ...devices["iPhone 13"] } },
    {
      name: "instructor",
      testMatch: /\/instructor-.*\.spec\.ts/,
      use: { ...devices["Desktop Chrome"], viewport: { width: 1440, height: 1024 } },
    },
  ],
});
