import { describe, expect, it } from "vitest";
import {
  closeEndedAttempts,
  coursesToRevise,
  entryHref,
  findAssessment,
  leaveAttempt,
  saveAnswer,
  isWaiting,
  skipAllWaits,
  skipWait,
  startAttempt,
  statusOf,
  submitAttempt,
} from "./assessment";
import { finalExam, topics } from "./content";
import { emptyProgress, type StudentProgress } from "./progress";

const start = new Date("2026-12-17T10:00:00").getTime();
const MINUTE = 60_000;
const flood = findAssessment("flood")!;
const exam = findAssessment("final")!;
const ready: StudentProgress = {
  ...emptyProgress,
  lessons: Object.fromEntries(flood.topic!.lessons.map(({ id }) => [id, { readAt: start }])),
};
const [first, second] = flood.questions;
const rightAnswers = Object.fromEntries(finalExam.questions.map(({ id, correct }) => [id, correct]));

describe("an attempt", () => {
  it("starts only when the test is open", () => {
    expect(startAttempt(emptyProgress, flood, start)).toBe(emptyProgress);
    const running = startAttempt(ready, flood, start);
    expect(statusOf(running, flood, start)).toEqual({ state: "inProgress", endsAt: start + 20 * MINUTE });
    expect(startAttempt(running, flood, start + 1)).toBe(running);
    expect(entryHref(running, flood, start)).toBe("/exams/flood/questions");
  });

  it("keeps the answers until it is submitted", () => {
    let progress = startAttempt(ready, flood, start);
    progress = saveAnswer(progress, flood, first.id, first.correct, start + 1);
    progress = saveAnswer(progress, flood, second.id, second.correct, start + 2);
    progress = saveAnswer(progress, flood, second.id, [], start + 3);
    expect(progress.tests.flood.attempts[0].answers).toEqual({ [first.id]: first.correct });
    progress = submitAttempt(progress, flood, start + MINUTE);
    expect(progress.tests.flood.attempts).toMatchObject([{ finishedAt: start + MINUTE, score: { correct: 1, total: 20 } }]);
    expect(statusOf(progress, flood, start + MINUTE)).toMatchObject({ state: "waiting", attemptsLeft: 2 });
    expect(saveAnswer(progress, flood, second.id, ["a"], start + 2 * MINUTE)).toBe(progress);
  });

  it("is used and has no score when the student leaves", () => {
    let progress = saveAnswer(startAttempt(ready, flood, start), flood, first.id, first.correct, start);
    progress = leaveAttempt(progress, flood, start + MINUTE);
    expect(progress.tests.flood.attempts).toEqual([{ startedAt: start, finishedAt: start + MINUTE }]);
  });

  it("opens at once when the demo skips the wait, and stays used", () => {
    const left = leaveAttempt(startAttempt(ready, flood, start), flood, start + MINUTE);
    const skipped = skipWait(left, flood, start + 2 * MINUTE);
    expect(statusOf(skipped, flood, start + 2 * MINUTE)).toEqual({ state: "open", attemptsLeft: 2 });
    expect(skipWait(skipped, flood, start + 2 * MINUTE)).toBe(skipped);
    const score = { correct: 1, total: 20 };
    const attempts = [1, 2, 3].map((startedAt) => ({ startedAt, finishedAt: startedAt, score }));
    const extra = { tasks: [], givenAt: start, opensAt: start + 60 * MINUTE };
    const waiting = { ...ready, tests: { flood: { attempts, extra } } };
    expect(statusOf(waiting, flood, start).state).toBe("waiting");
    expect(statusOf(skipWait(waiting, flood, start), flood, start)).toEqual({ state: "open", attemptsLeft: 1 });
  });

  it("can skip the wait of every test at once", () => {
    const left = leaveAttempt(startAttempt(ready, flood, start), flood, start + MINUTE);
    const now = start + 2 * MINUTE;
    const both = { ...left, tests: { ...left.tests, evacuation: left.tests.flood } };
    expect(isWaiting(both, now)).toBe(true);
    const skipped = skipAllWaits(both, now);
    expect(isWaiting(skipped, now)).toBe(false);
    expect(skipped.tests.flood.attempts).toHaveLength(1);
    expect(skipped.tests.evacuation.attempts).toHaveLength(1);
    expect(skipAllWaits(skipped, now)).toBe(skipped);
  });

  it("sends the answers when the time is over", () => {
    const progress = saveAnswer(startAttempt(ready, flood, start), flood, first.id, first.correct, start);
    expect(closeEndedAttempts(progress, start + 19 * MINUTE)).toBe(progress);
    const closed = closeEndedAttempts(progress, start + 60 * MINUTE).tests.flood.attempts;
    expect(closed).toMatchObject([{ finishedAt: start + 20 * MINUTE, score: { correct: 1, total: 20 } }]);
  });
});

describe("the final exam", () => {
  it("has 15 questions from each course, all from known topics", () => {
    const known = new Set(topics.map(({ id }) => id));
    expect(finalExam.questions.every(({ topicId }) => known.has(topicId))).toBe(true);
    expect(coursesToRevise({}).map(({ total }) => total)).toEqual([15, 15, 15, 15]);
  });

  it("names the weakest courses and topics", () => {
    expect(coursesToRevise(rightAnswers)).toEqual([]);
    const missed = Object.fromEntries([1, 10, 11, 12].map((number) => [`final-exam-q${number}`, []]));
    expect(coursesToRevise({ ...rightAnswers, ...missed })).toMatchObject([{ course: { id: "fire" }, wrong: 4, total: 15, topic: { id: "first-aid" } }]);
  });

  it("opens the certificate when it is passed", () => {
    const attempts = [{ startedAt: start, finishedAt: start + MINUTE, score: { correct: 52, total: 60 } }];
    expect(entryHref({ ...emptyProgress, exam: { attempts } }, exam, start)).toBe("/exams/certificate");
  });
});
