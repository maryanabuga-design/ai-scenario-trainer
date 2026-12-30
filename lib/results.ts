import { bestScore, FINAL_ID, questionsOf, recordOf, statusOf, type Assessment } from "@/lib/assessment";
import { answersOf } from "@/lib/attempt-answers";
import { courses, examTopicOf, findQuestion, topics, type Question } from "@/lib/content";
import type { GroupStudent } from "@/lib/group-students";
import { isTopicPassed, type Attempt, type TestStatus } from "@/lib/progress";
import { isCorrect, isPass, percent } from "@/lib/scoring";

/** A student with a finished attempt. Every student counts once, with the best one. */
export type Taken = { student: GroupStudent; score: number; passed: boolean; status: TestStatus; attempt: Attempt; answers: Record<string, string[]> };

/** The lowest score of every column of the chart, with its label. */
export const bands = [
  { from: 0, label: "Under 50%" },
  { from: 50, label: "50–59%" },
  { from: 60, label: "60–69%" },
  { from: 70, label: "70–79%" },
  { from: 80, label: "80–89%" },
  { from: 90, label: "90–100%" },
];

/** So many points under the pass mark is close to passing. */
const CLOSE = 10;

export function testResults(students: GroupStudent[], test: Assessment, now: number) {
  const states = students.map((student) => ({ student, record: recordOf(student.progress, test.id), status: statusOf(student.progress, test, now) }));
  const taken = states.flatMap(({ student, record, status }): Taken[] => {
    const best = bestScore(record);
    const attempt = record.attempts.find(({ score }) => score && score === best);
    const answers = attempt && answersOf(student.id, student.progress, test, attempt);
    return best && attempt && answers ? [{ student, score: percent(best), passed: status.state === "passed", status, attempt, answers }] : [];
  });
  const tries = states.flatMap(({ record: { attempts } }) => {
    const index = attempts.findIndex(({ score }) => score && isPass(score));
    return index < 0 ? [] : [index + 1];
  });
  const average = (values: number[]) => values.reduce((sum, value) => sum + value, 0) / values.length;
  return {
    total: students.length,
    taken,
    passed: taken.filter(({ passed }) => passed).length,
    score: taken.length ? Math.round(average(taken.map(({ score }) => score))) : null,
    /** 1.3 on average. */
    triesToPass: tries.length ? Math.round(average(tries) * 10) / 10 : null,
    noAttempts: states.filter(({ status }) => status.state === "noAttempts").length,
    unlocked: states.filter(({ status }) => status.state !== "locked").length,
    bands: bands.map(({ from }, index) => taken.filter(({ score }) => score >= from && score < (bands[index + 1]?.from ?? 101)).length),
    close: taken.filter(({ score, passed }) => !passed && score >= test.passMark - CLOSE && score < test.passMark).sort((a, b) => a.score - b.score),
  };
}

export type TestResults = ReturnType<typeof testResults>;

export type OptionResult = { id: string; letter: string; text: string; correct: boolean; percent: number };
export type Mistake = { student: GroupStudent; chose: string };
export type QuestionResult = {
  question: Question;
  /** Of the students who had this question. */
  percent: number;
  options: OptionResult[];
  /** The wrong answer most students gave. */
  common: { text: string; percent: number } | null;
  /** Most mistakes are the same answer: the wording may be the reason. Spread out, or of a type with no such sign: they do not know it. */
  hint: "wording" | "spread" | "gap" | null;
  wrong: Mistake[];
};

const letterOf = (index: number) => String.fromCharCode(65 + index);
const ENOUGH_MISTAKES = 3;
/** From this share on, the mistakes are "the same answer". */
const SAME_ANSWER = 0.75;

