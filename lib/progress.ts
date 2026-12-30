import { courses, findCourse, findTopic, topics, type CourseId, type Topic } from "@/lib/content";
import { isPass, type Score } from "@/lib/scoring";
import { CERTIFICATE_MONTHS, FINAL_EXAM, HOURS_BETWEEN_ATTEMPTS, TOPIC_TEST } from "@/lib/training-rules";

/** Times are milliseconds since 1970. An attempt without a score was left before the end: it is used. */
export type Attempt = {
  startedAt: number;
  finishedAt?: number;
  score?: Score;
  answers?: Record<string, string[]>;
  /** The rules when it started: a change does not reach an attempt that is running. */
  rules?: { minutes: number; questions: number; passMark: number };
  /** How many changes of questions there were when it started: a later one does not reach it. */
  contentStep?: number;
};

/** `id` is a topic for "lessons" and a lesson for "quiz". */
export type RevisionTask = { kind: "lessons" | "scenario" | "quiz"; id: string };

/** One more attempt from the instructor. It opens when every revision task is done after `givenAt`. */
export type ExtraAttempt = {
  note?: string;
  /** Why the deadline moved. Only for instructors: the student app never shows it. */
  reason?: string;
  tasks: RevisionTask[];
  givenAt: number;
  opensAt?: number;
  dueAt?: number;
};

export type TestRecord = { attempts: Attempt[]; extra?: ExtraAttempt };

/**
 * `firstScore` is the first try, the one that counts in the progress, and `doneAt` is when it was finished.
 * `answers` is a try that is not finished, `answeredAt` its last answer, and `last` the last finished try.
 */
export type Practice = {
  firstScore?: Score;
  doneAt?: number;
  answers?: Record<string, string[]>;
  answeredAt?: number;
  last?: { answers: Record<string, string[]>; at: number; score?: Score };
};

export type StudentProgress = {
  /** The chosen course: the whole app shows it. */
  courseId: CourseId;
  /** When the training started. */
  joinedAt?: number;
  /** `readAt` is the first time, `rereadAt` the last time after that. */
  lessons: Record<string, { readAt?: number; rereadAt?: number; quiz?: Practice }>;
  scenarios: Record<string, Practice>;
  tests: Record<string, TestRecord>;
  exam: TestRecord;
};

export const emptyProgress: StudentProgress = {
  courseId: "fire",
  lessons: {},
  scenarios: {},
  tests: {},
  exam: { attempts: [] },
};

export type TestStatus =
  | { state: "locked" }
  | { state: "open"; attemptsLeft: number }
  | { state: "inProgress"; endsAt: number }
  | { state: "waiting"; opensAt: number; attemptsLeft: number }
  | { state: "noAttempts" }
  | { state: "revision"; tasksLeft: number }
  | { state: "passed"; score: Score; passedAt: number };

const HOUR = 60 * 60 * 1000;
const MINUTE = 60 * 1000;

/** How much of a revision task is done since the instructor gave it. */
export function revisionDone(progress: StudentProgress, { kind, id }: RevisionTask, since: number) {
  const after = (time: number | undefined) => time !== undefined && time >= since;
  if (kind === "lessons") {
    const lessons = findTopic(id)?.lessons ?? [];
    const read = lessons.filter((lesson) => after(progress.lessons[lesson.id]?.rereadAt ?? progress.lessons[lesson.id]?.readAt));
    return { done: read.length, total: lessons.length };
  }
  const practice = kind === "quiz" ? progress.lessons[id]?.quiz : progress.scenarios[id];
  return { done: after(practice?.last?.at) ? 1 : 0, total: 1 };
}

export const endOf = ({ startedAt, finishedAt, rules }: Attempt, minutes: number) => finishedAt ?? startedAt + (rules?.minutes ?? minutes) * MINUTE;

