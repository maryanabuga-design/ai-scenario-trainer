import { expect, test } from "@playwright/test";
import { findTopic } from "../lib/content";
import { signedIn } from "./student";
import { expectTilesAtTheTop } from "./tiles";

test.use({ viewport: { width: 390, height: 844 } });

const screens: [path: string, rows: number][] = [
  ["/", 4],
  ["/tasks", 3],
  ["/topics/evacuation", 6],
  ["/scenarios/a-colleague-collapses", 2],
  ["/exams", 1],
  ["/progress", 3],
  ["/profile", 4],
];

for (const [path, rows] of screens) {
  test(`a longer title on ${path} does not move the tile or the chevron`, async ({ page }) => {
    await signedIn(page);
    await page.goto(path);
    await expectTilesAtTheTop(page, { rows });
  });
}

test("a longer course name does not move the picture in Choose a course", async ({ page }) => {
  await signedIn(page);
  await page.goto("/materials");
  await page.getByRole("button", { name: /Fire safety/ }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await expectTilesAtTheTop(page, { rows: 4 });
});

test("the number of a step to put in order stays on the first line of a longer text", async ({ page }) => {
  await signedIn(page);
  await page.goto("/exams/first-aid");
  await page.getByRole("button", { name: "Start topic test" }).click();
  await page.getByRole("dialog").getByRole("button", { name: "Start topic test" }).click();
  const place = (findTopic("first-aid")?.test ?? []).findIndex(({ type }) => type === "order");
  await page.getByRole("button", { name: `Question ${place + 1}, not answered` }).click();
  const [before, after] = await page.locator("[data-step] button").first().evaluate((card) => {
    const [, number, text] = card.children;
    const measure = () => {
      const range = document.createRange();
      range.selectNodeContents(text);
      const line = range.getClientRects()[0];
      const tile = number.getBoundingClientRect();
      const { top, height } = card.getBoundingClientRect();
      return { height, tile: tile.top - top, apart: Math.abs(tile.top + tile.height / 2 - line.top - line.height / 2) };
    };
    text.textContent = "Call for help";
    const short = measure();
    text.textContent = "Call for help and stay on the line until the responders say that you can hang up";
    return [short, measure()];
  });
  expect(before.height).toBe(56);
  expect(after.height).toBeGreaterThan(before.height);
  expect(after.tile).toBeCloseTo(before.tile, 1);
  expect(Math.max(before.apart, after.apart)).toBeLessThan(1);
});
