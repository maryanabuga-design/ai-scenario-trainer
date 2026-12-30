import { expect, test, type Page } from "@playwright/test";
import { finalExam, findTopic, topics, type Question } from "../lib/content";
import { demoNow } from "../lib/demo-date";
import { demoProgress } from "../lib/demo-progress";
import type { Attempt, StudentProgress } from "../lib/progress";
import { accessibilityProblems } from "./axe";
import { signedIn } from "./student";

const DAY = 24 * 60 * 60 * 1000;
const visible = (page: Page, text: string) => page.getByText(text, { exact: true }).filter({ visible: true });

/** Every topic test is passed, so the final exam is open. */
const examReady: StudentProgress = {
  ...demoProgress,
  tests: Object.fromEntries(
    topics.map(({ id }) => [id, { attempts: [{ startedAt: 1, finishedAt: 2, score: { correct: 18, total: 20 } }] }]),
  ),
};

const examAttempt = (daysAgo: number, correct: number): Attempt => {
  const startedAt = demoNow() - daysAgo * DAY;
  return {
    startedAt,
    finishedAt: startedAt + 1000,
    score: { correct, total: 60 },
    answers: Object.fromEntries(finalExam.questions.map(({ id, correct: right }, index) => [id, index < 60 - correct ? [] : right])),
  };
};

async function answer(page: Page, { type, options, correct }: Question) {
  if (type === "order") return;
  for (const id of correct) {
    const text = options.find((option) => option.id === id)?.text ?? "";
    await page.locator("fieldset label").filter({ hasText: text }).first().click();
  }
}

test("Exams shows the path, the training and how it works", async ({ page }) => {
  await signedIn(page);
  await page.goto("/exams");
  await expect(page.getByText("3 of 14 topic tests passed · then one final exam")).toBeVisible();
  await expect(page.getByText("Opens when you’ve read all Flood lessons")).toBeVisible();
  expect(await accessibilityProblems(page)).toEqual([]);
  await page.getByRole("link", { name: "View details" }).click();
  await expect(page.getByText("4 courses, 14 topics, about 8 h 10 min with tests.")).toBeVisible();
  expect(await accessibilityProblems(page)).toEqual([]);
  await page.goto("/exams/how-it-works");
  await expect(page.getByRole("heading", { name: "Show what you know" })).toBeVisible();
  expect(await accessibilityProblems(page)).toEqual([]);
});

test("a topic test from the start to the review", async ({ page }) => {
  await signedIn(page);
  await page.goto("/exams");
  await page.getByRole("link", { name: "Start topic test" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "First aid" })).toBeVisible();
  expect(await accessibilityProblems(page)).toEqual([]);
  await page.getByRole("button", { name: "Start topic test" }).click();
  const start = page.getByRole("dialog", { name: "Start attempt 1 of 3?" });
  expect(await accessibilityProblems(page)).toEqual([]);
  await start.getByRole("button", { name: "Start topic test" }).click();

  const questions = findTopic("first-aid")?.test ?? [];
  await expect(page.getByRole("timer")).toBeVisible();
  for (const [index, question] of questions.entries()) {
    await expect(visible(page, `Question ${index + 1} of 20`)).toBeVisible();
    if (index === 1) {
      expect(await accessibilityProblems(page)).toEqual([]);
      // the answers survive a reload, and the test goes on with the next question
      await page.reload();
      await expect(visible(page, "Question 2 of 20")).toBeVisible();
      await expect(visible(page, "1 answered")).toBeVisible();
    }
    // question 14 is left out at first
    if (index !== 13) await answer(page, question);
    await page.getByRole("button", { name: "Next", exact: true }).click();
  }
  // after the last question the test goes back to the one without an answer
  await expect(visible(page, "Question 14 of 20")).toBeVisible();
  await expect(page.getByRole("button", { name: "Next", exact: true })).toBeDisabled();
  await expect(page.getByText("This is the last question without an answer. Answer it to submit the topic test.")).toBeVisible();
  expect(await accessibilityProblems(page)).toEqual([]);
  // a wrong answer: this question is the one to review
  const { options, correct } = questions[13];
  await page.locator("fieldset label").filter({ hasText: options.find(({ id }) => !correct.includes(id))?.text }).first().click();
  await expect(page.getByRole("button", { name: "Submit test" })).toBeEnabled();
  // every question has the button now
  await page.getByRole("button", { name: "Question 3, answered" }).click();
  await page.getByRole("button", { name: "Submit test" }).click();
  const submit = page.getByRole("dialog", { name: "Submit the topic test?" });
  await expect(submit).toContainText("All 20 questions are answered.");
  expect(await accessibilityProblems(page)).toEqual([]);
  await submit.getByRole("button", { name: "Submit test" }).click();

  await expect(page.getByRole("heading", { name: "Topic test passed" })).toBeVisible();
  // one wrong answer, and the steps were not in the right order
  await expect(visible(page, "90%")).toBeVisible();
  await expect(page.getByText("Next: Flood lessons")).toBeVisible();
  expect(await accessibilityProblems(page)).toEqual([]);
  await page.getByRole("link", { name: "Review answers" }).click();
  await expect(page.getByRole("region", { name: "To review" })).toContainText("Question 14");
  expect(await accessibilityProblems(page)).toEqual([]);
  await page.getByRole("link", { name: "Back to exams" }).click();
  await expect(page.getByText("4 of 14 topic tests passed · then one final exam")).toBeVisible();
});

