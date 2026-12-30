import { test } from "@playwright/test";
import { finalExam, topics } from "../lib/content";
import { demoNow } from "../lib/demo-date";
import { demoProgress } from "../lib/demo-progress";
import type { StudentProgress } from "../lib/progress";
import { checkEveryPage } from "./every-page";
import { signedIn } from "./student";

test.use({ contextOptions: { reducedMotion: "reduce" } });

const LESSON = "/lessons/responding-to-an-alarm";
const SCENARIO = "/scenarios/headcount-at-the-assembly-point";

const parts = {
  tabs: ["/", "/materials", "/scenarios", "/exams", "/progress", "/tasks", "/messages", "/notifications"],
  learning: ["/topics/first-aid", "/topics/ladders", LESSON, `${LESSON}/quiz`, `${LESSON}/quiz/result`, `${LESSON}/quiz/answers`],
  scenarios: [SCENARIO, `${SCENARIO}/play`, `${SCENARIO}/result`, `${SCENARIO}/answers`, "/scenarios/how-it-works"],
  exams: ["/exams/evacuation", "/exams/evacuation/result", "/exams/evacuation/answers", "/exams/first-aid", "/exams/training", "/exams/how-it-works"],
  profile: [
    "/profile",
    "/profile/edit",
    "/profile/notifications",
    "/profile/awards",
    "/profile/awards/first-aid-at-work",
    "/profile/how-exams-work",
    "/profile/how-scenarios-work",
  ],
};

const startedAt = demoNow() - 60 * 60 * 1000;
const certified: StudentProgress = {
  ...demoProgress,
  tests: Object.fromEntries(topics.map(({ id }) => [id, { attempts: [{ startedAt: 1, finishedAt: 2, score: { correct: 18, total: 20 } }] }])),
  exam: {
    attempts: [
      {
        startedAt,
        finishedAt: startedAt + 1000,
        score: { correct: 60, total: 60 },
        answers: Object.fromEntries(finalExam.questions.map(({ id, correct }) => [id, correct])),
      },
    ],
  },
};

const phones = [
  { width: 390, height: 844 },
  // also what a 1280px window shows at 400% zoom
  { width: 320, height: 640 },
];

for (const viewport of phones) {
  test.describe(`${viewport.width}px wide`, () => {
    test.use({ viewport });

    for (const [name, paths] of Object.entries(parts)) {
      test(`every page is accessible: ${name}`, async ({ page }) => {
        await signedIn(page);
        await checkEveryPage(page, paths);
      });
    }

    test("every page is accessible: after the final exam", async ({ page }) => {
      await signedIn(page, certified);
      await checkEveryPage(page, ["/", "/exams", "/progress", "/exams/final", "/exams/final/result", "/exams/final/answers", "/exams/certificate", "/profile/awards/training"]);
    });

    test("every page is accessible: signed out", async ({ page }) => {
      await checkEveryPage(page, ["/invite", "/invite/name", "/invite/expired", "/moved", "/sign-in", "/no-such-page", "/topics/no-such-topic"]);
    });
  });
}
