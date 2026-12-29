import { beforeEach, describe, expect, it, vi } from "vitest";
import { questionsOf, recordOf, startAttempt, submitAttempt, topicAssessment, findAssessment, FINAL_ID } from "./assessment";
import { courses, findLesson, findQuestion, findScenario, finalExam, findTopic, topics, type Question } from "./content";
import { exampleFile, preparedDrafts, problemOf } from "./content-drafts";
import { addDrafts, publishQuestions, removeDraft, saveDraft, saveLesson, saveQuestion, saveScenario } from "./content-editing";
import { filterLibrary, countIn, topicContent } from "./content-library";
import { groupStudents, preparedStudents } from "./group-students";
import { answerQuestion, latestScore } from "./practice";
import { emptyProgress, topicTestStatus, type StudentProgress } from "./progress";
import { changeType, emptyQuestion, fileError, isReady, questionErrors, tidyQuestion } from "./question-form";
import { questionResults, testResults } from "./results";
import { emptyStep, scenarioSteps, stepErrors, stepRows } from "./scenario-form";
import { changeTraining, clearTrainingChanges, hasChanges, readTrainingChanges } from "./training-changes";
import { lessonStats } from "./training-stats";

// a small browser, there before the app reads what is saved
vi.hoisted(() => {
  const saved = new Map<string, string>();
  const localStorage = { getItem: (key: string) => saved.get(key) ?? null, setItem: (key: string, value: string) => saved.set(key, value), removeItem: (key: string) => saved.delete(key) };
  vi.stubGlobal("window", { localStorage, addEventListener: () => {}, removeEventListener: () => {} });
});

const now = new Date(2026, 11, 17, 10).getTime();
const evacuation = findTopic("evacuation")!;
const smoke = findLesson("moving-through-smoke")!;
const test = topicAssessment(courses[0], evacuation);
const written = (text: string): Question => ({ ...emptyQuestion("x"), text, why: "Because.", correct: ["b"], options: [{ id: "a", text: "No" }, { id: "b", text: " Yes " }, { id: "c", text: " " }] });
const readAll: StudentProgress = { ...emptyProgress, lessons: Object.fromEntries(evacuation.lessons.map(({ id }) => [id, { readAt: 1 }])) };
const lesson = { title: "Lifts", intro: "About lifts.", minutes: 1, remember: ["Take the stairs."], sections: [{ heading: "Why", text: "A lift can stop." }] };

beforeEach(() => clearTrainingChanges());

describe("new questions", () => {
  it("go live at the end of a quiz, without empty answers", () => {
    publishQuestions([{ place: { kind: "quiz", id: smoke.id }, question: written("New?") }], now);
    expect(smoke.quiz).toHaveLength(6);
    expect(smoke.quiz[5]).toMatchObject({ text: "New?", addedAt: now, options: [{ id: "a", text: "No" }, { id: "b", text: "Yes" }] });
    clearTrainingChanges();
    expect(smoke.quiz).toHaveLength(5);
  });

  it("are asked first in a topic test, which keeps its length", () => {
    const first = test.questions[0];
    publishQuestions([{ place: { kind: "test", id: "evacuation" }, question: written("New?") }], now);
    expect(test.questions).toHaveLength(20);
    expect(test.questions[0].text).toBe("New?");
    expect(test.questions[1]).toBe(first);
  });

  it("take a place of their topic in the final exam", () => {
    const count = () => finalExam.questions.filter(({ topicId }) => topicId === "flood").length;
    const before = count();
    publishQuestions([{ place: { kind: "exam", id: "flood" }, question: written("New?") }], now);
    expect(finalExam.questions).toHaveLength(60);
    expect(count()).toBe(before);
    expect(finalExam.questions.some(({ text }) => text === "New?")).toBe(true);
  });

  it("take their drafts with them", () => {
    publishQuestions([{ place: preparedDrafts[2].place, question: preparedDrafts[2].question }], now, ["draft-3"]);
    expect(readTrainingChanges().drafts.map(({ id }) => id)).toEqual(["draft-1", "draft-2"]);
  });

  it("do not change the numbers of students who never had them", () => {
    const group = groupStudents(preparedStudents(now), []);
    const before = lessonStats(group, smoke);
    publishQuestions([{ place: { kind: "quiz", id: smoke.id }, question: written("New?") }], now);
    const after = lessonStats(groupStudents(preparedStudents(now), []), smoke);
    expect(after.score).toBe(before.score);
    expect(after.questions.at(-1)).toMatchObject({ percent: null, asked: 0 });
    expect(after.questions.slice(0, 5).map(({ percent }) => percent)).toEqual(before.questions.map(({ percent }) => percent));
  });
});

