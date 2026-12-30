import { allTopics, contentStep, courses, examQuestionsAt, examTopicOf, finalExam, lessons, scenarios, testQuestionsAt, topics, type Course, type Question, type Topic } from "@/lib/content";
import {
  endOf,
  finalExamStatus,
  isRunning,
  topicTestStatus,
  type Attempt,
  type StudentProgress,
  type TestRecord,
  type TestStatus,
} from "@/lib/progress";
import { certificateHref, testExtraHref, testHref, testResultHref, testRunHref } from "@/lib/routes";
import { isCorrect, isPass, percent, scoreAnswers, type Score } from "@/lib/scoring";
import { FINAL_EXAM, PASS_MARK, TOPIC_TEST } from "@/lib/training-rules";

export const TRAINING_TITLE = "Workplace safety training";
export const FINAL_ID = "final";

/** A topic test or the final exam: both have the same rules and screens. */
export type Assessment = {
  /** The id of the topic, or "final". */
  id: string;
  /** Only a topic test has them. */
  topic?: Topic;
  course?: Course;
  /** "First aid" */
  title: string;
  name: "topic test" | "final exam";
  /** They follow the rules, which can change. */
  readonly questions: Question[];
  readonly minutes: number;
  readonly attempts: number;
  readonly passMark: number;
};

const finalAssessment: Assessment = {
  id: FINAL_ID,
  title: finalExam.title,
  name: "final exam",
  questions: finalExam.questions,
  passMark: FINAL_EXAM.passMark,
  get minutes() {
    return FINAL_EXAM.minutes;
  },
  get attempts() {
    return FINAL_EXAM.attempts;
  },
};

export const topicAssessment = (course: Course, topic: Topic): Assessment => ({
  id: topic.id,
  topic,
  course,
  title: topic.title,
  name: "topic test",
  get questions() {
    return topic.test.slice(0, TOPIC_TEST.questions);
  },
  get minutes() {
    return TOPIC_TEST.minutes;
  },
  get attempts() {
    return TOPIC_TEST.attempts;
  },
  get passMark() {
    return TOPIC_TEST.passMark;
  },
});

/** The questions of one attempt, as they were when it started: their number, texts and answers can change later. */
export const questionsOf = ({ topic, questions }: Assessment, { contentStep: step = 0, score, rules }: Attempt): Question[] =>
  topic ? testQuestionsAt(topic.id, step).slice(0, score?.total ?? rules?.questions ?? questions.length) : examQuestionsAt(step);

const assessments = [
  ...allTopics.flatMap(({ course, topics: all }) => all.map((topic) => topicAssessment(course, topic))),
  finalAssessment,
];

export const assessmentIds = assessments.map(({ id }) => id);
export const findAssessment = (id: string) => assessments.find((item) => item.id === id);

const noAttempts: TestRecord = { attempts: [] };

export const recordOf = (progress: StudentProgress, id: string) =>
  id === FINAL_ID ? progress.exam : (progress.tests[id] ?? noAttempts);

export const statusOf = (progress: StudentProgress, { topic }: Assessment, now: number): TestStatus =>
  topic ? topicTestStatus(progress, topic, now) : finalExamStatus(progress, now);

/** The instructor gave one more attempt and it is not used yet. */
export const openExtra = ({ attempts, extra }: TestRecord, id: string) => (attempts.length === attemptsFor(id) ? extra : undefined);

/** How many attempts a test has, without the extra one. */
export const attemptsFor = (id: string) => (id === FINAL_ID ? FINAL_EXAM : TOPIC_TEST).attempts;

/** The attempt with the most right answers. */
export function bestScore({ attempts }: TestRecord): Score | undefined {
  return attempts.flatMap(({ score }) => score ?? []).sort((a, b) => percent(b) - percent(a))[0];
}

/** The screen that fits the state of the test. */
export function entryHref(progress: StudentProgress, test: Assessment, now: number) {
  const { state } = statusOf(progress, test, now);
  if (state === "inProgress") return testRunHref(test.id);
  if (state === "passed") return test.topic ? testResultHref(test.id) : certificateHref;
  if (state === "noAttempts") return testResultHref(test.id);
  return openExtra(recordOf(progress, test.id), test.id) ? testExtraHref(test.id) : testHref(test.id);
}

export function withRecord(progress: StudentProgress, id: string, record: TestRecord): StudentProgress {
  return id === FINAL_ID ? { ...progress, exam: record } : { ...progress, tests: { ...progress.tests, [id]: record } };
}

/** Changes nothing when the test is not open. */
export function startAttempt(progress: StudentProgress, test: Assessment, now: number) {
  if (statusOf(progress, test, now).state !== "open") return progress;
  const record = recordOf(progress, test.id);
  const step = contentStep();
  return withRecord(progress, test.id, { ...record, attempts: [...record.attempts, { startedAt: now, answers: {}, rules: { minutes: test.minutes, questions: test.questions.length, passMark: test.passMark }, ...(step > 0 && { contentStep: step }) }] });
}

