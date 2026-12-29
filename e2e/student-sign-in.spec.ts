import { expect, test, type Page } from "@playwright/test";
import { accessibilityProblems } from "./axe";
import { signedIn } from "./student";

const heading = (page: Page, name: string) => page.getByRole("heading", { level: 1, name });

test("sign in: splash, unknown email, wrong code, right code, log out", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByText("Scenario Trainer")).toBeVisible();
  await expect(page).toHaveURL("/sign-in");
  await expect(heading(page, "Sign in")).toBeVisible();

  const email = page.getByLabel("Email");
  await email.fill("maryana.b@example.com");
  await page.getByRole("button", { name: "Send code" }).click();
  await expect(page.getByText("We couldn’t find this email.")).toBeVisible();
  await expect(email).toBeFocused();
  expect(await accessibilityProblems(page)).toEqual([]);

  await email.fill("maryana@example.com");
  await page.getByRole("button", { name: "Send code" }).click();
  await expect(heading(page, "Enter the code")).toBeVisible();
  expect(await accessibilityProblems(page)).toEqual([]);

  const code = page.getByLabel("6-digit code");
  await expect(code).toBeFocused();
  await code.fill("482917");
  await page.getByRole("button", { name: "Continue" }).click();
  await expect(page.getByText("That code doesn’t match. 2 tries left.")).toBeVisible();
  expect(await accessibilityProblems(page)).toEqual([]);

  await page.getByRole("button", { name: "Send a new code" }).click();
  await expect(code).toHaveValue("");
  await code.fill("482913");
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL("/");
  await expect(heading(page, "What will you practise today?")).toBeVisible();

  await page.getByRole("link", { name: "Your profile" }).click();
  await page.getByRole("button", { name: "Log out" }).click();
  await expect(page).toHaveURL("/sign-in");
});

test("the invite leads through the name check to Home", async ({ page }) => {
  await page.goto("/invite");
  await expect(heading(page, "You’re invited")).toBeVisible();
  expect(await accessibilityProblems(page)).toEqual([]);
  await page.getByRole("link", { name: "Accept invite" }).click();
  await expect(heading(page, "Check your name")).toBeVisible();
  expect(await accessibilityProblems(page)).toEqual([]);

  await page.getByLabel("First name").fill("Marta");
  await page.getByLabel("Last name").fill(" ");
  await page.getByRole("button", { name: "Continue" }).click();
  await expect(page.getByText("Enter your last name.")).toBeVisible();
  await page.getByLabel("Last name").fill("Buga");
  await page.getByRole("button", { name: "Continue" }).click();
  await expect(page.getByText("Getting your training ready…")).toBeVisible();
  expect(await accessibilityProblems(page)).toEqual([]);
  await expect(page).toHaveURL("/");
  await expect(heading(page, "What will you practise today?")).toBeVisible();
  await expect(page.getByText("Hi, Marta")).toBeVisible();
  await expect(page.getByText("Your first lesson: Responding to an alarm")).toBeVisible();
  expect(await accessibilityProblems(page)).toEqual([]);
});

test("an old invite link and a move to a new team", async ({ page }) => {
  await page.goto("/invite/expired");
  await expect(heading(page, "This link no longer works")).toBeVisible();
  expect(await accessibilityProblems(page)).toEqual([]);
  await page.getByRole("link", { name: "Sign in" }).click();
  await expect(page).toHaveURL("/sign-in");

  await page.goto("/moved");
  await expect(heading(page, "You’ve moved to a new team")).toBeVisible();
  expect(await accessibilityProblems(page)).toEqual([]);
  await page.getByRole("button", { name: "Open my training" }).click();
  await expect(page).toHaveURL("/");
});

test("pages open only after signing in", async ({ page }) => {
  await page.goto("/progress");
  await expect(page).toHaveURL("/sign-in");
  await page.goto("/sign-in/code");
  await expect(page).toHaveURL("/sign-in");
});

test("a signed-in student sees the splash open into Home", async ({ page }) => {
  await signedIn(page);
  await page.goto("/");
  await page.getByRole("link", { name: "Materials" }).click();
  await expect(page).toHaveURL("/materials");
  await page.goto("/sign-in");
  await expect(page).toHaveURL("/");
});
