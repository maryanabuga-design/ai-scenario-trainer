import { expect, test, type Page } from "@playwright/test";
import { findLesson, type Question } from "../lib/content";
import { demoProgress } from "../lib/demo-progress";
import { accessibilityProblems } from "./axe";
import { signedIn } from "./student";

test.beforeEach(({ page }) => signedIn(page));

const quiz = findLesson("moving-to-higher-ground")?.quiz ?? [];
const visible = (page: Page, text: string | RegExp) => page.getByText(text).filter({ visible: true });

/** Chooses the right options, or a wrong one, and checks the answer. */
async function answer(page: Page, question: Question, right = true) {
  const { type, options, correct } = question;
  if (type === "order") {
    for (const [place, id] of right ? correct.entries() : []) {
      const steps = page.locator("[data-step]").filter({ visible: true });
      if ((await steps.nth(place).getAttribute("data-step")) === id) continue;
      await steps.and(page.locator(`[data-step="${id}"]`)).getByRole("button").click();
      await steps.nth(place).getByRole("button").click();
    }
  } else {
    const ids = right ? correct : options.filter(({ id }) => !correct.includes(id)).slice(0, 1).map(({ id }) => id);
    for (const id of ids) {
      await page.locator("label").filter({ hasText: options.find((option) => option.id === id)?.text, visible: true }).click();
    }
  }
  await page.getByRole("button", { name: "Check answer" }).click();
}

test("Materials filters the topics and searches all courses", async ({ page }) => {
  await page.goto("/materials");
  await expect(page.getByText("4 topics · 17 lessons")).toBeVisible();
  await expect(page.getByRole("heading", { level: 2 })).toHaveCount(4);
  expect(await accessibilityProblems(page)).toEqual([]);
  await page.getByRole("button", { name: "Done", exact: true }).click();
  await expect(page.getByRole("heading", { level: 2 })).toHaveText(["Evacuation", "Calling for help and handover"]);
  await page.getByRole("button", { name: "Not started" }).click();
  await expect(page.getByText("No topics here yet")).toBeVisible();

  await page.getByRole("searchbox").fill("spill");
  await expect(page.getByRole("region", { name: "Search results" }).getByRole("link").first()).toContainText("Hazardous substances");
  expect(await accessibilityProblems(page)).toEqual([]);
  await page.getByRole("searchbox").fill("zzz");
  await expect(page.getByText("Nothing found for “zzz”")).toBeVisible();
});

