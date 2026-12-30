import { describe, expect, it } from "vitest";
import { courses, findTopic, type CourseId } from "./content";
import { demoProgress } from "./demo-progress";
import { emptyProgress, type StudentProgress } from "./progress";
import { courseTasks, isCourseStarted } from "./tasks";

const now = new Date("2026-12-17T10:00:00").getTime();
const course = (id: CourseId) => courses.find((item) => item.id === id) ?? courses[0];
const tasks = (progress: StudentProgress, id: CourseId = "fire") => courseTasks(progress, course(id), now);

describe("courseTasks", () => {
  it("puts the unfinished scenario first, then the open test, then the lessons", () => {
    expect(tasks(demoProgress).map(({ title, action, inProgress }) => [title, action, inProgress])).toEqual([
      ["Evacuating a crowded hall", "Finish the scenario · Step 4 of 6", true],
      ["First aid", "Take the topic test · 20 questions", false],
      ["Flood", "Continue the lessons · 2 of 7 read", false],
    ]);
    expect(tasks(demoProgress)[0].percent).toBeCloseTo(66.7, 1);
  });

  it("offers the next lesson and the next topic", () => {
    const [lesson, topic, ...rest] = tasks(demoProgress, "electrical");
    expect(lesson).toMatchObject({ headline: "Lesson 2 of 4: Keeping a safe distance from panels", percent: 25 });
    expect(topic.short).toBe("Start the next topic: If someone gets a shock");
    expect(rest).toEqual([]);
  });

  it("starts with the first lesson", () => {
    expect(isCourseStarted(emptyProgress, course("fire"))).toBe(false);
    expect(tasks(emptyProgress)).toMatchObject([
      { headline: "Your first lesson: Responding to an alarm", detail: "Evacuation · 2 min read · ends with a short quiz" },
    ]);
    expect(tasks(emptyProgress, "height")[0].headline).toBe("Your first lesson: Choosing and checking a ladder");
  });

  it("puts a running test first and leaves out a test that waits 24 hours", () => {
    const lessons = Object.fromEntries((findTopic("evacuation")?.lessons ?? []).map(({ id }) => [id, { readAt: 1, quiz: { firstScore: { correct: 5, total: 5 }, doneAt: 1 } }]));
    const running = { ...emptyProgress, lessons, tests: { evacuation: { attempts: [{ startedAt: now - 60_000 }] } } };
    expect(tasks(running)[0]).toMatchObject({ id: "test-evacuation", inProgress: true });
    const failed = { startedAt: now - 60_000, finishedAt: now, score: { correct: 1, total: 20 } };
    const waiting = { ...running, tests: { evacuation: { attempts: [failed] } } };
    expect(tasks(waiting).map(({ id }) => id)).toEqual(["topic-calling-for-help"]);
  });

  it("is empty when every topic is passed", () => {
    const attempts = [{ startedAt: 1, finishedAt: 2, score: { correct: 20, total: 20 } }];
    const passed = Object.fromEntries(course("fire").topics.map(({ id }) => [id, { attempts }]));
    expect(tasks({ ...emptyProgress, tests: passed })).toEqual([]);
  });
});
