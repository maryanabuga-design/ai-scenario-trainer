import { expect, test } from "@playwright/test";
import { accessibilityProblems } from "./axe";
import { signedIn } from "./student";

const tabs = [
  { label: "Home", path: "/", title: "What will you practise today?" },
  { label: "Materials", path: "/materials", title: "Materials" },
  { label: "Scenarios", path: "/scenarios", title: "Scenarios" },
  { label: "Exams", path: "/exams", title: "Exams" },
  { label: "Progress", path: "/progress", title: "Progress" },
];

test("the bottom navigation opens every tab and marks it", async ({ page }) => {
  await signedIn(page);
  await page.goto("/");
  const nav = page.getByRole("navigation", { name: "Main" });
  for (const { label, path, title } of [...tabs.slice(1), tabs[0]]) {
    await nav.getByRole("link", { name: label }).click();
    await expect(page).toHaveURL(path);
    await expect(page.getByRole("heading", { level: 1, name: title })).toBeVisible();
    await expect(nav.locator("[aria-current=page]")).toHaveText(label);
    expect(await accessibilityProblems(page)).toEqual([]);
  }
});

test("a sheet keeps the focus and gives it back", async ({ page }) => {
  await page.goto("/screens");
  expect(await accessibilityProblems(page)).toEqual([]);
  const opener = page.getByRole("button", { name: "Open a sheet" });
  await opener.focus();
  await page.keyboard.press("Enter");
  const sheet = page.getByRole("dialog", { name: "Continue the quiz?" });
  await expect(sheet).toBeVisible();
  expect(await accessibilityProblems(page)).toEqual([]);
  await page.keyboard.press("Escape");
  await expect(sheet).toBeHidden();
  await expect(opener).toBeFocused();
});
