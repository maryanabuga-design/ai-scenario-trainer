import { describe, expect, it } from "vitest";
import { courses, findTopic, type Topic } from "./content";
import { demoProgress } from "./demo-progress";
import { emptyProgress, type Attempt, type Practice, type StudentProgress } from "./progress";
import { nextTopic, topicFilter, topicPath, topicStep } from "./topic-step";

const now = new Date("2026-12-17T10:00:00").getTime();
const topic = findTopic("electrical-hazards") as Topic;
const score = (correct: number, total: number) => ({ firstScore: { correct, total }, doneAt: 1 });
const lessons = Object.fromEntries(topic.lessons.map(({ id }) => [id, { readAt: 1, quiz: score(5, 5) }]));

const step = (change: Partial<StudentProgress>) => topicStep({ ...emptyProgress, ...change }, topic, now);
const afterLessons = (practice?: Practice) => step({ lessons, scenarios: practice ? { "a-frayed-cable": practice } : {} });
const afterTests = (...attempts: Attempt[]) => step({ lessons, tests: { "electrical-hazards": { attempts } } });
const failed = (finishedAt: number) => ({ startedAt: finishedAt - 60_000, finishedAt, score: { correct: 14, total: 20 } });
const HOUR = 60 * 60 * 1000;

describe("topicStep", () => {
  it("starts with the first lesson that is not done", () => {
    expect(step({})).toMatchObject({ kind: "lesson", number: 1 });
    expect(step({ lessons: { "spotting-damaged-cables": { readAt: 1 } } })).toMatchObject({ kind: "quiz", number: 1 });
  });

  it("suggests a scenario before the test", () => {
    expect(afterLessons()).toEqual({ kind: "scenario", scenario: topic.scenarios[0] });
    expect(afterLessons({ answers: { "a-frayed-cable-s1": ["a"] } })).toMatchObject({ kind: "scenario", stoppedAt: 2 });
    expect(afterLessons(score(2, 6))).toMatchObject({ kind: "scenarioAgain", score: { correct: 2 } });
    expect(afterLessons(score(4, 6))).toEqual({ kind: "test", attemptsLeft: 3 });
  });

  it("follows the tries at the test", () => {
    expect(afterTests({ startedAt: now - 60_000 })).toEqual({ kind: "testRunning" });
    expect(afterTests(failed(now - HOUR))).toMatchObject({
      kind: "waiting",
      attemptsLeft: 2,
      lastScore: { correct: 14 },
      opensAt: now + 23 * HOUR,
    });
    expect(afterTests(failed(now - 25 * HOUR))).toEqual({ kind: "test", attemptsLeft: 2 });
    expect(afterTests(failed(1), failed(2), failed(3))).toEqual({ kind: "noAttempts" });
    expect(topicStep(demoProgress, topic, now)).toMatchObject({ kind: "passed", score: { correct: 17 } });
  });
});

describe("the path of a topic", () => {
  const path = (progress: StudentProgress, item: Topic) =>
    topicPath(progress, item, topicStep(progress, item, now)).map(({ label, state }) => `${label} ${state}`);

  it("shows what is done and where the student is", () => {
    expect(path(emptyProgress, topic)).toEqual(["Lessons 0/3 now", "Scenario next", "Topic test next"]);
    expect(path(demoProgress, topic)).toEqual(["Lessons 3/3 done", "Scenario done", "Topic test done"]);
    expect(path(demoProgress, findTopic("first-aid") as Topic)).toEqual(["Lessons 4/4 done", "Scenario now", "Topic test next"]);
  });
});

describe("the topics of a course", () => {
  const [fire] = courses;
  const byId = (id: string) => findTopic(id) as Topic;

  it("go on after this topic, then from the start", () => {
    expect(nextTopic(demoProgress, fire, byId("evacuation"))?.id).toBe("first-aid");
    expect(nextTopic(emptyProgress, fire, byId("flood"))?.id).toBe("evacuation");
  });

  it("can be filtered", () => {
    expect(fire.topics.map((item) => topicFilter(demoProgress, item))).toEqual(["done", "done", "inProgress", "inProgress"]);
    expect(topicFilter(emptyProgress, topic)).toBe("notStarted");
  });
});
