import { expect, test, type Page } from "@playwright/test";
import { topics } from "../lib/content";
import { demoNow } from "../lib/demo-date";
import { demoProgress } from "../lib/demo-progress";
import { accessibilityProblems } from "./axe";
import { instructorSignedIn } from "./instructor";
import { signedIn } from "./student";

test.use({ contextOptions: { reducedMotion: "reduce" } });

const filter = (page: Page, name: RegExp) => page.getByRole("group", { name: "Filter students" }).getByRole("button", { name });
const rows = (page: Page) => page.getByRole("table").getByRole("row");

test.beforeEach(async ({ page }) => {
  await instructorSignedIn(page);
  await page.addInitScript(() => localStorage.setItem("scenario-trainer.closed-updates", JSON.stringify(["dario-pell-final-3"])));
});

test("filters, sorts, searches and turns the pages", async ({ page }) => {
  await page.goto("/instructor/students");
  await expect(rows(page)).toHaveCount(11);
  await expect(page.getByText("Showing 1–10 of 26")).toBeVisible();
  expect(await accessibilityProblems(page)).toEqual([]);

  await page.getByRole("button", { name: "Next", exact: true }).click();
  await expect(page.getByText("Showing 11–20 of 26")).toBeVisible();

  await page.getByRole("button", { name: "Student", exact: true }).click();
  await expect(page.getByRole("columnheader", { name: "Student" })).toHaveAttribute("aria-sort", "ascending");

  await filter(page, /^Needs attention/).click();
  await expect(page.getByText(/^Showing 5 of 5/)).toBeVisible();

  await filter(page, /^All/).click();
  await page.getByRole("searchbox", { name: "Search students" }).fill("Greta");
  await expect(page.getByRole("heading", { name: "No students match “Greta”" })).toBeVisible();
  expect(await accessibilityProblems(page)).toEqual([]);
  await page.getByRole("button", { name: "Clear search" }).click();
  await expect(rows(page)).toHaveCount(11);
});

test("sends a message only to the ticked students", async ({ page }) => {
  await page.goto("/instructor/students");
  await page.getByRole("checkbox", { name: "Select all on this page" }).check();
  await expect(page.getByRole("heading", { name: "10 students selected" })).toBeVisible();
  await page.getByRole("checkbox", { name: "Select all on this page" }).uncheck();
  await page.getByRole("checkbox", { name: "Select Dario Pell" }).check();
  await expect(page.getByRole("heading", { name: "1 student selected" })).toBeVisible();
  await page.getByRole("button", { name: "Send message" }).click();
  await expect(page.getByRole("dialog").getByRole("button", { name: "Send to 1 student" })).toBeVisible();
});

test("sends the invites again, once a day", async ({ page }) => {
  await page.goto("/instructor/students");
  await filter(page, /^Not joined/).click();
  await page.getByRole("button", { name: "Resend 3 invites" }).click();
  await expect(page.getByText("Invites sent to 3 students")).toBeVisible();
  await expect(page.getByRole("cell", { name: "Sent today" })).toHaveCount(3);
  await expect(page.getByRole("button", { name: /^Resend/ })).toHaveCount(0);
  expect(await accessibilityProblems(page)).toEqual([]);
});