describe("a changed question", () => {
  const [question] = evacuation.test;
  const wrong = question.options.find(({ id }) => !question.correct.includes(id))!.id;

  it("reaches new attempts only", () => {
    const running = startAttempt(readAll, test, now);
    const { text, correct } = question;
    saveQuestion({ ...question, text: "Changed?", correct: [wrong] }, now);
    const [old] = recordOf(running, test.id).attempts;
    expect(questionsOf(test, old)[0]).toMatchObject({ text, correct });
    const [fresh] = recordOf(startAttempt(readAll, test, now), test.id).attempts;
    expect(questionsOf(test, fresh)[0]).toMatchObject({ text: "Changed?", correct: [wrong] });
    // the clock says nothing: the demo is always on the same day
    const earlier = startAttempt(readAll, test, now - 60 * 60 * 1000);
    expect(questionsOf(test, recordOf(earlier, test.id).attempts[0])[0].text).toBe("Changed?");
  });

  it("keeps the score of a test that was running", () => {
    const answers = Object.fromEntries(test.questions.map(({ id, correct }) => [id, correct]));
    const running = startAttempt(readAll, test, now);
    const record = recordOf(running, test.id);
    const answered = { ...running, tests: { ...running.tests, [test.id]: { ...record, attempts: [{ ...record.attempts[0], answers }] } } };
    saveQuestion({ ...question, correct: [wrong] }, now);
    expect(recordOf(submitAttempt(answered, test, now + 1000), test.id).attempts[0].score).toMatchObject({ correct: 20, total: 20 });
  });

  it("keeps the results of the group, with the new text", () => {
    const percents = () => questionResults(test, testResults(groupStudents(preparedStudents(now), []), test, now).taken).map(({ question: { id }, percent }) => [id, percent]);
    const before = percents();
    saveQuestion({ ...question, text: "Changed?", correct: [wrong] }, now);
    expect(percents()).toEqual(before);
    expect(findQuestion(question.id)).toMatchObject({ question: { text: "Changed?", editedAt: now }, first: { id: question.id } });
  });

  it("does not change a finished quiz", () => {
    const [first] = smoke.quiz;
    const practice = smoke.quiz.reduce<ReturnType<typeof answerQuestion> | undefined>((current, { id, correct }) => answerQuestion(current, smoke.quiz, id, correct, now), undefined);
    saveQuestion({ ...first, correct: [first.options.find(({ id }) => !first.correct.includes(id))!.id] }, now);
    publishQuestions([{ place: { kind: "quiz", id: smoke.id }, question: written("New?") }], now);
    expect(latestScore(practice, smoke.quiz)).toMatchObject({ correct: 5, total: 5 });
  });
});

describe("new lessons and scenarios", () => {
  it("a lesson is live when its quiz has a question, and closes no test", () => {
    const { length } = evacuation.lessons;
    const id = saveLesson(lesson, "evacuation", now)!;
    expect(findLesson(id)?.title).toBe("Lifts");
    expect(evacuation.lessons).toHaveLength(length);
    publishQuestions([{ place: { kind: "quiz", id }, question: written("New?") }], now);
    expect(evacuation.lessons.at(-1)?.id).toBe(id);
    expect(topicTestStatus(readAll, evacuation, now).state).toBe("open");
  });

  it("there is room for 10", () => {
    for (let index = 0; index < 10; index++) expect(saveLesson(lesson, "evacuation", now)).toBeDefined();
    expect(saveLesson(lesson, "evacuation", now)).toBeUndefined();
  });

  it("a scenario is live at once", () => {
    const row = emptyStep(0);
    const ready = { ...row, situation: "Smoke.", question: { ...row.question, correct: ["a"], options: [{ id: "a", text: "Go low", feedback: "Right." }, { id: "b", text: "Run", feedback: "Too fast." }, { id: "c", text: "" }] } };
    expect(stepErrors(row, 0)).toMatchObject({ situation: expect.any(String), choices: expect.any(String) });
    expect(stepErrors(ready, 0)).toEqual({});
    const id = saveScenario({ title: "Smoke", briefing: "B", role: "R", goal: "G", steps: scenarioSteps([ready]) }, "evacuation", now)!;
    expect(evacuation.scenarios.at(-1)).toMatchObject({ id, stepCount: 1, steps: [{ situation: "Smoke.", question: { why: "Right.", options: [{ id: "a" }, { id: "b", feedback: "Too fast." }] } }] });
    clearTrainingChanges();
    expect(findScenario(id)).toBeUndefined();
  });

  it("opening and saving a scenario changes none of its texts", () => {
    for (const { steps } of topics.flatMap(({ scenarios }) => scenarios)) {
      expect(scenarioSteps(stepRows(steps)).map(({ situation, question: { text, why, correct, options } }) => [situation, text, why, correct, options.map((option) => option.text)])).toEqual(
        steps.map(({ situation, question: { text, why, correct, options } }) => [situation, text, why, correct, options.map((option) => option.text)]),
      );
    }
  });
});

