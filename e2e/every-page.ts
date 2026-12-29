import { expect, type Page } from "@playwright/test";
import { accessibilityProblems } from "./axe";

/** What every page needs, on top of the rules axe knows. */
async function pageProblems(page: Page) {
  return page.evaluate(async () => {
    const problems: string[] = [];
    const seen = (element: Element) => element.checkVisibility({ visibilityProperty: true });

    const headings = [...document.querySelectorAll("h1")].filter(seen).length;
    if (headings !== 1) problems.push(`${headings} main headings`);

    const sideways = document.documentElement.scrollWidth - window.innerWidth;
    if (sideways > 0) problems.push(`scrolls sideways by ${sideways}px`);

    const texts = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    while (texts.nextNode()) {
      const { parentElement: parent, textContent } = texts.currentNode;
      if (!parent || !textContent?.trim() || parent.closest("script, style") || !seen(parent)) continue;
      if (parseFloat(getComputedStyle(parent).fontSize) < 12) problems.push(`text under 12px: ${textContent}`);
    }

    // a bar that stays on the screen must not hide what has the focus
    for (const control of document.querySelectorAll<HTMLElement>("a[href], button:not(:disabled), input, textarea")) {
      const { width, height } = control.getBoundingClientRect();
      if (!seen(control) || width < 3 || height < 3) continue;
      control.focus();
      // the page scrolls to it, or shows it, in the next frames
      await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
      await Promise.allSettled(control.getAnimations().map(({ finished }) => finished));
      const box = control.getBoundingClientRect();
      const onTop = document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2);
      if (!onTop || !(control.contains(onTop) || onTop.contains(control))) {
        problems.push(`hidden when it has the focus: ${control.getAttribute("aria-label") ?? control.textContent}`);
      }
    }
    return problems;
  });
}

/** Opens the pages one after the other and collects the problems of all of them. */
export async function checkEveryPage(page: Page, paths: string[]) {
  const found: Record<string, string[]> = {};
  const titles: Record<string, string> = {};
  for (const path of paths) {
    await page.goto(path);
    await expect(page.locator("h1").filter({ visible: true }).first()).toBeVisible();
    // the splash on Home covers the page for a moment
    await expect(page.locator(".animate-launch-name")).toHaveCount(0);
    const problems = [...(await accessibilityProblems(page)), ...(await pageProblems(page))];
    if (problems.length) found[path] = problems;
    titles[path] = await page.title();
  }
  expect(found).toEqual({});
  for (const title of Object.values(titles)) expect(title).toMatch(/Scenario Trainer$|Instructor$/);
}
