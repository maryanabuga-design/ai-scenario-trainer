import { expect, test, type Page } from "@playwright/test";
import { accessibilityProblems } from "./axe";
import { instructorSignedIn } from "./instructor";
import { signedIn } from "./student";

test.use({ contextOptions: { reducedMotion: "reduce" } });

const button = (page: Page, name: string | RegExp) => page.getByRole("dialog").getByRole("button", { name, exact: true });
const option = (page: Page, name: RegExp) => page.getByRole("option", { name });
const to = (page: Page) => page.getByRole("combobox", { name: /^To/ });

test.beforeEach(async ({ page }) => {
  await instructorSignedIn(page);
  await page.goto("/instructor");
  await page.getByRole("button", { name: "Message students" }).click();
});

test("writes to the whole group, and the student gets it", async ({ page }) => {
  await expect(page.getByLabel("Subject")).toHaveValue("Deadline 31 Dec: finish your topic tests");
  expect(await accessibilityProblems(page)).toEqual([]);
  await page.getByLabel("Subject").fill(" ");
  await expect(button(page, "Send to 26 students")).toBeDisabled();
  await page.getByLabel("Subject").fill("Bring your phone on Friday");
  await button(page, "Send to 26 students").click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(page.getByText("Message sent to 26 students")).toBeVisible();

  await signedIn(page);
  await page.goto("/notifications");
  await expect(page.getByRole("link", { name: /Bring your phone on Friday.*From Iryna Koval/ })).toBeVisible();
});

test("chooses a part of the group with the keyboard", async ({ page }) => {
  await to(page).focus();
  await page.keyboard.press("ArrowDown");
  await expect(option(page, /^All students/)).toHaveAttribute("aria-selected", "true");
  expect(await accessibilityProblems(page)).toEqual([]);
  await page.keyboard.press("Escape");
  await expect(page.getByRole("option")).toHaveCount(0);
  await expect(page.getByRole("dialog", { name: "Message students" })).toBeVisible();

  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("Enter");
  await expect(page.getByLabel("Subject")).toHaveValue("Your training is waiting for you");
  await button(page, "Send to 3 students").click();
  await expect(page.getByText("It arrives by email.")).toBeVisible();
});

test("chooses students, changes them and keeps the text", async ({ page }) => {
  await to(page).click();
  await option(page, /^Choose students/).click();
  await expect(page.getByLabel("Search students")).toBeFocused();
  await expect(button(page, "Add students")).toBeDisabled();
  await page.getByRole("checkbox", { name: "Dario Pell" }).check();
  await page.getByLabel("Search students").fill("tom.r");
  await expect(page.getByRole("checkbox")).toHaveCount(1);
  await page.getByRole("checkbox", { name: "Tom Reyes" }).check();
  await expect(page.getByText("2 selected of 26")).toBeVisible();
  expect(await accessibilityProblems(page)).toEqual([]);
  await button(page, "Add 2 students").click();

  await expect(button(page, "Change students")).toBeFocused();
  await expect(page.getByLabel("Subject")).toHaveValue("Let’s plan your next steps");
  await page.getByLabel("Message", { exact: true }).fill("Can we talk today?");
  expect(await accessibilityProblems(page)).toEqual([]);

  // going back changes nothing
  await button(page, "Change students").click();
  await page.getByRole("checkbox", { name: "Sofia Marsh" }).check();
  await button(page, "Back").click();
  await button(page, "Remove Dario Pell").click();
  await expect(button(page, "Send to 1 student")).toBeEnabled();
  // Escape keeps what was written
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: "Message students" }).click();
  await expect(page.getByLabel("Message", { exact: true })).toHaveValue("Can we talk today?");
  await button(page, "Remove Tom Reyes").click();
  await expect(to(page)).toBeFocused();
  await expect(to(page)).toHaveText("Choose who gets it");
  await expect(button(page, "Send")).toBeDisabled();
  await button(page, "Cancel").click();
  await page.getByRole("button", { name: "Message students" }).click();
  await expect(button(page, "Send to 26 students")).toBeEnabled();
});
