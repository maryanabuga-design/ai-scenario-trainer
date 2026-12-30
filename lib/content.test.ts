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

  it("has every question and step", () => {
    for (const lesson of lessons) expect(lesson.quiz, lesson.id).toHaveLength(lesson.quizLength);
    for (const scenario of scenarios) expect(scenario.steps, scenario.id).toHaveLength(scenario.stepCount);
    for (const topic of topics) expect(topic.test, topic.id).toHaveLength(TOPIC_TEST.questions);
    expect(finalExam.questions).toHaveLength(FINAL_EXAM.questions);
  });

  it("has every text", () => {
    for (const { id, summary } of [...courses, ...topics]) expect(summary, id).toBeTruthy();
    for (const { id, title, minutes, summary, intro, sections, remember } of lessons) {
      for (const value of [title, minutes, summary, intro, remember.length]) expect(value, id).toBeTruthy();
      expect(sections.length, id).toBeGreaterThanOrEqual(2);
    }
    for (const { id, title, minutes, briefing, role, goal, lessonIds } of scenarios) {
      for (const value of [title, minutes, briefing, role, goal, lessonIds.length]) expect(value, id).toBeTruthy();
    }
  });

  it("has no Markdown left from the source files", () => {
    expect(JSON.stringify([courses, finalExam])).not.toMatch(/\*|✓|\bWhy:/);
  });

  it("does not give the answer away by its place", () => {
    const places = questions.filter(({ type }) => type === "single").map((question) => question.correct[0]);
    for (const place of ["a", "b", "c"]) {
      expect(places.filter((id) => id === place).length / places.length).toBeLessThan(0.4);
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
    if (question.type === "order") {
      expect([...question.correct].sort()).toEqual([...ids].sort());
      expect(question.correct).not.toEqual(ids);
    }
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