test("gives one more attempt with an added task, and cancels it", async ({ page }) => {
  await page.goto("/instructor/students");
  await page.getByRole("button", { name: "Dario Pell", exact: true }).click();
  await page.getByRole("link", { name: "Open full profile" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Dario Pell" })).toBeVisible();
  expect(await accessibilityProblems(page)).toEqual([]);

  await page.getByRole("button", { name: "Review and allow" }).click();
  const dialog = page.getByRole("dialog");
  await expect(dialog.getByRole("heading", { name: "Give Dario one more attempt" })).toBeVisible();
  expect(await accessibilityProblems(page)).toEqual([]);

  await dialog.getByRole("button", { name: "Add a task" }).click();
  await dialog.getByRole("button", { name: "All courses" }).click();
  await dialog.getByRole("checkbox", { disabled: false }).last().check();
  expect(await accessibilityProblems(page)).toEqual([]);
  await dialog.getByRole("button", { name: "Add 1 task" }).click();
  await expect(dialog.getByText(/added by you$/)).toBeVisible();

  // not later than 14 days after the training deadline
  await dialog.getByLabel("Deadline for this attempt").fill("2027-01-20");
  await expect(dialog.getByRole("button", { name: "Give the attempt" })).toBeDisabled();
  await dialog.getByLabel("Deadline for this attempt").fill("2027-01-07");
  await dialog.getByRole("button", { name: "Give the attempt" }).click();

  await expect(page.getByText("Dario Pell has one more attempt")).toBeVisible();
  await expect(page.getByText("Extended from 31 Dec")).toBeVisible();
  expect(await accessibilityProblems(page)).toEqual([]);

  await page.reload();
  await page.getByRole("button", { name: "Cancel the extra attempt" }).click();
  await expect(page.getByRole("button", { name: "Review and allow" })).toBeVisible();
  await page.getByRole("button", { name: "Undo" }).click();
  await expect(page.getByRole("region", { name: "Extra attempt" })).toBeVisible();
});

test("shows the answers of a test and of an exam attempt", async ({ page }) => {
  await page.goto("/instructor/students/dario-pell");
  await page.getByRole("link", { name: "Evacuation", exact: true }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Evacuation" })).toBeVisible();
  await expect(page.getByText("Showing 1–10 of 20")).toBeVisible();
  expect(await accessibilityProblems(page)).toEqual([]);

  await page.getByRole("link", { name: "Dario Pell" }).click();
  await page.getByRole("link", { name: "Attempt 2", exact: true }).click();
  await page.getByRole("button", { name: "Wrong 19" }).click();
  await expect(page.getByText("Showing 1–10 of 19")).toBeVisible();
  await expect(page.getByText("Correct answer:")).toHaveCount(10);
});

test("the demo student gets the extra attempt in the student app", async ({ page }) => {
  const day = 24 * 60 * 60 * 1000;
  const passed = { attempts: [{ startedAt: 1, finishedAt: 2, score: { correct: 18, total: 20 } }] };
  const failed = [9, 6, 3].map((days) => ({ startedAt: demoNow() - days * day, finishedAt: demoNow() - days * day + 1, score: { correct: 40, total: 60 } }));
  await signedIn(page, { ...demoProgress, tests: Object.fromEntries(topics.map(({ id }) => [id, passed])), exam: { attempts: failed } });

  await page.goto("/instructor/students/maryana");
  await page.getByRole("button", { name: "Review and allow" }).click();
  await page.getByRole("dialog").getByLabel(/^Note to/).fill("One more try, you can do it.");
  await page.getByRole("button", { name: "Give the attempt" }).click();
  await expect(page.getByRole("region", { name: "Extra attempt" })).toBeVisible();

  await page.goto("/exams/final/extra");
  await expect(page.getByText("One more try, you can do it.")).toBeVisible();
  // the reason is only for instructors
  await expect(page.getByText(/Needs time to revise/)).toHaveCount(0);
});

test("the whole activity opens inside its own box", async ({ page }) => {
  await page.goto("/instructor/students/dario-pell");
  const list = page.getByRole("list", { name: "Activity" });
  const height = () => page.evaluate(() => document.documentElement.scrollHeight);
  await expect(list.getByRole("listitem")).toHaveCount(8);
  const before = await height();
  await page.getByRole("button", { name: "Show all 48" }).click();
  await expect(list.getByRole("listitem")).toHaveCount(48);
  expect(await height()).toBe(before);
  expect(await list.evaluate((box) => box.scrollHeight > box.clientHeight)).toBe(true);
});

test("a student who is not known has no profile", async ({ page }) => {
  await page.goto("/instructor/students/nobody");
  await expect(page.getByRole("heading", { level: 1, name: "We can’t find this page" })).toBeVisible();
});
