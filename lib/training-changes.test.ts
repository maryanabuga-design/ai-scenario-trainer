import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { findAssessment, openExtra, questionsOf, recordOf, startAttempt, statusOf, submitAttempt } from "./assessment";
import { applyContent, courses, findLesson, findTopic, lessons, topics } from "./content";
import { deadlineDay } from "./dates";
import { groupStudents, preparedStudents } from "./group-students";
import { minutesToRead } from "./lesson-text";
import { notificationsOf } from "./notifications";
import { emptyProgress, type StudentProgress } from "./progress";
import { isPass } from "./scoring";
import { cleanChanges, hasChanges } from "./training-changes";
import { applyRules, TOPIC_TEST } from "./training-rules";
import { courseStats, examStats, lessonStats, remindersThisWeek, topicStats } from "./training-stats";

const MINUTE = 60_000;
const now = new Date("2026-12-17T10:00:00").getTime();
const start = new Date("2026-12-01T10:00:00").getTime();

const reset = () => {
  applyRules({});
  applyContent({}, {});
};
beforeEach(reset);
afterEach(reset);

const flood = findAssessment("flood")!;
const ready: StudentProgress = { ...emptyProgress, lessons: Object.fromEntries(findTopic("flood")!.lessons.map(({ id }) => [id, { readAt: 1 }])) };

describe("rules", () => {
  it("reach the tests, but not an attempt that is running", () => {
    const running = startAttempt(ready, flood, start);
    applyRules({ topicMinutes: 30, topicQuestions: 10, topicAttempts: 4 });
    expect(flood).toMatchObject({ minutes: 30, attempts: 4 });
    expect(flood.questions).toHaveLength(10);
    expect(statusOf(running, flood, start)).toEqual({ state: "inProgress", endsAt: start + 20 * MINUTE });
    expect(questionsOf(flood, recordOf(running, "flood").attempts[0])).toHaveLength(20);
    expect(recordOf(submitAttempt(running, flood, start + MINUTE), "flood").attempts[0].score?.total).toBe(20);
  });

  it("keep the results students already have", () => {
    applyRules({ topicPassMark: 70 });
    let progress = startAttempt(ready, flood, start);
    const answers = Object.fromEntries(flood.questions.slice(0, 15).map(({ id, correct }) => [id, correct]));
    progress = { ...progress, tests: { flood: { attempts: [{ ...progress.tests.flood.attempts[0], answers }] } } };
    progress = submitAttempt(progress, flood, start + MINUTE);
    const { score } = progress.tests.flood.attempts[0];
    expect(score).toEqual({ correct: 15, total: 20, passMark: 70 });
    applyRules({});
    expect(isPass(score!)).toBe(true);
    expect(statusOf(progress, flood, now).state).toBe("passed");
  });

  it("open a used up test when there are more attempts", () => {
    const attempts = [1, 2, 3].map((day) => ({ startedAt: start + day, finishedAt: start + day, score: { correct: 1, total: 20 } }));
    const progress = { ...ready, tests: { flood: { attempts } } };
    expect(statusOf(progress, flood, now).state).toBe("noAttempts");
    applyRules({ topicAttempts: 4 });
    expect(statusOf(progress, flood, now)).toEqual({ state: "open", attemptsLeft: 1 });
    expect(openExtra({ attempts, extra: { tasks: [], givenAt: 1 } }, "flood")).toBeUndefined();
  });

  it("move the deadline", () => {
    expect(deadlineDay()).toBe("31 Dec");
    applyRules({}, new Date("2027-01-10T18:00:00").getTime());
    expect(deadlineDay()).toBe("10 Jan");
  });
});

