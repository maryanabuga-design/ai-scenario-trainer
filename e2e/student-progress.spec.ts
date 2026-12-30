import { expect, test } from "@playwright/test";
import { demoProgress } from "../lib/demo-progress";
import { emptyProgress } from "../lib/progress";
import { accessibilityProblems } from "./axe";
import { signedIn } from "./student";

test("Progress shows the readiness, the topics and what to practise", async ({ page }) => {
  await signedIn(page);
  await page.goto("/progress");
  await expect(page.getByText("2 of 4 topics done · all courses due 31 Dec")).toBeVisible();
  await expect(page.getByRole("progressbar", { name: "Practice score, pass mark 80%", exact: true })).toHaveAttribute("aria-valuenow", "83");
  await expect(page.getByRole("link", { name: /^Next: practise First aid/ })).toHaveAttribute("href", "/topics/first-aid");
  await expect(page.getByRole("link", { name: /quiz 2 of 5 on first try/ })).toBeVisible();
  expect(await accessibilityProblems(page)).toEqual([]);
  await page.getByRole("link", { name: /A colleague collapses/ }).click();
  await expect(page.getByRole("heading", { level: 1, name: "A colleague collapses" })).toBeVisible();
});

test("Progress is for the chosen course, the readiness for all courses", async ({ page }) => {
  await signedIn(page, { ...demoProgress, courseId: "electrical" });
  await page.goto("/progress");
  await expect(page.getByRole("heading", { name: "By topic in Electrical safety" })).toBeVisible();
  await expect(page.getByRole("link", { name: /^If someone gets a shock/ })).toContainText("Not started");
  await expect(page.getByRole("link", { name: /^Next: practise First aid/ })).toBeVisible();
});

test("Progress with nothing done leads to the first lesson", async ({ page }) => {
  await signedIn(page, emptyProgress);
  await page.goto("/progress");
  await expect(page.getByText("No score yet")).toBeVisible();
  expect(await accessibilityProblems(page)).toEqual([]);
  await expect(page.getByRole("heading", { name: "What to practise next" })).toHaveCount(0);
  await page.getByRole("link", { name: /^Start your first lesson/ }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Responding to an alarm" })).toBeVisible();
});
