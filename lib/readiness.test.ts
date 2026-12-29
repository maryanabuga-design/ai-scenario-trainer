import { describe, expect, it } from "vitest";
import { courses, findCourse, findTopic, topics } from "@/lib/content";
import { demoProgress } from "@/lib/demo-progress";
import { emptyProgress, type StudentProgress } from "@/lib/progress";
import { practiceNext, readiness, topicScore, weakestFirst, weakestTopic } from "@/lib/readiness";

const now = new Date(2026, 11, 17, 12).getTime();
const DAY = 86_400_000;
const quiz = (correct: number, doneAt: number) => ({ readAt: doneAt, quiz: { firstScore: { correct, total: 5 }, doneAt } });
const fire = findCourse("fire")!;
const electrical = findCourse("electrical")!;
const summary = (progress: StudentProgress, course = fire) =>
  weakestFirst(course.topics.map((topic) => topicScore(progress, topic, now))).map(({ topic, state, percent }) => [topic.id, state, percent]);

describe("readiness", () => {
  it("has no score before the first quiz", () => {
    expect(readiness(emptyProgress, now)).toEqual({ score: null, change: 0 });
  });

  it("counts the last 30 days and compares with a week ago", () => {
    const lessons = {
      "checking-breathing": quiz(1, now - 31 * DAY),
      "recovery-position": quiz(3, now - 10 * DAY),
      "bleeding-and-burns": quiz(5, now - DAY),
    };
    // now: 60 and 100; a week ago: 20 and 60
    expect(readiness({ ...emptyProgress, lessons }, now)).toEqual({ score: 80, change: 40 });
  });

  it("is the same at any time of the demo day", () => {
    const at = [0, 9, 12, 23].map((hour) => readiness(demoProgress, new Date(2026, 11, 17, hour, 1).getTime()));
    expect(new Set(at.map((item) => JSON.stringify(item))).size).toBe(1);
    expect(at[0].score).toBe(83);
  });
});

describe("topic scores", () => {
  it("puts the weakest first and uses the test score of a passed topic", () => {
    expect(summary(demoProgress)).toEqual([
      ["first-aid", "onTrack", 80],
      ["calling-for-help", "passed", 80],
      ["flood", "onTrack", 90],
      ["evacuation", "passed", 90],
    ]);
    expect(summary(demoProgress, electrical)[0].slice(1)).toEqual(["notStarted", 0]);
  });

  it("finds the topic to work on in all courses", () => {
    expect(weakestTopic(demoProgress, now)?.topic.id).toBe("first-aid");
    expect(weakestTopic(emptyProgress, now)).toMatchObject({ topic: courses[0].topics[0], state: "notStarted" });
    const attempts = [{ startedAt: 1, finishedAt: 2, score: { correct: 20, total: 20 } }];
    const tests = Object.fromEntries(topics.map(({ id }) => [id, { attempts }]));
    expect(weakestTopic({ ...demoProgress, tests }, now)).toBeUndefined();
  });
});

describe("what to practise next", () => {
  const titles = (progress: StudentProgress, course = fire) => practiceNext(progress, course).map(({ title }) => title);

  it("lists the lowest scores and a scenario that is not done", () => {
    expect(titles(demoProgress)).toEqual(["Recovery position", "Handing over to responders", findTopic("first-aid")!.scenarios[0].title]);
    expect(titles(demoProgress, electrical)).toEqual(["Reading warning signs", "Water and electricity", "A frayed cable by the coffee machine"]);
    expect(titles(emptyProgress)).toEqual([]);
  });

  it("drops an item when the last try had no mistakes", () => {
    const { quiz: questions } = findTopic("first-aid")!.lessons.find(({ id }) => id === "recovery-position")!;
    const answers = Object.fromEntries(questions.map(({ id, correct }) => [id, correct]));
    const lesson = demoProgress.lessons["recovery-position"];
    const lessons = { ...demoProgress.lessons, "recovery-position": { ...lesson, quiz: { ...lesson.quiz, last: { answers, at: now } } } };
    expect(titles({ ...demoProgress, lessons })).not.toContain("Recovery position");
  });
});