test("leaving a test uses the attempt", async ({ page }) => {
  await signedIn(page);
  await page.goto("/exams/first-aid");
  await page.getByRole("button", { name: "Start topic test" }).click();
  await page.getByRole("dialog").getByRole("button", { name: "Start topic test" }).click();
  await page.getByRole("button", { name: "Leave the topic test" }).click();
  await expect(page.getByRole("dialog", { name: "Leave the topic test?" })).toContainText(
    "If you leave now, this attempt ends and your answers won’t be saved. It still counts, so you’ll have 2 attempts left.",
  );
  await page.getByRole("button", { name: "Leave and end attempt" }).click();
  await expect(page.getByText(/^Next attempt opens tomorrow, .* 2 attempts left$/)).toBeVisible();

  // the demo can skip the wait, and the used attempt stays used
  await page.getByRole("link", { name: "See details" }).click();
  await expect(page.getByText(/^Next attempt opens tomorrow, [0-9:]+\.$/)).toBeVisible();
  await expect(page.getByRole("button", { name: /24-hour wait/ })).toHaveCount(0);
  await page.goto("/profile");
  await page.getByRole("button", { name: /Skip the 24-hour wait for tests/ }).click();
  await expect(page.getByText("Wait skipped")).toBeVisible();
  expect(await accessibilityProblems(page)).toEqual([]);
  await page.getByRole("button", { name: /Skip the 24-hour wait for tests/ }).click();
  await expect(page.getByText("Nothing to skip")).toBeVisible();
  await page.goto("/exams/first-aid");
  await page.getByRole("button", { name: "Start topic test" }).click();
  await expect(page.getByRole("dialog", { name: "Start attempt 2 of 3?" })).toBeVisible();
});

test("Profile skips the wait of the final exam", async ({ page }) => {
  await signedIn(page, { ...examReady, exam: { attempts: [examAttempt(0, 40)] } });
  await page.goto("/profile");
  await page.getByRole("button", { name: /Skip the 24-hour wait for tests/ }).click();
  await expect(page.getByText("Wait skipped")).toBeVisible();
  await page.goto("/exams/final");
  await page.getByRole("button", { name: "Start final exam" }).click();
  await expect(page.getByRole("dialog", { name: "Start attempt 2 of 3?" })).toBeVisible();
});

test("Profile puts the demo progress back to the start", async ({ page }) => {
  await signedIn(page, { ...examReady, courseId: "height" });
  await page.goto("/profile");
  await page.getByRole("button", { name: /Reset demo progress/ }).click();
  const dialog = page.getByRole("dialog", { name: "Reset demo progress?" });
  expect(await accessibilityProblems(page)).toEqual([]);
  await dialog.getByRole("button", { name: "Cancel" }).click();
  await expect(dialog).toBeHidden();
  await page.getByRole("button", { name: /Reset demo progress/ }).click();
  await dialog.getByRole("button", { name: "Reset progress" }).click();
  await expect(page.getByText("Demo progress reset")).toBeVisible();
  await page.goto("/exams");
  await expect(page.getByText("3 of 14 topic tests passed · then one final exam")).toBeVisible();
  await expect(page.getByRole("button", { name: /Fire safety/ })).toBeVisible();
});