function changeRunning(progress: StudentProgress, test: Assessment, now: number, change: (attempt: Attempt) => Attempt) {
  const record = recordOf(progress, test.id);
  const last = record.attempts.at(-1);
  if (!last || !isRunning(last, test.minutes, now)) return progress;
  return withRecord(progress, test.id, { ...record, attempts: [...record.attempts.slice(0, -1), change(last)] });
}

/** An empty answer takes the answer away. */
export function saveAnswer(progress: StudentProgress, test: Assessment, questionId: string, answer: string[], now: number) {
  return changeRunning(progress, test, now, (attempt) => {
    const others = Object.fromEntries(Object.entries(attempt.answers ?? {}).filter(([id]) => id !== questionId));
    return { ...attempt, answers: answer.length > 0 ? { ...others, [questionId]: answer } : others };
  });
}

const scored = (attempt: Attempt, test: Assessment, finishedAt: number): Attempt => ({
  ...attempt,
  finishedAt,
  score: {
    ...scoreAnswers(questionsOf(test, attempt), attempt.answers ?? {}),
    ...(attempt.rules && attempt.rules.passMark !== PASS_MARK && { passMark: attempt.rules.passMark }),
  },
});

export const submitAttempt = (progress: StudentProgress, test: Assessment, now: number) =>
  changeRunning(progress, test, now, (attempt) => scored(attempt, test, now));

/** The attempt is used and has no score; the answers are not kept. */
export const leaveAttempt = (progress: StudentProgress, test: Assessment, now: number) =>
  changeRunning(progress, test, now, ({ startedAt }) => ({ startedAt, finishedAt: now }));

/** For the demo: moves the attempts back in time, or opens the extra attempt, so that the wait is over now. */
export function skipWait(progress: StudentProgress, test: Assessment, now: number) {
  const status = statusOf(progress, test, now);
  if (status.state !== "waiting") return progress;
  const record = recordOf(progress, test.id);
  const extra = openExtra(record, test.id);
  if (extra) return withRecord(progress, test.id, { ...record, extra: { ...extra, opensAt: now } });
  const wait = status.opensAt - now;
  return withRecord(progress, test.id, {
    ...record,
    attempts: record.attempts.map((attempt) => ({
      ...attempt,
      startedAt: attempt.startedAt - wait,
      ...(attempt.finishedAt !== undefined && { finishedAt: attempt.finishedAt - wait }),
    })),
  });
}

export const isWaiting = (progress: StudentProgress, now: number) => assessments.some((test) => statusOf(progress, test, now).state === "waiting");

/** The same for every test and the final exam. */
export const skipAllWaits = (progress: StudentProgress, now: number) => assessments.reduce((current, test) => skipWait(current, test, now), progress);

/** When the time runs out, the answers so far are sent, also while the app was closed. */
export function closeEndedAttempts(progress: StudentProgress, now: number) {
  return assessments.reduce((current, test) => {
    const record = recordOf(current, test.id);
    const last = record.attempts.at(-1);
    if (!last || last.finishedAt !== undefined || isRunning(last, test.minutes, now)) return current;
    const closed = scored(last, test, endOf(last, test.minutes));
    return withRecord(current, test.id, { ...record, attempts: [...record.attempts.slice(0, -1), closed] });
  }, progress);
}

export const hasUnfinishedAttempt = (progress: StudentProgress) =>
  [...Object.values(progress.tests), progress.exam].some(({ attempts }) => {
    const last = attempts.at(-1);
    return last !== undefined && last.finishedAt === undefined;
  });

/** The courses under the pass mark in the final exam, the weakest first, each with its weakest topic. */
export function coursesToRevise(answers: Record<string, string[]>, asked: Question[] = finalExam.questions) {
  return courses
    .map((course) => {
      const perTopic = course.topics.map((topic) => {
        const questions = asked.filter(({ id }) => examTopicOf(id) === topic);
        const wrong = questions.filter((question) => !isCorrect(question, answers[question.id] ?? [])).length;
        return { topic, wrong, total: questions.length };
      });
      const wrong = perTopic.reduce((sum, item) => sum + item.wrong, 0);
      const total = perTopic.reduce((sum, item) => sum + item.total, 0);
      return { course, wrong, total, topic: perTopic.toSorted((a, b) => b.wrong - a.wrong)[0].topic };
    })
    .filter(({ wrong, total }) => !isPass({ correct: total - wrong, total }))
    .sort((a, b) => b.wrong - a.wrong);
}

/** Lessons with quizzes, scenarios and all tests. */
export const trainingMinutes = () =>
  [...lessons, ...scenarios].reduce((sum, { minutes }) => sum + minutes, 0) +
  topics.length * TOPIC_TEST.minutes +
  FINAL_EXAM.minutes;
