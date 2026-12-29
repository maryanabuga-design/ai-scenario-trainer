import type { Page } from "@playwright/test";

/** Opens the app as an instructor who signed in earlier. `id`: "iryna-koval", or "iryna-koval-invited" with a new group. */
export function instructorSignedIn(page: Page, id = "iryna-koval") {
  return page.addInitScript((instructorId) => {
    if (localStorage.getItem("scenario-trainer.instructor-auth")) return;
    localStorage.setItem("scenario-trainer.instructor-auth", JSON.stringify({ instructorId, pending: null }));
    localStorage.setItem(`scenario-trainer.group.${instructorId}`, JSON.stringify({ welcomed: true, invites: [] }));
  }, id);
}