/** Started, not finished, and the time is not over. The clock of the demo can also go back, at midnight. */
export const isRunning = (attempt: Attempt, minutes: number, now: number) =>
  attempt.finishedAt === undefined && now >= attempt.startedAt && now < endOf(attempt, minutes);

/** The state of a topic test or the final exam. `unlocked`: the lessons are read, or all topic tests are passed. */
function testStatus(progress: StudentProgress, { attempts, extra }: TestRecord, { minutes, attempts: allowed }: { minutes: number; attempts: number }, unlocked: boolean, now: number): TestStatus {
  for (const attempt of attempts) {
    if (attempt.score && isPass(attempt.score)) {
      return { state: "passed", score: attempt.score, passedAt: endOf(attempt, minutes) };
    }
  }
  if (!unlocked) return { state: "locked" };

  const last = attempts.at(-1);
  if (last && isRunning(last, minutes, now)) return { state: "inProgress", endsAt: endOf(last, minutes) };

  if (attempts.length >= allowed) {
    if (!extra || attempts.length > allowed) return { state: "noAttempts" };
    const tasksLeft = extra.tasks.filter((task) => {
      const { done, total } = revisionDone(progress, task, extra.givenAt);
      return done < total;
    }).length;
    if (tasksLeft > 0) return { state: "revision", tasksLeft };
    if (extra.opensAt !== undefined && now < extra.opensAt) {
      return { state: "waiting", opensAt: extra.opensAt, attemptsLeft: 1 };
    }
    return { state: "open", attemptsLeft: 1 };
  }

  const attemptsLeft = allowed - attempts.length;
  const opensAt = last ? endOf(last, minutes) + HOURS_BETWEEN_ATTEMPTS * HOUR : 0;
  return now < opensAt ? { state: "waiting", opensAt, attemptsLeft } : { state: "open", attemptsLeft };
}

export function topicTestStatus(progress: StudentProgress, topic: Topic, now: number): TestStatus {
  // a lesson the instructor added later does not close a test that is open
  const lessonsRead = topic.lessons.every(({ id, addedAt }) => addedAt !== undefined || progress.lessons[id]?.readAt !== undefined);
  return testStatus(progress, progress.tests[topic.id] ?? { attempts: [] }, TOPIC_TEST, lessonsRead, now);
}

export function isTopicPassed(progress: StudentProgress, topic: Topic) {
  return (progress.tests[topic.id]?.attempts ?? []).some(({ score }) => score && isPass(score));
}

export function finalExamStatus(progress: StudentProgress, now: number): TestStatus {
  const allPassed = topics.every((topic) => isTopicPassed(progress, topic));
  return testStatus(progress, progress.exam, FINAL_EXAM, allPassed, now);
}

/** A lesson is done when its quiz has been finished once. */
export function lessonsDone(progress: StudentProgress, topic: Topic) {
  return topic.lessons.filter((lesson) => progress.lessons[lesson.id]?.quiz?.firstScore).length;
}

/** Topics whose test is passed. For one course, or for the whole training. */
export function topicsPassed(progress: StudentProgress, courseId?: CourseId) {
  const scope = courseId ? (findCourse(courseId)?.topics ?? []) : courses.flatMap((course) => course.topics);
  return { passed: scope.filter((topic) => isTopicPassed(progress, topic)).length, total: scope.length };
}

/** The last day of a certificate, 12 months after it was issued. */
export function validUntil(issuedAt: number) {
  const until = new Date(issuedAt);
  const day = until.getDate();
  until.setMonth(until.getMonth() + CERTIFICATE_MONTHS);
  // 29 Feb plus 12 months is 28 Feb, not 1 Mar
  if (until.getDate() !== day) until.setDate(0);
  return until.getTime();
}

/** One certificate for the whole training, from the day the final exam is passed. */
export function certificate(progress: StudentProgress, now: number) {
  const status = finalExamStatus(progress, now);
  if (status.state !== "passed") return null;
  return { issuedAt: status.passedAt, validUntil: validUntil(status.passedAt), score: status.score };
}
