import type { Page } from "@playwright/test";

/** Opens the app as a student who signed in earlier. */
export function signedIn(page: Page) {
  return page.addInitScript(() => {
    localStorage.setItem("scenario-trainer.auth", JSON.stringify({ studentId: "maryana", pending: null }));
  });
}
