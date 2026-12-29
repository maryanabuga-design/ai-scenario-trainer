import type { Page } from "@playwright/test";
import { demoProgress } from "../lib/demo-progress";

/** Opens the app as the demo student who signed in earlier. What the test changes is kept after a reload. */
export function signedIn(page: Page) {
  return page.addInitScript((progress) => {
    if (localStorage.getItem("scenario-trainer.auth")) return;
    localStorage.setItem("scenario-trainer.auth", JSON.stringify({ studentId: "maryana", pending: null }));
    localStorage.setItem("scenario-trainer.progress.maryana", JSON.stringify({ version: 1, progress }));
  }, demoProgress);
}