test("when the time is over, the answers so far are sent", async ({ page }) => {
  const [first] = findTopic("first-aid")?.test ?? [];
  const startedAt = demoNow() - 20 * 60_000 + 6000;
  const attempts = [{ startedAt, answers: { [first.id]: first.correct } }];
  await signedIn(page, { ...demoProgress, tests: { ...demoProgress.tests, "first-aid": { attempts } } });
  await page.goto("/exams/first-aid/questions");
  await expect(page.getByRole("timer")).toBeVisible();
  await expect(page.getByRole("heading", { name: "Not passed yet" })).toBeVisible({ timeout: 10_000 });
  await expect(page.getByText("1 of 20 correct · pass mark 80%")).toBeVisible();
});

test("the final exam starts, and passing it gives the certificate", async ({ page }) => {
  await signedIn(page, examReady);
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Up next", exact: true })).toBeVisible();
  await page.getByRole("link", { name: "Start", exact: true }).click();
  await expect(page.getByText("15 questions from each of the 4 courses")).toBeVisible();
  await page.getByRole("button", { name: "Start final exam" }).click();
  await page.getByRole("dialog").getByRole("button", { name: "Start final exam" }).click();
  await expect(visible(page, "Question 1 of 60")).toBeVisible();
  for (const [index, question] of finalExam.questions.entries()) {
    await expect(visible(page, `Question ${index + 1} of 60`)).toBeVisible();
    await answer(page, question);
    if (index < 59) await page.getByRole("button", { name: "Next", exact: true }).click();
  }
  await page.getByRole("button", { name: "Submit exam" }).click();
  const submit = page.getByRole("dialog", { name: "Submit the exam?" });
  await expect(submit).toContainText("All 60 questions are answered.");
  await submit.getByRole("button", { name: "Submit exam" }).click();
  await expect(page.getByRole("heading", { name: "Training complete" })).toBeVisible();
  await page.getByRole("link", { name: "View certificate" }).click();
  await expect(page.getByRole("heading", { name: "Maryana Buga" })).toBeVisible();
  await expect(visible(page, "17 Dec 2027")).toBeVisible();
  expect(await accessibilityProblems(page)).toEqual([]);
});

test("after three attempts the instructor can give one more", async ({ page }) => {
  const attempts = [examAttempt(9, 40), examAttempt(6, 43), examAttempt(3, 41)];
  const givenAt = demoNow() - 60_000;
  const extra = { note: "Do the collapse scenario again.", givenAt, tasks: [{ kind: "scenario" as const, id: "a-colleague-collapses" }] };
  await signedIn(page, { ...examReady, exam: { attempts, extra } });
  await page.goto("/exams/final/result");
  await expect(page.getByRole("heading", { name: "No attempts left" })).toBeVisible();
  await expect(visible(page, "72%")).toBeVisible();
  await expect(page.getByRole("region", { name: "Courses to revise" })).toContainText("Fire safety");
  expect(await accessibilityProblems(page)).toEqual([]);

  await page.goto("/");
  await expect(page.getByText("One more attempt from your instructor")).toBeVisible();
  expect(await accessibilityProblems(page)).toEqual([]);
  await page.getByRole("link", { name: "See revision tasks" }).click();
  await expect(visible(page, "0 of 1 done")).toBeVisible();
  expect(await accessibilityProblems(page)).toEqual([]);
  await page.getByRole("link", { name: "Continue revision" }).click();
  await page.getByRole("link", { name: "Start scenario" }).click();
  for (let step = 1; step <= 6; step++) {
    await expect(visible(page, `Step ${step} of 6`)).toBeVisible();
    await page.locator("fieldset label").first().click();
    await page.getByRole("button", { name: "Check answer" }).click();
    if (step < 6) await page.getByRole("button", { name: "Next step" }).click();
  }
  await page.goto("/exams/final/extra");
  await expect(visible(page, "1 of 1 done")).toBeVisible();
  await page.getByRole("button", { name: "Start final exam" }).click();
  await page.getByRole("dialog", { name: "Start your extra attempt?" }).getByRole("button", { name: "Start final exam" }).click();
  await expect(visible(page, "Question 1 of 60")).toBeVisible();
});
