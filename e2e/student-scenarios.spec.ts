import { expect, test, type Page } from "@playwright/test";
import { findScenario } from "../lib/content";
import { accessibilityProblems } from "./axe";
import { signedIn } from "./student";

test.beforeEach(({ page }) => signedIn(page));

const visible = (page: Page, text: string) => page.getByText(text, { exact: true }).filter({ visible: true });

/** Plays from the given step. `mistakes` are the steps to answer wrong. */
async function play(page: Page, scenarioId: string, from: number, mistakes: number[] = []) {
  const steps = findScenario(scenarioId)?.steps ?? [];
  for (const [index, { question }] of steps.entries()) {
    if (index + 1 < from) continue;
    await expect(visible(page, `Step ${index + 1} of ${steps.length}`)).toBeVisible();
    const right = !mistakes.includes(index + 1);
    const option = question.options.find(({ id }) => question.correct.includes(id) === right);
    await page.locator("label").filter({ hasText: option?.text, visible: true }).click();
    await page.getByRole("button", { name: "Check answer" }).click();
    await expect(page.getByRole("dialog", { name: right ? "That’s right" : "Not quite" })).toBeVisible();
    if (index === from - 1) expect(await accessibilityProblems(page)).toEqual([]);
    if (index < steps.length - 1) await page.getByRole("button", { name: "Next step" }).click();
  }
  await page.getByRole("link", { name: "See your result" }).click();
}

test("Scenarios lists the course and explains how they work", async ({ page }) => {
  await page.goto("/scenarios");
  await expect(page.getByText("1 of 6 scenarios done")).toBeVisible();
  await expect(page.getByRole("link", { name: /Evacuating a crowded hall/ })).toContainText("Step 4 of 6");
  expect(await accessibilityProblems(page)).toEqual([]);
  await page.getByRole("link", { name: "How scenarios work" }).click();
  await expect(page.getByRole("heading", { name: "Practise real situations" })).toBeVisible();
  expect(await accessibilityProblems(page)).toEqual([]);
  await page.getByRole("link", { name: "Got it" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Scenarios" })).toBeVisible();
});

test("Home goes on at the exact step, and the result can be reviewed", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: "Continue" }).click();
  await play(page, "evacuating-a-crowded-hall", 4);
  await expect(page.getByRole("heading", { name: "Scenario complete" })).toBeVisible();
  await expect(visible(page, "5 of 6")).toBeVisible();
  await expect(page.getByText("Next in Fire safety: the First aid test")).toBeVisible();
  expect(await accessibilityProblems(page)).toEqual([]);
  await page.getByRole("link", { name: "Review answers" }).click();
  await expect(page.getByRole("region", { name: "To review" })).toContainText("Step 2");
  expect(await accessibilityProblems(page)).toEqual([]);
  await page.getByRole("link", { name: "Next scenario" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Moving through smoke" })).toBeVisible();
});

test("an unfinished scenario asks to continue or start over", async ({ page }) => {
  await page.goto("/scenarios");
  await page.getByRole("link", { name: /Evacuating a crowded hall/ }).click();
  const sheet = page.getByRole("dialog", { name: "Continue where you left off?" });
  await expect(sheet).toContainText("Step 4 of 6");
  expect(await accessibilityProblems(page)).toEqual([]);
  await sheet.getByRole("button", { name: "Start over" }).click();
  await expect(visible(page, "Step 1 of 6")).toBeVisible();
});

test("a scenario that went badly can be tried again, and the first try counts", async ({ page }) => {
  await page.goto("/scenarios/a-colleague-collapses");
  expect(await accessibilityProblems(page)).toEqual([]);
  await page.getByRole("link", { name: "Start scenario" }).click();
  await play(page, "a-colleague-collapses", 1, [1, 2, 3, 4]);
  await expect(page.getByRole("heading", { name: "Not quite there yet" })).toBeVisible();
  expect(await accessibilityProblems(page)).toEqual([]);
  await page.goto("/topics/first-aid");
  await expect(page.getByRole("heading", { name: "Worth another try" })).toBeVisible();
  await page.getByRole("link", { name: "Try the scenario again" }).click();
  await page.getByRole("link", { name: "Play this scenario again" }).click();
  await play(page, "a-colleague-collapses", 1);
  await expect(page.getByText("Practice only")).toBeVisible();
  await page.goto("/scenarios");
  await expect(page.getByRole("link", { name: /A colleague collapses/ })).toContainText("Done · 2 of 6 correct");
  await page.goto("/topics/first-aid");
  await expect(page.getByRole("heading", { name: "Ready for the test" })).toBeVisible();
});
