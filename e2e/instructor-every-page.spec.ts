import { expect, test } from "@playwright/test";
import { checkEveryPage } from "./every-page";
import { instructorSignedIn } from "./instructor";

test.use({ contextOptions: { reducedMotion: "reduce" } });

const FIRST_AID = "to=topic&id=first-aid";

const parts = {
  students: ["", "/students", "/students/dario-pell", "/students/dario-pell/answers?test=final&attempt=1", "/students/maryana", "/profile"],
  training: ["/training", "/training/fire", "/training/hazardous", "/training/topics/first-aid", "/training/lessons/recovery-position", "/training/lessons/recovery-position/edit"],
  results: ["/results", "/results?test=final", "/messages", "/messages?with=group", "/updates", "/updates/check"],
  content: ["/content", "/content?lesson=recovery-position", `/content/upload?${FIRST_AID}`, `/content/upload/check?${FIRST_AID}`, `/content/write?${FIRST_AID}`],
};

for (const width of [1440, 1024]) {
  test.describe(`${width}px wide`, () => {
    test.use({ viewport: { width, height: 768 } });

    for (const [name, paths] of Object.entries(parts)) {
      test(`every page is accessible: ${name}`, async ({ page }) => {
        await instructorSignedIn(page);
        await checkEveryPage(page, paths.map((path) => `/instructor${path}`));
      });
    }

    test("every page is accessible: signed out", async ({ page }) => {
      await checkEveryPage(page, ["/instructor/invite", "/instructor/invite/details", "/instructor/invite/expired", "/instructor/sign-in"]);
    });
  });
}

test("the first Tab stop jumps over the sidebar", async ({ page }) => {
  await instructorSignedIn(page);
  await page.goto("/instructor");
  await expect(page.getByRole("heading", { level: 1, name: "Overview" })).toBeVisible();
  const skip = page.getByRole("link", { name: "Skip to the page" });
  await expect(skip).not.toBeInViewport();
  await page.keyboard.press("Tab");
  await expect(skip).toBeFocused();
  await expect(skip).toBeInViewport();
  await page.keyboard.press("Enter");
  await page.keyboard.press("Tab");
  await expect(page.getByRole("button", { name: "Message students" })).toBeFocused();
});
