import { describe, expect, it, vi } from "vitest";
import { findAssessment, FINAL_ID, topicAssessment } from "./assessment";
import { allTopics, courses, finalExam } from "./content";
import { groupStudents, preparedStudents } from "./group-students";
import { courseScores, questionResults, readyForExam, testResults } from "./results";
import { isCorrect } from "./scoring";

const now = new Date("2026-12-17T10:00:00").getTime();
vi.setSystemTime(now);
const group = groupStudents(preparedStudents(now), []);
const exam = findAssessment(FINAL_ID)!;
const tests = [exam, ...allTopics.flatMap(({ course, topics }) => topics.map((topic) => topicAssessment(course, topic)))];

describe("the results of the group", () => {
  it.each(tests.map((test) => [test.id, test] as const))("%s: the numbers fit together", (_, test) => {
    const results = testResults(group, test, now);
    expect(results.bands.reduce((sum, count) => sum + count, 0)).toBe(results.taken.length);
    expect(results.passed).toBe(results.taken.filter(({ score }) => score >= 80).length);
    expect(results.close.every(({ score, passed }) => !passed && score >= 70 && score < 80)).toBe(true);
    for (const { options, question, percent, wrong, common } of questionResults(test, results.taken)) {
      expect(percent).toBe(Math.round(((results.taken.length - wrong.length) / results.taken.length) * 100));
      expect(common === null).toBe(wrong.length === 0);
      if (question.type === "single") expect(Math.abs(options.reduce((sum, option) => sum + option.percent, 0) - 100)).toBeLessThanOrEqual(2);
    }
  });

  it("the made up answers have the score of the attempt", () => {
    for (const test of tests) {
      for (const { attempt, answers } of testResults(group, test, now).taken) {
        const questions = test.topic?.test ?? test.questions;
        expect(questions.filter((question) => isCorrect(question, answers[question.id] ?? []))).toHaveLength(attempt.score!.correct);
      }
    }
  });

  it("the final exam has the students of the design", () => {
    const results = testResults(group, exam, now);
    expect(results).toMatchObject({ passed: 3, noAttempts: 1, bands: [0, 0, 1, 2, 2, 1] });
    expect(results.close.map(({ student }) => student.id)).toEqual(["dario-pell", "sam-ortega"]);
    const ready = readyForExam(group, exam, now);
    expect(ready).toHaveLength(6);
    expect(ready.every(({ since }, index) => since < now && (index === 0 || since >= ready[index - 1].since))).toBe(true);
    const scores = courseScores(questionResults(exam, results.taken));
    expect(scores).toHaveLength(courses.length);
    expect(questionResults(exam, results.taken)).toHaveLength(finalExam.questions.length);
  });

  it("some students needed more than one try, and some have not passed", () => {
    expect(testResults(group, findAssessment("evacuation")!, now).triesToPass).toBeGreaterThan(1);
    const firstAid = testResults(group, findAssessment("first-aid")!, now);
    expect(firstAid.passed).toBeLessThan(firstAid.taken.length);
  });

  it("an empty group has no results", () => {
    expect(testResults([], exam, now)).toMatchObject({ total: 0, taken: [], score: null, triesToPass: null, close: [] });
    expect(questionResults(exam, [])).toEqual([]);
  });
});

describe("one question", () => {
  const test = findAssessment("evacuation")!;
  const question = test.questions.find(({ type }) => type === "single")!;
  const others = question.options.filter(({ id }) => !question.correct.includes(id)).map(({ id }) => id);
  const taken = testResults(group, test, now).taken.slice(0, 6);
  const withAnswers = (list: string[][]) => questionResults(test, taken.map((item, index) => ({ ...item, answers: { ...item.answers, [question.id]: list[index] } }))).find((result) => result.question === question)!;

  it("the same mistake again and again is about the wording", () => {
    const [wrong] = others;
    const result = withAnswers([question.correct, question.correct, [wrong], [wrong], [wrong], [wrong]]);
    expect(result).toMatchObject({ percent: 33, hint: "wording", common: { percent: 67 } });
  });

  it("different mistakes are a gap, and a student without an answer is named", () => {
    const result = withAnswers([question.correct, question.correct, question.correct, [others[0]], [others[1]], []]);
    expect(result.hint).toBe("spread");
    expect(result.wrong.map(({ chose }) => chose)).toContain("No answer");
  });

  it("questions left without an answer say nothing about the wording", () => {
    expect(withAnswers([question.correct, question.correct, [], [], [], []])).toMatchObject({ hint: "gap", common: { text: "No answer" } });
  });

  it("an answer that is a quote keeps its own quotation marks", () => {
    for (const { common } of tests.flatMap((item) => questionResults(item, testResults(group, item, now).taken))) expect(common?.text ?? "").not.toMatch(/““|””/);
  });
});