function questionResult(test: Assessment, question: Question, list: Taken[]): QuestionResult {
  const { type, options, correct } = question;
  // the instructor can change a question later: an answer is right or wrong for the version it was given to
  const versions = new Map(list.map((item) => [item, questionsOf(test, item.attempt).find(({ id }) => id === question.id) ?? question]));
  const share = (count: number) => Math.round((count / list.length) * 100);
  const answers = list.map((item) => ({ student: item.student, answer: item.answers[question.id] ?? [], asked: versions.get(item)! }));
  const wrong = answers.filter(({ answer, asked }) => !isCorrect(asked, answer));

  const choice = (answer: string[], asked: Question) => {
    if (answer.length === 0) return "No answer";
    if (type === "order") return "Another order";
    const letters = asked.options.flatMap(({ id }, index) => (answer.includes(id) ? [letterOf(index)] : []));
    return `Chose ${letters.length > 1 ? `${letters.slice(0, -1).join(", ")} and ${letters.at(-1)}` : letters[0]}`;
  };
  const describe = (answer: string[], asked: Question) => {
    const textOf = (id?: string) => {
      const text = asked.options.find((option) => option.id === id)?.text ?? "";
      return text.startsWith("“") ? text : `“${text}”`;
    };
    if (answer.length === 0) return "No answer";
    if (type === "order") return "The steps in another order";
    const extra = answer.find((id) => !asked.correct.includes(id));
    return extra ? textOf(extra) : `Left out ${textOf(asked.correct.find((id) => !answer.includes(id)))}`;
  };

  const same = new Map<string, { answer: string[]; asked: Question; count: number }>();
  for (const { answer, asked } of wrong) {
    const key = type === "order" && answer.length ? "order" : answer.toSorted().join(" ");
    same.set(key, { answer, asked, count: (same.get(key)?.count ?? 0) + 1 });
  }
  const [common] = [...same.values()].sort((a, b) => b.count - a.count);
  const right = list.length - wrong.length;
  // with two answers to choose from, or only one way to be wrong, the mistakes say nothing about the wording
  const canCheck = type === "single" && options.length > 2;
  return {
    question,
    percent: share(right),
    options:
      type === "order"
        ? [
            { id: "right", letter: "A", text: "The right order", correct: true, percent: share(right) },
            { id: "other", letter: "B", text: "Another order", correct: false, percent: share(wrong.filter(({ answer }) => answer.length > 0).length) },
          ]
        : options.map(({ id, text }, index) => ({
            id,
            letter: letterOf(index),
            text,
            correct: correct.includes(id),
            percent: share(answers.filter(({ answer }) => answer.includes(id)).length),
          })),
    common: common ? { text: describe(common.answer, common.asked), percent: share(common.count) } : null,
    hint:
      wrong.length < ENOUGH_MISTAKES || share(right) >= test.passMark
        ? null
        : !canCheck || common.answer.length === 0
          ? "gap"
          : common.count / wrong.length >= SAME_ANSWER
            ? "wording"
            : "spread",
    wrong: wrong.map(({ student, answer, asked }) => ({ student, chose: choice(answer, asked) })),
  };
}

/** Every question somebody had, most correct first. */
export function questionResults(test: Assessment, taken: Taken[]) {
  const asked = taken.map((item) => ({ item, ids: new Set(questionsOf(test, item.attempt).map(({ id }) => id)) }));
  const all = new Set([...(test.topic?.test ?? test.questions).map(({ id }) => id), ...asked.flatMap(({ ids }) => [...ids])]);
  return [...all]
    .flatMap((id) => {
      const list = asked.filter(({ ids }) => ids.has(id)).map(({ item }) => item);
      const question = findQuestion(id)?.question;
      return question && list.length ? [questionResult(test, question, list)] : [];
    })
    .sort((a, b) => b.percent - a.percent);
}

/** The final exam by course, strongest first. */
export function courseScores(questions: QuestionResult[]) {
  return courses
    .flatMap((course) => {
      const own = questions.filter(({ question }) => course.topics.some(({ id }) => id === examTopicOf(question.id)?.id));
      return own.length ? [{ course, percent: Math.round(own.reduce((sum, item) => sum + item.percent, 0) / own.length) }] : [];
    })
    .sort((a, b) => b.percent - a.percent);
}

/** Who can take the final exam and never started it, longest wait first. */
export function readyForExam(students: GroupStudent[], exam: Assessment, now: number) {
  return students
    .filter(({ progress }) => recordOf(progress, FINAL_ID).attempts.length === 0 && statusOf(progress, exam, now).state === "open")
    .map((student) => ({
      student,
      since: Math.max(
        ...topics
          .filter((topic) => isTopicPassed(student.progress, topic))
          .map(({ id }) => student.progress.tests[id].attempts.find(({ score }) => score && isPass(score))?.finishedAt ?? 0),
      ),
    }))
    .sort((a, b) => a.since - b.since);
}
