import { expect, test } from "@playwright/test";
import { findTopic } from "../lib/content";
import { signedIn } from "./student";

// real touches need the Chrome DevTools protocol; the other student checks run in WebKit
test.use({ browserName: "chromium" });

test("a finger drags a step by its handle at once, and scrolls the page anywhere else", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 500 });
  await signedIn(page);
  await page.goto("/exams/first-aid");
  await page.getByRole("button", { name: "Start topic test" }).click();
  await page.getByRole("dialog").getByRole("button", { name: "Start topic test" }).click();
  const questions = findTopic("first-aid")?.test ?? [];
  const place = questions.findIndex(({ type }) => type === "order");
  await page.getByRole("button", { name: `Question ${place + 1}, not answered` }).click();
  const steps = page.locator("[data-step]");
  const ids = questions[place].options.map(({ id }) => id);
  await steps.nth(0).scrollIntoViewIfNeeded();
  const session = await page.context().newCDPSession(page);
  const drag = async (x: number, from: number, to: number) => {
    await session.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x, y: from }] });
    for (let step = 1; step <= 10; step++) {
      await session.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x, y: from + ((to - from) * step) / 10 }] });
    }
    await session.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
  };
  const handle = await steps.nth(0).locator("[data-handle]").boundingBox();
  const second = await steps.nth(1).boundingBox();
  if (!handle || !second) throw new Error("The steps are not on the screen");
  expect(handle.width).toBeGreaterThanOrEqual(44);
  const scrolled = await page.evaluate(() => window.scrollY);
  await drag(handle.x + 40, handle.y + handle.height / 2, second.y + second.height / 2);
  await expect(steps.nth(1)).toHaveAttribute("data-step", ids[0]);
  await expect(steps.nth(0)).toHaveAttribute("data-step", ids[1]);
  expect(await page.evaluate(() => window.scrollY)).toBe(scrolled);
  await expect(page.getByText("Tap its new place")).toBeHidden();

  // on the text the finger does not move a step
  await drag(second.x + 200, second.y + second.height / 2, second.y - 60);
  await expect(steps.nth(0)).toHaveAttribute("data-step", ids[1]);

  // a tap and then a tap on the new place still works
  await steps.nth(0).getByRole("button").tap();
  await expect(page.getByText("Tap its new place")).toBeVisible();
  await steps.nth(1).getByRole("button").tap();
  await expect(steps.nth(1)).toHaveAttribute("data-step", ids[1]);
});
