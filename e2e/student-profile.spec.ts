import { expect, test, type Page } from "@playwright/test";
import { demoProgress } from "../lib/demo-progress";
import { topics } from "../lib/content";
import { accessibilityProblems } from "./axe";
import { signedIn } from "./student";

const title = (page: Page, name: string) => page.getByRole("heading", { level: 1, name });

test("Profile leads to the details, awards, settings and help", async ({ page }) => {
  await signedIn(page);
  await page.goto("/profile");
  await expect(page.getByText("Maryana Buga")).toBeVisible();
  await expect(page.getByText("In progress · finish by 31 Dec")).toBeVisible();
  await expect(page.getByRole("link", { name: /^Contact your instructor/ })).toHaveAttribute("href", /^mailto:iryna\.koval@example\.com\?subject=/);
  expect(await accessibilityProblems(page)).toEqual([]);
  await page.getByRole("link", { name: "How exams work" }).click();
  await expect(title(page, "Show what you know")).toBeVisible();
  await page.getByRole("link", { name: "Got it" }).click();
  await expect(title(page, "Profile")).toBeVisible();
});

test("the details are checked, saved and used in the app", async ({ page }) => {
  await signedIn(page);
  await page.goto("/profile/edit");
  expect(await accessibilityProblems(page)).toEqual([]);
  await page.getByLabel("First name").fill("Marta");
  await page.getByLabel("Last name").fill(" ");
  await page.getByLabel("Phone (optional)").fill("12");
  await page.getByRole("button", { name: "Save changes" }).click();
  await expect(page.getByText("Enter your last name.")).toBeVisible();
  await expect(page.getByLabel("Last name")).toBeFocused();
  await page.getByLabel("Last name").fill("Buga");
  await page.getByRole("button", { name: "Save changes" }).click();
  await expect(page.getByLabel("Phone (optional)")).toBeFocused();
  expect(await accessibilityProblems(page)).toEqual([]);
  await page.getByLabel("Phone (optional)").fill("+44 20 7946 0000");
  await page.getByRole("button", { name: "Save changes" }).click();
  await expect(page.getByText("Changes saved")).toBeVisible();

  // what is not saved is forgotten
  await page.getByLabel("First name").fill("Nobody");
  await page.getByRole("link", { name: "Back to profile" }).click();
  await expect(page.getByText("Marta Buga")).toBeVisible();
  await page.getByRole("link", { name: "Edit details" }).click();
  await expect(page.getByLabel("First name")).toHaveValue("Marta");
  await expect(page.getByLabel("Phone (optional)")).toHaveValue("+44 20 7946 0000");
});

test("a photo can be added and removed, and a wrong file is refused", async ({ page }) => {
  await signedIn(page);
  await page.goto("/profile/edit");
  const file = page.locator('input[type="file"]');
  await file.setInputFiles({ name: "notes.txt", mimeType: "text/plain", buffer: Buffer.from("not a picture") });
  await expect(page.getByText("This file can’t be opened.")).toBeVisible();
  await file.setInputFiles("public/images/invite-safety-gear.webp");
  await expect(page.getByRole("button", { name: "Change photo" })).toBeVisible();
  await expect(page.getByText("This file can’t be opened.")).toBeHidden();
  await page.getByRole("button", { name: "Save changes" }).click();
  await expect(page.getByText("Changes saved")).toBeVisible();
  await page.goto("/");
  await expect(page.getByRole("link", { name: "Your profile" }).locator("img")).toBeVisible();
  await page.goto("/profile/edit");
  await page.getByRole("button", { name: "Remove photo" }).click();
  await expect(page.getByRole("button", { name: "Add photo" })).toBeVisible();
});

test("notification settings are kept", async ({ page }) => {
  await signedIn(page);
  await page.goto("/profile/notifications");
  const email = page.getByRole("switch", { name: "By email" });
  await expect(email).not.toBeChecked();
  expect(await accessibilityProblems(page)).toEqual([]);
  await page.getByText("By email", { exact: true }).click();
  await expect(email).toBeChecked();
  await page.getByRole("switch", { name: "Deadlines" }).press("Space");
  await page.reload();
  await expect(email).toBeChecked();
  await expect(page.getByRole("switch", { name: "Deadlines" })).not.toBeChecked();
});

test("Awards opens earlier certificates and the one of this training", async ({ page }) => {
  await signedIn(page);
  await page.goto("/profile/awards");
  await expect(page.getByRole("link", { name: /^Workplace safety training/ })).toHaveAttribute("href", "/exams");
  expect(await accessibilityProblems(page)).toEqual([]);
  await expect(page.getByRole("link", { name: "Fire extinguishers" }).getByRole("img", { name: "A red fire extinguisher with a yellow band" })).toBeVisible();
  await expect(page.getByRole("link", { name: "First aid at work" }).getByRole("img", { name: "A hard hat with a rolled certificate and a gold medal" })).toBeVisible();
  await page.getByRole("link", { name: /^Flood readiness/ }).click();
  await expect(page.getByText("This certificate expired on 28 Nov 2026.")).toBeVisible();
  await expect(page.getByRole("article", { name: "Training certificate" })).toContainText("No. ST-2025-0398");
  expect(await accessibilityProblems(page)).toEqual([]);
  await page.getByRole("link", { name: "Back to awards" }).click();
  await expect(title(page, "Awards")).toBeVisible();
});

test("a finished training is the first award", async ({ page }) => {
  const at = new Date(2026, 11, 17, 0, 1).getTime();
  const passed = (total: number) => ({ attempts: [{ startedAt: at, finishedAt: at + 1, score: { correct: total, total } }] });
  const lessons = Object.fromEntries(topics.flatMap((topic) => topic.lessons.map(({ id }) => [id, { readAt: at }])));
  const tests = Object.fromEntries(topics.map(({ id }) => [id, passed(20)]));
  await signedIn(page, { ...demoProgress, lessons, tests, exam: passed(60) });
  await page.goto("/profile/awards");
  await expect(page.getByRole("heading", { name: "In progress" })).toHaveCount(0);
  await page.getByRole("link", { name: /^Workplace safety training/ }).click();
  await expect(page.getByText("You’ve completed the whole training.")).toBeVisible();
  await page.getByRole("link", { name: "Back to awards" }).click();
  await expect(title(page, "Awards")).toBeVisible();
});
