import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { contentGaps, courses, finalExam, lessons, missingExamQuestions, scenarios, topics } from "./content";
import { FINAL_EXAM, TOPIC_TEST } from "./training-rules";

const questions = [
  ...lessons.flatMap((lesson) => lesson.quiz),
  ...scenarios.flatMap((scenario) => scenario.steps.map((step) => step.question)),
  ...topics.flatMap((topic) => topic.test),
  ...finalExam.questions,
];

describe("the training", () => {
  it("has 4 courses with the agreed topics", () => {
    expect(courses.map((course) => [course.title, course.topics.map((topic) => topic.title)])).toEqual([
      ["Fire safety", ["Evacuation", "Calling for help and handover", "First aid", "Flood"]],
      ["Electrical safety", ["Electrical hazards at work", "Working near panels and cables", "If someone gets a shock"]],
      ["Working at height", ["Ladders and step stools", "Platforms and scaffolds", "Fall protection"]],
      [
        "Hazardous substances",
        ["Labels and safety sheets", "Storage and handling", "Protective equipment", "Spills and first steps"],
      ],
    ]);
  });

  it("has the number of lessons and scenarios from the design", () => {
    const count = (list: "lessons" | "scenarios") =>
      courses.map((course) => course.topics.flatMap((topic) => topic[list] as unknown[]).length);
    expect(count("lessons")).toEqual([17, 10, 9, 14]);
    expect(count("scenarios")).toEqual([6, 3, 3, 4]);
  });

  it("uses every id once", () => {
    for (const list of [topics, lessons, scenarios, questions]) {
      const ids = list.map((item) => item.id);
      expect(new Set(ids).size).toBe(ids.length);
    }
  });

  it("links scenarios to lessons that exist", () => {
    const ids = lessons.map((lesson) => lesson.id);
    for (const scenario of scenarios) expect(ids).toEqual(expect.arrayContaining(scenario.lessonIds));
  });

  it("never has more questions or steps than planned", () => {
    for (const lesson of lessons) expect(lesson.quiz.length).toBeLessThanOrEqual(lesson.quizLength);
    for (const scenario of scenarios) expect(scenario.steps.length).toBeLessThanOrEqual(scenario.stepCount ?? 0);
    for (const topic of topics) expect(topic.test.length).toBeLessThanOrEqual(TOPIC_TEST.questions);
    expect(finalExam.questions.length).toBeLessThanOrEqual(FINAL_EXAM.questions);
  });

  it("has a title for every lesson that has a text", () => {
    for (const lesson of lessons.filter(({ sections }) => sections.length > 0)) {
      expect([lesson.title, lesson.intro, lesson.summary]).not.toContain(null);
      expect(lesson.remember.length).toBeGreaterThan(0);
    }
  });
});

describe.each(questions.map((question) => [question.id, question] as const))("question %s", (_, question) => {
  const ids = question.options.map((option) => option.id);

  it("has different options and an explanation", () => {
    expect(new Set(ids).size).toBe(ids.length);
    expect(new Set(question.options.map((option) => option.text)).size).toBe(ids.length);
    expect(ids.length).toBeGreaterThanOrEqual(2);
    expect(question.why).not.toBe("");
  });

  it("has right answers that fit its type", () => {
    expect(ids).toEqual(expect.arrayContaining(question.correct));
    if (question.type === "order") expect([...question.correct].sort()).toEqual([...ids].sort());
    else if (question.type === "multiple") expect(question.correct.length).toBeGreaterThan(1);
    else expect(question.correct).toHaveLength(1);
  });
});

it("docs/content-gaps.md lists what is missing", () => {
  const doc = readFileSync("docs/content-gaps.md", "utf8");
  for (const topic of topics) {
    const gaps = contentGaps(topic);
    expect(doc).toContain(
      `| ${topic.title} | ${gaps.lessonTexts} of ${topic.lessons.length} | ${gaps.quizQuestions} | ${gaps.scenarios} of ${topic.scenarios.length} | ${gaps.testQuestions} of ${TOPIC_TEST.questions} |`,
    );
  }
  expect(doc).toContain(`Final exam questions missing: ${missingExamQuestions()} of ${FINAL_EXAM.questions}.`);
});
