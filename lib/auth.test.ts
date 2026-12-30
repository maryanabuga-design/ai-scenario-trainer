import { beforeEach, expect, it, vi } from "vitest";
import { findLesson, findScenario, findTopic } from "./content";
import { demoNow } from "./demo-date";
import { demoProgress } from "./demo-progress";
import { emptyProgress, topicsPassed, topicTestStatus } from "./progress";

const saved = new Map<string, string>();

beforeEach(() => {
  saved.clear();
  vi.useRealTimers();
  vi.stubGlobal("window", {
    localStorage: {
      getItem: (key: string) => saved.get(key) ?? null,
      setItem: (key: string, value: string) => saved.set(key, value),
      removeItem: (key: string) => saved.delete(key),
    },
  });
});

/** Fresh modules, as after a page reload. */
const reload = async () => {
  vi.resetModules();
  return { ...(await import("./auth")), ...(await import("./progress-store")) };
};

const savedAuth = () => JSON.parse(saved.get("scenario-trainer.auth") ?? "null");

it("sends a code only to the demo student", async () => {
  const { sendCode } = await reload();
  expect(sendCode("maryana@")).toBe("invalid");
  expect(sendCode("maryana.b@example.com")).toBe("notFound");
  expect(savedAuth()).toBeNull();
  expect(sendCode("  Maryana@Example.com ")).toBe("sent");
});

it("signs in with the right code and keeps the progress on the next sign-in", async () => {
  const { sendCode, checkCode, logOut, readProgress, updateProgress } = await reload();
  sendCode("maryana@example.com");
  expect(checkCode("482913")).toBe("signedIn");
  expect(savedAuth()).toEqual({ studentId: "maryana", pending: null });
  expect(readProgress("maryana")).toEqual(demoProgress);
  updateProgress("maryana", (progress) => ({ ...progress, courseId: "height" }));
  logOut();
  expect(savedAuth()).toBeNull();
  sendCode("maryana@example.com");
  checkCode("482913");
  expect(readProgress("maryana").courseId).toBe("height");
});

it("needs a new code after three wrong tries", async () => {
  const { sendCode, checkCode } = await reload();
  sendCode("maryana@example.com");
  for (const left of [2, 1, 0]) {
    expect(checkCode("482917")).toBe("wrong");
    expect(savedAuth().pending.triesLeft).toBe(left);
  }
  expect(checkCode("482913")).toBe("wrong");
  sendCode("maryana@example.com");
  expect(checkCode("482913")).toBe("signedIn");
});

it("needs a new code after 10 minutes", async () => {
  vi.useFakeTimers();
  const { sendCode, checkCode } = await reload();
  sendCode("maryana@example.com");
  vi.advanceTimersByTime(10 * 60_000 + 1);
  expect(checkCode("482913")).toBe("expired");
});

it("starts the training from the beginning after an invite", async () => {
  const { acceptInvite, readProgress } = await reload();
  acceptInvite({ firstName: "Maryana", lastName: "Buga" });
  expect(savedAuth().studentId).toBe("maryana-invited");
  expect(readProgress("maryana-invited")).toEqual({ ...emptyProgress, joinedAt: expect.any(Number) });
});

it("has demo progress that fits the content and the demo date", async () => {
  const { cleanProgress } = await reload();
  // nothing is dropped: every id exists
  expect(cleanProgress({ version: 1, progress: demoProgress })).toEqual(demoProgress);
  for (const [id, { quiz }] of Object.entries(demoProgress.lessons)) {
    expect(quiz?.firstScore?.total, id).toBe(findLesson(id)?.quizLength);
  }
  for (const [id, { firstScore }] of Object.entries(demoProgress.scenarios)) {
    if (firstScore) expect(firstScore.total, id).toBe(findScenario(id)?.stepCount);
  }
  const hall = findScenario("evacuating-a-crowded-hall");
  const stepIds = hall?.steps.map((step) => step.question.id) ?? [];
  expect(Object.keys(demoProgress.scenarios["evacuating-a-crowded-hall"].answers ?? {})).toEqual(stepIds.slice(0, 3));
  expect(topicsPassed(demoProgress, "fire")).toEqual({ passed: 2, total: 4 });
  expect(topicsPassed(demoProgress)).toEqual({ passed: 3, total: 14 });
  const firstAid = findTopic("first-aid");
  expect(firstAid && topicTestStatus(demoProgress, firstAid, demoNow())).toEqual({ state: "open", attemptsLeft: 3 });
});
