import { expect, test, type Page } from "@playwright/test";
import { accessibilityProblems } from "./axe";

const heading = (page: Page, name: string) => page.getByRole("heading", { level: 1, name });

test("sign in: unknown email, wrong code, right code, log out", async ({ page }) => {
  await page.goto("/instructor/students");
  await expect(page).toHaveURL("/instructor/sign-in");
  await expect(heading(page, "Sign in")).toBeVisible();

  const email = page.getByLabel("Work email");
  await email.fill("iryna.koval@exmple.com");
  await page.getByRole("button", { name: "Send code" }).click();
  await expect(page.getByText("If it’s right, ask your admin to add you.")).toBeVisible();
  await expect(email).toBeFocused();
  expect(await accessibilityProblems(page)).toEqual([]);

  await email.fill("iryna.koval@example.com");
  await page.keyboard.press("Enter");
  await expect(heading(page, "Enter the code")).toBeVisible();
  const code = page.getByLabel("6-digit code");
  await expect(code).toBeFocused();
  await code.fill("482917");
  await page.getByRole("button", { name: "Continue" }).click();
  await expect(page.getByText("That code doesn’t match. 2 tries left.")).toBeVisible();
  expect(await accessibilityProblems(page)).toEqual([]);
  await page.getByRole("button", { name: "Send a new code" }).click();
  await code.fill("482913");
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL("/instructor");
  await expect(heading(page, "Overview")).toBeVisible();

  // the student side has its own sign-in
  await page.goto("/profile");
  await expect(page).toHaveURL("/sign-in");
  await page.goto("/instructor");
  await page.getByRole("button", { name: /Account menu$/ }).click();
  await page.getByRole("menuitem", { name: "Log out" }).click();
  await expect(page).toHaveURL("/instructor/sign-in");
});

test("the invite leads through the details to the welcome message", async ({ page }) => {
  await page.goto("/instructor/invite");
  await expect(heading(page, "You’re invited as an instructor")).toBeVisible();
  expect(await accessibilityProblems(page)).toEqual([]);
  await page.getByRole("link", { name: "Accept invite" }).click();
  await expect(heading(page, "Check your details")).toBeVisible();
  await page.getByLabel("First name").fill(" ");
  await page.getByRole("button", { name: "Continue" }).click();
  await expect(page.getByText("Enter your first name.")).toBeVisible();
  expect(await accessibilityProblems(page)).toEqual([]);
  await page.getByLabel("First name").fill("Ira");
  await page.getByRole("button", { name: "Continue" }).click();

  const welcome = page.getByRole("dialog", { name: "Welcome, Ira" });
  await expect(welcome).toBeVisible();
  expect(await accessibilityProblems(page)).toEqual([]);
  await welcome.getByRole("button", { name: "Got it" }).click();
  await expect(welcome).toBeHidden();
  await expect(page.getByRole("button", { name: "Ira Koval, Instructor. Account menu" })).toBeVisible();
  await page.reload();
  await expect(page.getByText("Add your students to start the training")).toBeVisible();
  await expect(welcome).toBeHidden();
});

test("an old invite link leads to Sign in", async ({ page }) => {
  await page.goto("/instructor/invite/expired");
  await expect(heading(page, "This link no longer works")).toBeVisible();
  expect(await accessibilityProblems(page)).toEqual([]);
  await page.getByRole("link", { name: "Sign in" }).click();
  await expect(page).toHaveURL("/instructor/sign-in");
});