test("a lesson is done after its quiz, and a left quiz can be continued", async ({ page }) => {
  await page.goto("/topics/flood");
  await expect(page.getByRole("heading", { name: "Lesson 3 of 7" })).toBeVisible();
  expect(await accessibilityProblems(page)).toEqual([]);
  await page.getByRole("link", { name: "Continue" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Moving to higher ground" })).toBeVisible();
  expect(await accessibilityProblems(page)).toEqual([]);
  await page.getByRole("link", { name: "Take the quiz · 5 questions" }).click();

  await expect(page.getByRole("button", { name: "Check answer" })).toBeDisabled();
  await answer(page, quiz[0], false);
  await expect(page.getByRole("dialog", { name: "Not quite" })).toContainText(quiz[0].why);
  expect(await accessibilityProblems(page)).toEqual([]);
  await page.getByRole("button", { name: "Next question" }).click();
  await expect(visible(page, "Question 2 of 5")).toBeVisible();
  await expect(page.locator("h1:focus")).toContainText(quiz[1].text);

  await page.getByRole("link", { name: "Back to the lesson" }).click();
  await page.getByRole("button", { name: "Take the quiz · 5 questions" }).click();
  await expect(page.getByRole("dialog", { name: "Continue the quiz?" })).toContainText("1 of 5 answered");
  expect(await accessibilityProblems(page)).toEqual([]);
  await page.getByRole("link", { name: "Continue from question 2" }).click();

  for (const [index, question] of quiz.entries()) {
    if (index === 0) continue;
    await expect(visible(page, `Question ${index + 1} of 5`)).toBeVisible();
    expect(await accessibilityProblems(page)).toEqual([]);
    await answer(page, question);
    await expect(page.getByRole("dialog", { name: "That’s right" })).toBeVisible();
    expect(await accessibilityProblems(page)).toEqual([]);
    if (index < quiz.length - 1) await page.getByRole("button", { name: "Next question" }).click();
  }
  await page.getByRole("link", { name: "See your result" }).click();

  await expect(page.getByRole("heading", { name: "Lesson complete" })).toBeVisible();
  await expect(page.getByText("4 of 5", { exact: true })).toBeVisible();
  expect(await accessibilityProblems(page)).toEqual([]);
  await page.getByRole("link", { name: "Review answers" }).click();
  await expect(page.getByRole("region", { name: "To review" }).getByText(quiz[0].text)).toBeVisible();
  await expect(page.getByRole("region", { name: "Correct", exact: true }).locator("details")).toHaveCount(4);
  expect(await accessibilityProblems(page)).toEqual([]);

  await page.goto("/topics/flood");
  await expect(page.getByRole("heading", { name: "Lesson 4 of 7" })).toBeVisible();
  await page.getByRole("link", { name: /Moving to higher ground/ }).click();
  await page.getByRole("link", { name: "Retake the quiz · 5 questions" }).click();
  await expect(page.getByText("Your first try: 4 of 5.")).toBeVisible();
  await expect(visible(page, "Question 1 of 5")).toBeVisible();
});

test("steps can be dragged into order", async ({ page }) => {
  const [first, ...rest] = quiz.filter(({ type }) => type === "order");
  expect(rest).toEqual([]);
  await page.goto("/lessons/moving-to-higher-ground/quiz");
  for (const question of quiz.slice(0, quiz.indexOf(first))) {
    await answer(page, question);
    await page.getByRole("button", { name: "Next question" }).click();
  }
  const steps = page.locator("[data-step]");
  const from = await steps.nth(0).locator("[data-handle]").boundingBox();
  const to = await steps.nth(2).boundingBox();
  if (!from || !to) throw new Error("The steps are not on the screen");
  await page.mouse.move(from.x + 10, from.y + from.height / 2);
  await page.mouse.down();
  await page.mouse.move(from.x + 10, to.y + to.height / 2, { steps: 12 });
  await page.mouse.up();
  await expect(steps.nth(2)).toHaveAttribute("data-step", first.options[0].id);
  await expect(page.getByText("Tap its new place")).toBeHidden();
});

test("a scenario of a passed topic is one link with its state", async ({ page }) => {
  const answers = { "smoke-in-the-corridor-s1": ["a"], "smoke-in-the-corridor-s2": ["a"] };
  const scenarios = {
    "smoke-in-the-corridor": { answers, answeredAt: 1 },
    "headcount-at-the-assembly-point": { firstScore: { correct: 3, total: 4 }, doneAt: 1 },
  };
  await page.addInitScript((saved) => {
    localStorage.setItem("scenario-trainer.progress.maryana", JSON.stringify({ version: 1, progress: saved }));
  }, { ...demoProgress, scenarios });
  await page.goto("/topics/evacuation");
  const practise = page.getByRole("region", { name: "Practise again" });
  await expect(practise.getByRole("button")).toHaveCount(0);
  await expect(practise.getByRole("link")).toHaveCount(3);
  await expect(practise.getByText("Scenario · 6 steps")).toBeVisible();
  await expect(practise.getByText("In progress · step 3 of 5")).toBeVisible();
  await expect(practise.getByText("Done · 3 of 4 correct")).toBeVisible();
  await expect(practise.getByRole("link", { name: "Evacuating a crowded hall, scenario, 6 steps", exact: true })).toBeVisible();
  await expect(practise.getByRole("link", { name: "Headcount at the assembly point, scenario, done, 3 of 4 correct", exact: true })).toBeVisible();
  expect(await accessibilityProblems(page)).toEqual([]);
  await practise.getByRole("link", { name: "Moving through smoke, scenario, in progress, step 3 of 5", exact: true }).click();
  await expect(page).toHaveURL(/\/scenarios\/smoke-in-the-corridor$/);
});

test("a passed topic leads to the next one and an unknown address is not found", async ({ page }) => {
  await page.goto("/topics/evacuation");
  await expect(page.getByRole("heading", { name: "Passed · 90%" })).toBeVisible();
  await expect(page.getByRole("region", { name: "Practise again" }).getByRole("listitem")).toHaveCount(3);
  expect(await accessibilityProblems(page)).toEqual([]);
  await page.getByRole("link", { name: "Go to First aid" }).click();
  await expect(page.getByRole("heading", { name: "Time to practise" })).toBeVisible();
  await page.goto("/lessons/flood-warnings-and-alerts/quiz/result");
  await expect(page.getByRole("heading", { name: "No result yet" })).toBeVisible();
  await page.goto("/topics/nothing");
  await expect(page.getByRole("heading", { level: 1, name: "We can’t find this page" })).toBeVisible();
});
