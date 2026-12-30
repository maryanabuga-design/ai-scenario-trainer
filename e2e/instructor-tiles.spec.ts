import { test } from "@playwright/test";
import { instructorSignedIn } from "./instructor";
import { expectTilesAtTheTop } from "./tiles";

const screens: [path: string, rows: number][] = [
  ["/training", 4],
  ["/training/fire", 4],
  ["/training/topics/first-aid", 5],
  ["/content", 8],
  ["/content/upload/check?to=test&id=first-aid", 2],
  ["/updates/check", 2],
  ["/profile", 3],
];

for (const [path, rows] of screens) {
  test(`a longer title on ${path} does not move the tile or the chevron`, async ({ page }) => {
    await instructorSignedIn(page);
    await page.goto(`/instructor${path}`);
    await expectTilesAtTheTop(page, { rows });
  });
}

test("a longer name does not move the tile or the radio of an option", async ({ page }) => {
  await instructorSignedIn(page);
  await page.goto("/instructor/training");
  await page.getByRole("button", { name: "Edit training" }).click();
  await page.getByRole("dialog").waitFor();
  await expectTilesAtTheTop(page, { rows: 8 });
});
