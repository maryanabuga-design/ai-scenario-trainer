import { expect, test, type Page } from "@playwright/test";
import { accessibilityProblems } from "./axe";
import { instructorSignedIn } from "./instructor";
import { signedIn } from "./student";

test.use({ contextOptions: { reducedMotion: "reduce" } });

const button = (page: Page, name: string | RegExp) => page.getByRole("button", { name });
const dialog = (page: Page) => page.getByRole("dialog");
const toast = (page: Page, text: string) => expect(page.getByRole("status").filter({ hasText: text })).toBeVisible();

async function choose(page: Page, select: RegExp, option: string) {
  await dialog(page).getByRole("combobox", { name: select }).click();
  await dialog(page).getByRole("option", { name: option }).click();
}

test("goes from the training to a course, a topic and a lesson", async ({ page }) => {
  await instructorSignedIn(page);
  await page.goto("/instructor/training");
  await expect(page.getByText("One deadline for all courses: 31 Dec")).toBeVisible();
  expect(await accessibilityProblems(page)).toEqual([]);
  await page.getByRole("link", { name: "Fire safety", exact: true }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Fire safety" })).toBeVisible();
  expect(await accessibilityProblems(page)).toEqual([]);
  await page.getByRole("link", { name: /Evacuation/ }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Evacuation" })).toBeVisible();
  expect(await accessibilityProblems(page)).toEqual([]);
  await page.getByRole("link", { name: /Responding to an alarm/ }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Responding to an alarm" })).toBeVisible();
  expect(await accessibilityProblems(page)).toEqual([]);
  await button(page, "See as a student").click();
  await expect(dialog(page).getByRole("heading", { name: "Responding to an alarm" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(dialog(page)).toBeHidden();
  await page.getByRole("link", { name: /^Next: Lesson 2/ }).click();
  await expect(page.getByRole("navigation", { name: "Breadcrumb" })).toContainText("Lesson 2");
});

test("students see a new deadline, a new rule and a changed topic list", async ({ page }) => {
  await instructorSignedIn(page);
  await signedIn(page);
  await page.goto("/instructor/training");
  await button(page, "Edit training").click();
  await dialog(page).getByLabel("New deadline").fill("2020-01-01");
  await dialog(page).getByRole("button", { name: "Save changes" }).click();
  await expect(dialog(page).getByText(/^Choose a day from/)).toBeVisible();
  expect(await accessibilityProblems(page)).toEqual([]);
  await dialog(page).getByLabel("New deadline").fill("2027-01-10");
  await dialog(page).getByRole("button", { name: "Save changes" }).click();
  await toast(page, "The deadline is now 10 Jan");
  await expect(page.getByText("One deadline for all courses: 10 Jan")).toBeVisible();

  await button(page, "Edit training").click();
  await dialog(page).getByText("Rules for topic tests and the final exam").click();
  expect(await accessibilityProblems(page)).toEqual([]);
  await choose(page, /Which rule/, "Topic tests: time limit");
  await choose(page, /Change to/, "30 minutes");
  await dialog(page).getByRole("button", { name: "Save changes" }).click();
  await expect(page.getByText("20 questions · 30 min · 80% to pass · 3 attempts, 24 h apart")).toBeVisible();

  await page.goto("/instructor/training/height");
  await button(page, "Edit course").click();
  await choose(page, /What should change/, "Remove a topic");
  await choose(page, /Topic to remove/, "Fall protection");
  expect(await accessibilityProblems(page)).toEqual([]);
  await dialog(page).getByRole("button", { name: "Save changes" }).click();
  await toast(page, "Fall protection is removed from Working at height");
  await expect(page.getByRole("link", { name: /Fall protection/ })).toBeHidden();

  await page.goto("/notifications");
  await expect(page.getByText("Deadline moved")).toBeVisible();
  await expect(page.getByText("Fall protection is no longer part of the course.")).toBeVisible();
  await page.goto("/exams/training");
  await expect(page.getByText(/20 questions · 30 min/)).toBeVisible();
  await expect(page.getByText(/10 Jan/).first()).toBeVisible();

  await page.goto("/instructor/training");
  await button(page, "Demo: undo all changes in the training").click();
  await expect(page.getByText("One deadline for all courses: 31 Dec")).toBeVisible();
});

test("adds a topic without lessons and changes the order", async ({ page }) => {
  await instructorSignedIn(page);
  await page.goto("/instructor/training/fire");
  await button(page, "Edit course").click();
  await dialog(page).getByRole("button", { name: "Save changes" }).click();
  await expect(dialog(page).getByText("Write the name of the topic.")).toBeVisible();
  await dialog(page).getByLabel("New topic").fill("Fire extinguishers");
  await choose(page, /Where in the course/, "After First aid");
  await dialog(page).getByRole("button", { name: "Save changes" }).click();
  await expect(page.getByText("No lessons yet")).toBeVisible();

  await button(page, "Edit course").click();
  await choose(page, /What should change/, "Change the order");
  await dialog(page).getByRole("button", { name: "Move Flood up" }).click();
  expect(await accessibilityProblems(page)).toEqual([]);
  await dialog(page).getByRole("button", { name: "Save changes" }).click();
  await toast(page, "Fire safety has a new order");
  const titles = await page.getByRole("link", { name: /Read lessons/ }).allInnerTexts();
  expect(titles.findIndex((text) => text.includes("Flood"))).toBeLessThan(titles.findIndex((text) => text.includes("First aid")));
});

test("students read the edited lesson", async ({ page }) => {
  await instructorSignedIn(page);
  await signedIn(page);
  await page.goto("/instructor/training/topics/evacuation");
  await page.getByRole("link", { name: /Responding to an alarm/ }).click();
  await page.getByRole("link", { name: "Edit lesson" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Edit lesson" })).toBeVisible();
  expect(await accessibilityProblems(page)).toEqual([]);
  await page.getByLabel("Title").fill("When the alarm starts");
  await button(page, "Reorder section 1").press("Space");
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("Space");
  await button(page, "Add a section").click();
  await button(page, "Save changes").click();
  await expect(page.getByText("Write a heading.")).toBeVisible();
  await page.getByLabel("Heading").fill("Close the doors");
  await page.getByLabel("Text", { exact: true }).fill("Close every door behind you.");
  await button(page, "Preview as a student").click();
  await expect(dialog(page).getByRole("heading", { name: "Close the doors" })).toBeVisible();
  await page.keyboard.press("Escape");
  await button(page, "Save changes").click();
  await toast(page, "Lesson saved");
  await button(page, "See the lesson").click();
  await expect(page.getByRole("heading", { level: 1, name: "When the alarm starts" })).toBeVisible();
  const lessonId = page.url().split("/").at(-1);
  await page.goto(`/lessons/${lessonId}`);
  await expect(page.getByRole("heading", { level: 1, name: "When the alarm starts" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Close the doors" })).toBeVisible();
});

test("reminds everyone who is stuck and keeps the automatic reminders", async ({ page }) => {
  await instructorSignedIn(page);
  await page.goto("/instructor/training/topics/evacuation");
  await button(page, /^Send reminder to/).click();
  await toast(page, "Reminder sent to");
  await page.goto("/instructor/training");
  await page.getByText("Invite not accepted").click();
  await page.reload();
  await expect(page.getByRole("switch", { name: /Invite not accepted/ })).toBeChecked();
});

test("works for a new instructor with an empty group", async ({ page }) => {
  await instructorSignedIn(page, "iryna-koval-invited");
  await page.goto("/instructor/training");
  await expect(page.getByText("0 of 0").first()).toBeVisible();
  await page.goto("/instructor/training/topics/flood");
  await expect(page.getByText("Nobody is stuck in this topic.")).toBeVisible();
  expect(await accessibilityProblems(page)).toEqual([]);
});
