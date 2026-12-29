import { expect, test, type Page } from "@playwright/test";
import { accessibilityProblems } from "./axe";
import { instructorSignedIn } from "./instructor";
import { signedIn } from "./student";

test.use({ contextOptions: { reducedMotion: "reduce" } });

const PROFILE = "/instructor/profile";
const account = (page: Page) => page.getByRole("button", { name: /Account menu$/ });
const dialog = (page: Page) => page.getByRole("dialog");
const details = (page: Page) => page.getByRole("region", { name: "Your details" });

test.beforeEach(async ({ page }) => {
  await instructorSignedIn(page);
});

test("the account menu works with the keyboard and leads to the profile", async ({ page }) => {
  await page.goto("/instructor");
  await account(page).focus();
  await page.keyboard.press("Enter");
  const menu = page.getByRole("menu", { name: "Account" });
  await expect(menu.getByText("iryna.koval@example.com")).toBeVisible();
  await expect(menu.getByRole("menuitem", { name: "Profile and settings" })).toBeFocused();
  expect(await accessibilityProblems(page)).toEqual([]);
  await page.keyboard.press("ArrowDown");
  await expect(menu.getByRole("menuitem", { name: "Log out" })).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(menu).toBeHidden();
  await expect(account(page)).toBeFocused();

  await account(page).click();
  await menu.getByRole("menuitem", { name: "Profile and settings" }).click();
  await expect(page).toHaveURL(PROFILE);
  await expect(page.getByRole("heading", { level: 1, name: "Profile and settings" })).toBeVisible();
  await expect(menu).toBeHidden();
  expect(await accessibilityProblems(page)).toEqual([]);
});

test("the group menu shows all groups, and only one can be opened", async ({ page }) => {
  await page.goto("/instructor/students");
  await page.getByRole("button", { name: "Group: Fire safety team" }).click();
  const menu = page.getByRole("menu", { name: "Your groups" });
  await expect(menu.getByRole("menuitemradio")).toHaveCount(3);
  await expect(menu.getByRole("menuitemradio", { name: /^Fire safety team/ })).toBeChecked();
  expect(await accessibilityProblems(page)).toEqual([]);
  await menu.getByRole("menuitemradio", { name: /^Warehouse night shift/ }).click();
  await expect(dialog(page).getByRole("heading", { name: "Warehouse night shift" })).toBeVisible();
  expect(await accessibilityProblems(page)).toEqual([]);
  await dialog(page).getByRole("button", { name: "Stay in Fire safety team" }).click();
  await expect(dialog(page)).toHaveCount(0);

  await page.goto(PROFILE);
  await page.getByRole("button", { name: /^New starters/ }).click();
  await expect(dialog(page).getByText(/starts 6 Jan/)).toBeVisible();
  await page.keyboard.press("Escape");
  await page.getByRole("region", { name: "Your groups" }).getByRole("link", { name: /^Fire safety team/ }).click();
  await expect(page).toHaveURL("/instructor");
});

test("new details are checked, saved and shown to the students", async ({ page, context }) => {
  await page.goto(PROFILE);
  await page.getByRole("button", { name: "Edit details" }).click();
  await dialog(page).getByLabel("First name").fill(" ");
  await dialog(page).getByLabel("Phone (optional)").fill("12");
  await dialog(page).getByRole("button", { name: "Save changes" }).click();
  await expect(dialog(page).getByText("Enter your first name.")).toBeVisible();
  await expect(dialog(page).getByText(/^Enter the full number/)).toBeVisible();
  expect(await accessibilityProblems(page)).toEqual([]);
  await dialog(page).getByLabel("First name").fill("Ira");
  await dialog(page).getByLabel("Phone (optional)").fill("");
  await dialog(page).getByRole("button", { name: "Save changes" }).click();
  await expect(page.getByText("Changes saved")).toBeVisible();
  await page.reload();
  await expect(details(page).getByRole("heading", { name: "Ira Koval" })).toBeVisible();
  await expect(details(page).getByText("Not added")).toBeVisible();
  await expect(account(page)).toHaveAccessibleName("Ira Koval, Instructor. Account menu");

  const phone = await context.newPage();
  await signedIn(phone);
  await phone.goto("/messages");
  await expect(phone.getByRole("heading", { level: 1, name: "Ira Koval" })).toBeVisible();
  await phone.goto("/profile");
  await expect(phone.getByText("Ira Koval")).toBeVisible();
});

test("a photo can be added and removed, and another file is refused", async ({ page }) => {
  await page.goto(PROFILE);
  const file = page.getByLabel("Choose a photo");
  await file.setInputFiles({ name: "notes.txt", mimeType: "text/plain", buffer: Buffer.from("notes") });
  await expect(page.getByText(/^This file can’t be opened/)).toBeVisible();
  await file.setInputFiles("public/images/course-flood-stairs.webp");
  await expect(page.getByText("Photo saved")).toBeVisible();
  await expect(page.getByText(/^This file can’t be opened/)).toBeHidden();
  await page.reload();
  await expect(page.getByRole("button", { name: "Change photo" })).toBeVisible();
  await page.getByRole("button", { name: "Edit details" }).click();
  await dialog(page).getByRole("button", { name: "Remove photo" }).click();
  await dialog(page).getByRole("button", { name: "Save changes" }).click();
  await expect(page.getByRole("button", { name: "Add photo" })).toBeVisible();
});

test("the choice of emails is kept", async ({ page }) => {
  await page.goto(PROFILE);
  const weekly = page.getByRole("switch", { name: "Weekly group summary" });
  await expect(weekly).not.toBeChecked();
  await page.getByText("Weekly group summary").click();
  await expect(weekly).toBeChecked();
  await page.reload();
  await expect(weekly).toBeChecked();
  await expect(page.getByRole("switch", { name: "Your group changes" })).toBeChecked();
});
