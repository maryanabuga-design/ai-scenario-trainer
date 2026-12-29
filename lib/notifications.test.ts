import { expect, it } from "vitest";
import { demoProgress } from "./demo-progress";
import { notificationsOf } from "./notifications";
import { emptyProgress } from "./progress";

it("lists what happened, newest first", () => {
  const list = notificationsOf(demoProgress);
  expect(list.map(({ title }) => title)).toEqual([
    "Topic test passed",
    "First aid test is open",
    "Calling for help and handover test is open",
    "Topic test passed",
    "Electrical hazards at work test is open",
    "Topic test passed",
    "Evacuation test is open",
    "Your training has started",
  ]);
  expect(list[0].text).toBe("Calling for help and handover: 80%. 2 of 4 topic tests done.");
  expect(list[5].text).toBe("Evacuation: 90%. 1 of 4 topic tests done.");
});

it("tells about a test that is not passed, and nothing before the training starts", () => {
  expect(notificationsOf(emptyProgress)).toEqual([]);
  const attempts = [{ startedAt: 1, finishedAt: 2, score: { correct: 12, total: 20 } }];
  expect(notificationsOf({ ...emptyProgress, tests: { flood: { attempts } } })).toMatchObject([
    { title: "Topic test not passed", text: "Flood: 60%. You need 80%." },
  ]);
});

it("adds what the instructor sent, with its own icon for a message to many", () => {
  const list = notificationsOf(emptyProgress, [
    { title: "Your training: 2 weeks left", text: "Next step: First aid, lesson 2.", at: 1 },
    { title: "Let’s plan your next steps", text: "Reply with a time.", at: 2, toMany: true },
  ]);
  expect(list).toMatchObject([
    { kind: "message", title: "Let’s plan your next steps", text: "Reply with a time. From Iryna Koval, your instructor." },
    { kind: "reminder", title: "Your training: 2 weeks left" },
  ]);
});

it("tells about the last attempt and one more from the instructor", () => {
  const score = { correct: 43, total: 60 };
  const attempts = [1, 2, 3].map((at) => ({ startedAt: at * 10, finishedAt: at * 10 + 1, score }));
  const dueAt = new Date("2026-12-23T18:00:00").getTime();
  const extra = { tasks: [], givenAt: 50, dueAt };
  expect(notificationsOf({ ...emptyProgress, exam: { attempts, extra } })).toMatchObject([
    { title: "One more attempt from your instructor", text: "Final exam: do your revision tasks, then try again by 23 Dec.", href: "/exams/final/extra" },
    { title: "No attempts left", text: "Final exam: best attempt 72%. Your instructor has been told." },
    { title: "Final exam not passed" },
    { title: "Final exam not passed" },
  ]);
});
