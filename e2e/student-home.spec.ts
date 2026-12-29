import { expect, test } from "@playwright/test";
import { accessibilityProblems } from "./axe";
import { signedIn } from "./student";

test.beforeEach(({ page }) => signedIn(page));

test("Home shows the next task, and changing the course changes the whole app", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Up next in Fire safety" })).toBeVisible();
  await expect(page.getByText("Finish the scenario: Evacuating a crowded hall")).toBeVisible();
  await page.getByRole("button", { name: "Change course" }).click();
  const sheet = page.getByRole("dialog", { name: "Choose a course" });
  await expect(sheet).toBeVisible();
  expect(await accessibilityProblems(page)).toEqual([]);

  await sheet.getByRole("button", { name: /Electrical safety/ }).click();
  await expect(sheet).toBeHidden();
  await expect(page.getByRole("status")).toContainText("Switched to Electrical safety");
  await expect(page.getByText("Lesson 2 of 4: Keeping a safe distance from panels")).toBeVisible();
  expect(await accessibilityProblems(page)).toEqual([]);

  await page.getByRole("link", { name: "Materials", exact: true }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Materials" })).toBeVisible();
  await expect(page.getByText("Electrical safety", { exact: true }).filter({ visible: true })).toBeVisible();
  await page.getByRole("link", { name: "Home", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Up next in Electrical safety" })).toBeVisible();
  await expect(page.getByText("Switched to Electrical safety")).toBeHidden();
  await page.getByRole("link", { name: "Materials", exact: true }).click();
  await page.reload();
  await expect(page.getByText("Electrical safety", { exact: true }).filter({ visible: true })).toBeVisible();
});

test("Your tasks lists what is in progress and what is ready", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: /2 more tasks in Fire safety/ }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Your tasks" })).toBeVisible();
  await expect(page.getByRole("region", { name: "In progress" }).getByRole("link")).toHaveCount(1);
  await expect(page.getByRole("region", { name: "Ready for you" }).getByRole("link")).toHaveCount(2);
  await expect(page.getByText("2 weeks left")).toBeVisible();
  await expect(page.getByRole("navigation").locator("[aria-current=page]")).toHaveText("Home");
  expect(await accessibilityProblems(page)).toEqual([]);
});

test("a reply to the instructor is sent and kept", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: "Messages, 1 unread" }).click();
  await expect(page.getByText("Only Iryna sees your reply.")).toBeVisible();
  await expect(page.getByRole("button", { name: "Send" })).toBeDisabled();
  expect(await accessibilityProblems(page)).toEqual([]);
  await page.getByLabel("Reply to Iryna").fill("Will do, thanks! Can I take it tomorrow?");
  await page.getByRole("button", { name: "Send" }).click();
  await expect(page.getByLabel("Reply to Iryna")).toHaveValue("");
  await expect(page.getByLabel("Reply to Iryna")).toBeFocused();
  expect(await accessibilityProblems(page)).toEqual([]);
  await page.reload();
  await expect(page.getByText("Will do, thanks! Can I take it tomorrow?")).toBeVisible();
  await page.getByRole("link", { name: "Back to Home" }).click();
  await expect(page.getByRole("link", { name: "Messages", exact: true })).toBeVisible();
});

test("new notifications are marked until they are opened", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: "Notifications, 2 unread" }).click();
  await expect(page.getByRole("region", { name: "New" }).getByRole("link")).toHaveCount(2);
  expect(await accessibilityProblems(page)).toEqual([]);
  await page.getByRole("link", { name: "Back to Home" }).click();
  await expect(page.getByRole("link", { name: "Notifications", exact: true })).toBeVisible();
  await page.getByRole("link", { name: "Notifications", exact: true }).click();
  await expect(page.getByRole("region", { name: "Earlier" })).toBeVisible();
  await expect(page.getByRole("region", { name: "New" })).toBeHidden();
});
