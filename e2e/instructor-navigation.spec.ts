import { expect, test } from "@playwright/test";
import { accessibilityProblems } from "./axe";
import { instructorSignedIn } from "./instructor";

const sections = ["Students", "Training", "Results", "Content", "Messages", "Updates", "Overview"];

test("the sidebar opens every section and marks it", async ({ page }) => {
  await instructorSignedIn(page);
  await page.goto("/instructor");
  const nav = page.getByRole("navigation", { name: "Main" });
  for (const label of sections) {
    await nav.getByRole("link", { name: label }).click();
    await expect(page).toHaveURL(label === "Overview" ? "/instructor" : new RegExp(`/instructor/${label.toLowerCase()}`));
    await expect(page.getByRole("heading", { level: 1, name: label })).toBeVisible();
    await expect(nav.locator("[aria-current=page]")).toContainText(label);
    expect(await accessibilityProblems(page)).toEqual([]);
  }
});
