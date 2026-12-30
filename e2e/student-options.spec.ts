import { expect, test, type Page } from "@playwright/test";
import { topics, type Question } from "../lib/content";
import { questionsOf } from "../lib/topic-step";
import { signedIn } from "./student";

/** Where the marker and the first line of every option are inside its card. A card below a higher one moves down, that is fine. */
const places = (page: Page, texts: string[]) =>
  page.evaluate((options) => {
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    const found: Record<string, { text: number[]; marker: number[] | null; lines: number }> = {};
    while (walker.nextNode()) {
      const node = walker.currentNode;
      const text = node.textContent?.trim() ?? "";
      if (!options.includes(text) || !node.parentElement?.closest("fieldset, ul")) continue;
      const range = document.createRange();
      range.selectNodeContents(node);
      const lines = [...range.getClientRects()];
      // a page that was left stays in the document, hidden
      if (lines.length === 0) continue;
      const card = node.parentElement.closest("label, li");
      const corner = card?.getBoundingClientRect() ?? { x: 0, y: 0 };
      const marker = card?.querySelector("span[aria-hidden]")?.getBoundingClientRect();
      const at = ({ x, y }: { x: number; y: number }) => [x - corner.x, y - corner.y].map((value) => Math.round(value * 10) / 10);
      found[text] = { text: at(lines[0]), marker: marker ? at(marker) : null, lines: new Set(lines.map(({ top }) => top)).size };
    }
    return found;
  }, texts);

/** Answers everything and measures each question before and after: `right` or the first wrong option. */
async function run(page: Page, questions: Question[], next: string) {
  const seen = new Set<string>();
  for (const [index, { type, options, correct }] of questions.entries()) {
    if (type !== "order") {
      const texts = options.map(({ text }) => text);
      await expect(page.locator("fieldset label").filter({ hasText: texts[0], visible: true }).first()).toBeVisible();
      const before = await places(page, texts);
      expect(Object.keys(before).sort()).toEqual([...new Set(texts)].sort());
      const wrong = options.find(({ id }) => !correct.includes(id));
      await page.locator("fieldset label").filter({ hasText: wrong?.text, visible: true }).first().click();
      expect.soft(await places(page, texts), `${type}, chosen`).toEqual(before);
      await page.getByRole("button", { name: "Check answer" }).click();
      await expect(page.getByText(/^(Correct answer|Your answer)/).filter({ visible: true }).first()).toBeVisible();
      expect.soft(await places(page, texts), `${type}, checked`).toEqual(before);
      for (const { lines } of Object.values(before)) seen.add(`${type} ${lines > 1 ? "two lines" : "one line"}`);
    } else {
      await page.getByRole("button", { name: "Check answer" }).click();
    }
    if (index < questions.length - 1) await page.getByRole("button", { name: next }).click();
  }
  return seen;
}

test.beforeEach(({ page }) => signedIn(page));

const scenario = topics.flatMap(({ scenarios }) => scenarios).find(({ id }) => id === "a-colleague-collapses");

test("the marker and the text of an option stay in place in quizzes", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const seen = new Set<string>();
  for (const id of ["checking-the-route", "moving-to-higher-ground", "recovery-position"]) {
    const lesson = topics.flatMap(({ lessons }) => lessons).find((item) => item.id === id);
    if (!lesson) throw new Error(`No lesson ${id}`);
    await page.goto(`/lessons/${id}/quiz`);
    for (const kind of await run(page, lesson.quiz, "Next question")) seen.add(kind);
  }
  expect([...seen].sort()).toEqual(expect.arrayContaining(["multiple one line", "single one line", "single two lines", "trueFalse one line"]));
});

test("the marker and the text of an option stay in place in a scenario", async ({ page }) => {
  if (!scenario) throw new Error("No scenario");
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(`/scenarios/${scenario.id}/play`);
  expect((await run(page, questionsOf(scenario), "Next step")).size).toBeGreaterThan(0);
});
