import { expect, test, type Page } from "@playwright/test";
import { accessibilityProblems } from "./axe";
import { instructorSignedIn } from "./instructor";

test.use({ contextOptions: { reducedMotion: "reduce" } });

const dialog = (page: Page) => page.getByRole("dialog");
const toast = (page: Page, text: string) => expect(page.getByRole("status").filter({ hasText: text })).toBeVisible();

test("shows a topic test, its questions and who got one wrong", async ({ page }) => {
  await instructorSignedIn(page);
  await page.goto("/instructor/results");
  await expect(page.getByRole("link", { name: "Evacuation test" })).toHaveAttribute("aria-current", "page");
  await page.getByRole("link", { name: "First aid test" }).click();
  await expect(page).toHaveURL(/test=first-aid/);
  await expect(page.getByRole("list", { name: "The test in numbers" })).toContainText("No attempts left");
  expect(await accessibilityProblems(page)).toEqual([]);

  const table = page.getByRole("table", { name: "First aid questions, most correct first" });
  await expect(table.getByRole("row")).toHaveCount(7);
  await page.getByRole("button", { name: "Next", exact: true }).click();
  await expect(page.getByText("Showing 7–12 of 20")).toBeVisible();
  await page.getByRole("button", { name: "Change the order: Most correct first" }).click();
  await expect(page.getByText("Showing 1–6 of 20")).toBeVisible();
  await page.getByRole("table", { name: "First aid questions, hardest first" }).getByRole("row").nth(1).getByRole("button").click();
  await expect(dialog(page).getByRole("heading", { name: "How the group answered" })).toBeVisible();
  expect(await accessibilityProblems(page)).toEqual([]);

  // a student opens in front of the question; closing it leads back
  await dialog(page).getByRole("listitem").filter({ hasText: "Chose" }).first().getByRole("button").click();
  await expect(dialog(page).getByRole("heading", { name: "How the group answered" })).toBeHidden();
  await page.keyboard.press("Escape");
  await dialog(page).getByRole("button", { name: /^Remind/ }).click();
  await toast(page, "Reminder sent to");
  await expect(dialog(page)).toBeHidden();
});

test("shows the final exam, who is ready and who is close to passing", async ({ page }) => {
  await instructorSignedIn(page);
  await page.goto("/instructor/results");
  await page.getByRole("link", { name: "Final exam · all courses" }).click();
  await expect(page.getByRole("heading", { name: "Ready, not started · 6" })).toBeVisible();
  expect(await accessibilityProblems(page)).toEqual([]);

  await page.getByRole("button", { name: "See all 6" }).click();
  await expect(dialog(page).getByText(/Ready since/)).toHaveCount(6);
  expect(await accessibilityProblems(page)).toEqual([]);
  await dialog(page).getByRole("button", { name: "Send reminder to 6" }).click();
  await toast(page, "Reminder sent to 6 students");

  await page.getByRole("button", { name: "See students" }).click();
  await expect(dialog(page).getByRole("heading", { name: "Close to passing · 2" })).toBeVisible();
  expect(await accessibilityProblems(page)).toEqual([]);
  await dialog(page).getByRole("button", { name: "Message 2 students" }).click();
  await dialog(page).getByRole("button", { name: "Cancel" }).click();
  await dialog(page).getByRole("button", { name: "Give one more attempt" }).click();
  await dialog(page).getByRole("button", { name: "Give the attempt" }).click();
  await toast(page, "Dario Pell has one more attempt");
  await page.getByRole("button", { name: "See students" }).click();
  await expect(dialog(page).getByText("Has revision tasks")).toBeVisible();
});

test("other pages open the right test", async ({ page }) => {
  await instructorSignedIn(page);
  await page.goto("/instructor/training/topics/flood");
  await page.getByRole("link", { name: "See full results" }).click();
  await expect(page.getByRole("link", { name: "Flood test" })).toHaveAttribute("aria-current", "page");
});

test("says when nobody has taken a test", async ({ page }) => {
  await instructorSignedIn(page, "iryna-koval-invited");
  await page.goto("/instructor/results?test=flood");
  await expect(page.getByRole("heading", { name: "No one has taken the Flood test yet" })).toBeVisible();
  expect(await accessibilityProblems(page)).toEqual([]);
  await page.goto("/instructor/results?test=final");
  await expect(page.getByRole("heading", { name: "No one has taken the final exam yet" })).toBeVisible();
});
