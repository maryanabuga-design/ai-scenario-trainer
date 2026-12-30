import { describe, expect, it } from "vitest";
import { findTopic, topics } from "./content";
import {
  certificate,
  emptyProgress,
  finalExamStatus,
  lessonsDone,
  topicsPassed,
  topicTestStatus,
  type Attempt,
  type StudentProgress,
  type TestRecord,
  revisionDone,
} from "./progress";

const HOUR = 60 * 60 * 1000;
const start = new Date("2026-12-17T10:00:00").getTime();
const evacuation = findTopic("evacuation")!;
const fail = (startedAt: number): Attempt => ({ startedAt, finishedAt: startedAt + 600_000, score: { correct: 15, total: 20 } });
const pass = (startedAt: number): Attempt => ({ startedAt, finishedAt: startedAt + 600_000, score: { correct: 16, total: 20 } });

function withTest(record: TestRecord, read = evacuation.lessons.length): StudentProgress {
  return {
    ...emptyProgress,
    lessons: Object.fromEntries(evacuation.lessons.slice(0, read).map(({ id }) => [id, { readAt: start }])),
    tests: { evacuation: record },
  };
}

const status = (record: TestRecord, now = start) => topicTestStatus(withTest(record), evacuation, now);

describe("topic test", () => {
  it("opens when all lessons are read", () => {
    expect(topicTestStatus(withTest({ attempts: [] }, 3), evacuation, start)).toEqual({ state: "locked" });
    expect(status({ attempts: [] })).toEqual({ state: "open", attemptsLeft: 3 });
  });

  it("opens the next attempt 24 hours after the last one ended", () => {
    const opensAt = start + 600_000 + 24 * HOUR;
    expect(status({ attempts: [fail(start)] }, opensAt - 1)).toEqual({ state: "waiting", opensAt, attemptsLeft: 2 });
    expect(status({ attempts: [fail(start)] }, opensAt)).toEqual({ state: "open", attemptsLeft: 2 });
  });

  it("ends a running attempt when the time is over", () => {
    const attempts = [{ startedAt: start }];
    const endsAt = start + 20 * 60_000;
    expect(status({ attempts }, endsAt - 1)).toEqual({ state: "inProgress", endsAt });
    expect(status({ attempts }, endsAt)).toMatchObject({ state: "waiting", attemptsLeft: 2 });
  });

  it("counts an attempt that was left as used", () => {
    expect(status({ attempts: [{ startedAt: start, finishedAt: start + 1000 }] }, start + 2000)).toMatchObject({
      state: "waiting",
      attemptsLeft: 2,
    });
  });

  it("stays passed", () => {
    expect(status({ attempts: [fail(start), pass(start + 48 * HOUR)] })).toMatchObject({ state: "passed" });
  });

  it("needs the instructor after 3 attempts", () => {
    const attempts = [fail(start), fail(start), fail(start)];
    const later = start + 72 * HOUR;
    const tasks = [{ kind: "lessons" as const, id: "evacuation" }];
    expect(status({ attempts }, later)).toEqual({ state: "noAttempts" });
    expect(status({ attempts, extra: { tasks, givenAt: later } }, later)).toEqual({
      state: "revision",
      tasksLeft: 1,
    });
    // withTest reads the lessons at `start`
    const extra = { tasks, givenAt: start, opensAt: later };
    expect(status({ attempts, extra }, later - 1)).toMatchObject({ state: "waiting", opensAt: later });
    expect(status({ attempts, extra }, later)).toEqual({ state: "open", attemptsLeft: 1 });
    expect(status({ attempts: [...attempts, fail(later)], extra }, later + 48 * HOUR)).toEqual({ state: "noAttempts" });
  });
});

it("counts revision only after the instructor asked for it", () => {
  const since = start + 100;
  const score = { correct: 1, total: 6 };
  const progress: StudentProgress = {
    ...withTest({ attempts: [] }),
    scenarios: { "a-colleague-collapses": { firstScore: score, doneAt: start, last: { answers: {}, at: start } } },
  };
  const lessons = { kind: "lessons" as const, id: "evacuation" };
  const scenario = { kind: "scenario" as const, id: "a-colleague-collapses" };
  expect(revisionDone(progress, lessons, since)).toEqual({ done: 0, total: 4 });
  expect(revisionDone(progress, scenario, since)).toEqual({ done: 0, total: 1 });
  progress.lessons["checking-the-route"].rereadAt = since;
  progress.scenarios["a-colleague-collapses"].last = { answers: {}, at: since };
  expect(revisionDone(progress, lessons, since)).toEqual({ done: 1, total: 4 });
  expect(revisionDone(progress, scenario, since)).toEqual({ done: 1, total: 1 });
});

describe("the whole training", () => {
  const allPassed: StudentProgress = {
    ...emptyProgress,
    tests: Object.fromEntries(topics.map(({ id }) => [id, { attempts: [pass(start)] }])),
  };

  it("counts passed topics per course and in total", () => {
    const progress = withTest({ attempts: [pass(start)] });
    expect(topicsPassed(progress, "fire")).toEqual({ passed: 1, total: 4 });
    expect(topicsPassed(progress)).toEqual({ passed: 1, total: 14 });
  });

  it("counts a lesson as done after its quiz, not after reading", () => {
    const progress = withTest({ attempts: [] });
    expect(lessonsDone(progress, evacuation)).toBe(0);
    progress.lessons["checking-the-route"] = { readAt: start, quiz: { firstScore: { correct: 1, total: 5 } } };
    expect(lessonsDone(progress, evacuation)).toBe(1);
  });

  it("opens the final exam when all 14 topic tests are passed", () => {
    expect(finalExamStatus(allPassed, start)).toEqual({ state: "open", attemptsLeft: 3 });
    const { flood: _, ...rest } = allPassed.tests;
    expect(finalExamStatus({ ...allPassed, tests: rest }, start)).toEqual({ state: "locked" });
  });

  it("gives one certificate for 12 months", () => {
    expect(certificate(allPassed, start)).toBeNull();
    const finishedAt = new Date("2028-02-29T12:00:00").getTime();
    const exam = { attempts: [{ startedAt: finishedAt, finishedAt, score: { correct: 52, total: 60 } }] };
    expect(certificate({ ...allPassed, exam }, start)).toEqual({
      issuedAt: finishedAt,
      validUntil: new Date("2029-02-28T12:00:00").getTime(),
      score: { correct: 52, total: 60 },
    });
  });
});
