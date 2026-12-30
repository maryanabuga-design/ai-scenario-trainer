import { expect, type Page } from "@playwright/test";

const MORE = " and what to do until the responders arrive";

/** Makes every title next to a tile longer and says what moved: `[]` when only the bottom of the rows did. */
export async function expectTilesAtTheTop(page: Page, { rows }: { rows: number }) {
  await expect.poll(() => page.locator("[data-row-top]").filter({ visible: true }).count()).toBeGreaterThanOrEqual(rows);
  await page.evaluate(() => document.fonts.ready);
  const result = await page.evaluate((more) => {
    const problems: string[] = [];
    let grown = 0;
    for (const tile of document.querySelectorAll<HTMLElement>("[data-row-top]")) {
      const row = tile.parentElement;
      const text = tile.nextElementSibling;
      if (!row || !text || tile.getClientRects().length === 0) continue;
      const end = text.querySelector("[data-row-end]");
      const walker = document.createTreeWalker(text, NodeFilter.SHOW_TEXT);
      let title = walker.nextNode();
      while (title?.parentElement?.classList.contains("sr-only")) title = walker.nextNode();
      if (!title) continue;
      const measure = () => {
        const range = document.createRange();
        range.selectNodeContents(title);
        const line = range.getClientRects()[0];
        const { top, height } = row.getBoundingClientRect();
        const icon = (tile.firstElementChild ?? tile).getBoundingClientRect();
        const mark = end?.getBoundingClientRect();
        return { height, tile: icon.top - top, line: line.top - top, end: mark ? mark.top + mark.height / 2 - line.top - line.height / 2 : 0 };
      };
      const name = title.textContent;
      const before = measure();
      title.textContent += more + more;
      const after = measure();
      title.textContent = name;
      if (after.height > before.height + 1) grown++;
      if (Math.abs(after.tile - before.tile) > 0.1) problems.push(`${name}: the tile moved from ${before.tile} to ${after.tile}`);
      if (after.line > before.line + 0.1) problems.push(`${name}: the title moved down`);
      if (Math.max(Math.abs(before.end), Math.abs(after.end)) > 1.5) problems.push(`${name}: the end is ${before.end} and ${after.end} from the first line`);
    }
    return { problems, grown };
  }, MORE);
  expect(result.problems).toEqual([]);
  expect(result.grown).toBeGreaterThan(0);
}