describe("content", () => {
  it("shows the new order, hides a topic and can put everything back", () => {
    const before = topics.map(({ id }) => id);
    applyContent({ fire: ["flood", "evacuation"] }, {});
    expect(courses[0].topics.map(({ id }) => id)).toEqual(["flood", "evacuation"]);
    expect(topics).toHaveLength(12);
    expect(lessons.some((lesson) => lesson === findTopic("first-aid")?.lessons[0])).toBe(false);
    expect(findAssessment("first-aid")?.title).toBe("First aid");
    applyContent({}, {});
    expect(topics.map(({ id }) => id)).toEqual(before);
  });

  it("shows an edited lesson and the first text again", () => {
    const [{ id, title, quiz }] = lessons;
    const edit = { title: "New title", intro: "Short.", minutes: 1, remember: ["One"], sections: [{ heading: "A", text: "B" }] };
    applyContent({}, { lessons: { [id]: edit } });
    expect(findLesson(id)).toMatchObject({ ...edit, quiz });
    applyContent({}, {});
    expect(findLesson(id)?.title).toBe(title);
  });

  it("counts the minutes from the text", () => {
    expect(minutesToRead({ intro: "Short.", sections: [] })).toBe(1);
    expect(minutesToRead({ intro: "word ".repeat(260), sections: [] })).toBe(4);
  });
});

describe("saved changes", () => {
  it("ignores damaged data", () => {
    const clean = cleanChanges({ deadline: "soon", rules: { topicMinutes: 30, other: 4, topicAttempts: "x" }, order: { fire: [], space: ["a"], height: ["ladders"] }, lessons: { a: { title: 1 } }, newTopics: [1], news: "x" });
    expect(clean).toMatchObject({ rules: { topicMinutes: 30 }, order: { height: ["ladders"] }, lessons: {}, newTopics: [], news: [] });
    expect(clean.deadline).toBeUndefined();
    expect(hasChanges(cleanChanges(null))).toBe(false);
    expect(hasChanges(clean)).toBe(true);
  });

  it("tells students about changes made after they joined", () => {
    const item = (at: number) => ({ title: "Deadline moved", text: "Finish your training by 10 Jan 2027.", at });
    const list = notificationsOf({ ...emptyProgress, joinedAt: start }, [], [item(start - 1), item(now)]);
    expect(list.filter(({ title }) => title === "Deadline moved")).toMatchObject([{ at: now, href: "/exams/training" }]);
  });
});

describe("numbers for the instructor", () => {
  vi.setSystemTime(now);
  const group = groupStudents(preparedStudents(now), []);

  it("count every student once", () => {
    for (const course of courses) {
      const stats = courseStats(group, course, now);
      expect(stats.started).toBeGreaterThanOrEqual(stats.finished);
      expect(stats.testsPassed).toBe(stats.topics.reduce((sum, { passed }) => sum + passed, 0));
      for (const topic of course.topics) {
        const { test, total } = topicStats(group, topic, now);
        expect(test.passed + test.open + test.locked + test.noAttempts).toBe(total);
      }
    }
    expect(examStats(group, now).noAttempts).toBe(1);
  });

  it("the wrong answers in a quiz match the scores", () => {
    for (const lesson of lessons) {
      const { questions, tried, passed, notPassed } = lessonStats(group, lesson);
      const scores = group.flatMap(({ progress }) => progress.lessons[lesson.id]?.quiz?.firstScore ?? []);
      expect(questions.reduce((sum, { right }) => sum + right, 0)).toBe(scores.reduce((sum, { correct }) => sum + correct, 0));
      expect(passed + notPassed.length).toBe(tried);
    }
  });

  it("an empty group has no numbers", () => {
    expect(courseStats([], courses[0], now)).toMatchObject({ total: 0, finished: 0, weeksBehind: 0 });
    expect(topicStats([], topics[0], now)).toMatchObject({ score: null, hardest: [], help: [] });
    expect(lessonStats([], lessons[0])).toMatchObject({ score: null, notPassed: [] });
  });

  it("only the reminders that are on are counted", () => {
    const off = { inactive: false, deadline: false, examReady: false, invite: false };
    expect(remindersThisWeek(group, off, now)).toBe(0);
    expect(remindersThisWeek(group, { ...off, inactive: true }, now)).toBeGreaterThan(0);
    expect(TOPIC_TEST.attempts).toBe(3);
  });
});