describe("drafts", () => {
  it("start with the prepared ones and can be put back", () => {
    expect(readTrainingChanges().drafts).toEqual(preparedDrafts);
    expect(hasChanges(readTrainingChanges())).toBe(false);
    removeDraft("draft-1");
    addDrafts([{ ...preparedDrafts[0], id: "draft-9" }]);
    saveDraft({ ...preparedDrafts[2], question: written("Other?") });
    expect(readTrainingChanges().drafts.map(({ id }) => id)).toEqual(["draft-2", "draft-3", "draft-9"]);
    expect(hasChanges(readTrainingChanges())).toBe(true);
  });

  it("have the two problems of the check", () => {
    expect(preparedDrafts.map((draft) => problemOf(draft)?.kind)).toEqual(["noAnswer", "mismatch", undefined]);
    expect(problemOf({ ...preparedDrafts[1], place: { kind: "quiz", id: "checking-breathing" } })).toBeNull();
  });

  it("ignores damaged data", () => {
    changeTraining({ drafts: [{ id: 1 }] as never, added: [{ at: 1 }] as never, questions: { a: [] } as never });
    expect(readTrainingChanges()).toMatchObject({ drafts: [], added: [], questions: {} });
  });
});

describe("the example file", () => {
  it("has 20 questions: 18 ready and 2 to fix", () => {
    expect(exampleFile.drafts).toHaveLength(20);
    const toFix = exampleFile.drafts.filter((draft) => problemOf(draft));
    expect(toFix.map(({ row }) => row)).toEqual([7, 14]);
    for (const { question } of exampleFile.drafts.filter((draft) => !problemOf(draft))) expect(questionErrors(question)).toEqual({});
  });

  it("repeats no question of the quiz", () => {
    const texts = new Set(smoke.quiz.map(({ text }) => text));
    expect(exampleFile.drafts.some(({ question }) => texts.has(question.text))).toBe(false);
  });
});

describe("the question form", () => {
  it("says what is missing", () => {
    expect(Object.keys(questionErrors(emptyQuestion("x")))).toEqual(["text", "answers", "why"]);
    expect(questionErrors({ ...written("A?"), correct: [] }).answers).toBe("Mark one answer as correct.");
    // the marked answer is empty
    expect(questionErrors({ ...written("A?"), correct: ["c"] }).answers).toBe("Mark one answer as correct.");
    expect(questionErrors({ ...written("A?"), options: [{ id: "a", text: "Yes" }, { id: "b", text: "yes" }] }).answers).toBe("Two answers are the same.");
    expect(isReady(written("A?"))).toBe(true);
  });

  it("changes the type and keeps the answers", () => {
    const order = changeType(written("A?"), "order");
    expect(order.correct).toEqual(["a", "b", "c"]);
    expect(changeType(order, "single").options).toEqual(order.options);
    expect(changeType(order, "trueFalse").options.map(({ id }) => id)).toEqual(["true", "false"]);
  });

  it("never shows the steps in the right order", () => {
    const { options, correct } = tidyQuestion({ ...emptyQuestion("x"), type: "order", options: ["1", "2", "3"].map((id) => ({ id, text: id })), correct: ["1", "2", "3"] });
    expect(correct).toEqual(["1", "2", "3"]);
    expect(options.map(({ id }) => id)).not.toEqual(correct);
  });

  it("takes a spreadsheet up to 5 MB", () => {
    expect(fileError({ name: "Quiz.XLSX", size: 1000 })).toBeNull();
    expect(fileError({ name: "quiz.pdf", size: 1000 })).toMatch("Excel");
    expect(fileError({ name: "quiz.csv", size: 6 * 1024 * 1024 })).toMatch("too big");
    expect(fileError({ name: "quiz.csv", size: 0 })).toMatch("empty");
  });
});

describe("the library", () => {
  const library = () => [topicContent(groupStudents(preparedStudents(now), []), evacuation, findAssessment("evacuation")!, readTrainingChanges().drafts, now)];
  const titles = (...args: [Parameters<typeof filterLibrary>[1], string]) => filterLibrary(library(), ...args).flatMap(({ groups }) => groups.flatMap(({ items }) => items.map(({ title }) => title)));

  it("counts and filters", () => {
    expect(countIn(library(), "fix")).toBe(2);
    expect(countIn(library(), "drafts")).toBe(1);
    expect(titles("fix", "")).toEqual(["Where is the cleanest air in a smoky room?", "What do you do if your clothes catch fire?"]);
  });

  it("finds single questions only by a search", () => {
    expect(titles("all", "")).not.toContain(smoke.quiz[1].text);
    expect(titles("all", "why should you stay low")).toEqual([smoke.quiz[1].text]);
    expect(titles("all", "nothing like this")).toEqual([]);
  });

  it("the final exam has its own test", () => {
    expect(findAssessment(FINAL_ID)?.questions).toHaveLength(60);
  });
});
