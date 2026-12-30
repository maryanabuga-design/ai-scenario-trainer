import type { Page } from "@playwright/test";
import { demoProgress } from "../lib/demo-progress";
import type { StudentProgress } from "../lib/progress";

/**
 * Opens the app as the demo student who signed in earlier. `progress` replaces what the student has done.
 * What the test changes is kept after a reload.
 */
export function signedIn(page: Page, progress: StudentProgress = demoProgress) {
  return page.addInitScript((saved) => {
    if (localStorage.getItem("scenario-trainer.auth")) return;
    localStorage.setItem("scenario-trainer.auth", JSON.stringify({ studentId: "maryana", pending: null }));
    localStorage.setItem("scenario-trainer.progress.maryana", JSON.stringify({ version: 1, progress: saved }));
  }, progress);
}
