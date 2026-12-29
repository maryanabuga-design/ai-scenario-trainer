import { courses, findCourse, topics, type CourseId, type Topic } from "@/lib/content";
import { isPass, type Score } from "@/lib/scoring";
import { ATTEMPTS, CERTIFICATE_MONTHS, FINAL_EXAM, HOURS_BETWEEN_ATTEMPTS, TOPIC_TEST } from "@/lib/training-rules";

/** Times are milliseconds since 1970. An attempt without a score was left before the end: it is used. */
export type Attempt = { startedAt: number; finishedAt?: number; score?: Score };

/** One more attempt from the instructor. It opens when every revision task is done. */
export type ExtraAttempt = {
  note?: string;
  tasks: { kind: "lessons" | "scenario"; id: string; done: boolean }[];
  opensAt?: number;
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
  last?: { answers: Record<string, string[]>; at: number };
};

export type StudentProgress = {
  /** The chosen course: the whole app shows it. */
  courseId: CourseId;
  /** When the training started. */
  joinedAt?: number;
  lessons: Record<string, { readAt?: number; quiz?: Practice }>;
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

/** The state of a topic test or the final exam. `unlocked`: the lessons are read, or all topic tests are passed. */
function testStatus({ attempts, extra }: TestRecord, minutes: number, unlocked: boolean, now: number): TestStatus {
  const endOf = (attempt: Attempt) => attempt.finishedAt ?? attempt.startedAt + minutes * MINUTE;

  for (const attempt of attempts) {
    if (attempt.score && isPass(attempt.score)) {
      return { state: "passed", score: attempt.score, passedAt: endOf(attempt) };
    }
  }
  if (!unlocked) return { state: "locked" };

  const last = attempts.at(-1);
  if (last && last.finishedAt === undefined && now < endOf(last)) return { state: "inProgress", endsAt: endOf(last) };

  if (attempts.length >= ATTEMPTS) {
    if (!extra || attempts.length > ATTEMPTS) return { state: "noAttempts" };
    const tasksLeft = extra.tasks.filter((task) => !task.done).length;
    if (tasksLeft > 0) return { state: "revision", tasksLeft };
    if (extra.opensAt !== undefined && now < extra.opensAt) {
      return { state: "waiting", opensAt: extra.opensAt, attemptsLeft: 1 };
    }
    return { state: "open", attemptsLeft: 1 };
  }

  const attemptsLeft = ATTEMPTS - attempts.length;
  const opensAt = last ? endOf(last) + HOURS_BETWEEN_ATTEMPTS * HOUR : 0;
  return now < opensAt ? { state: "waiting", opensAt, attemptsLeft } : { state: "open", attemptsLeft };
}

export function topicTestStatus(progress: StudentProgress, topic: Topic, now: number): TestStatus {
  const lessonsRead = topic.lessons.every((lesson) => progress.lessons[lesson.id]?.readAt !== undefined);
  return testStatus(progress.tests[topic.id] ?? { attempts: [] }, TOPIC_TEST.minutes, lessonsRead, now);
}

export function isTopicPassed(progress: StudentProgress, topic: Topic) {
  return (progress.tests[topic.id]?.attempts ?? []).some(({ score }) => score && isPass(score));
}

export function finalExamStatus(progress: StudentProgress, now: number): TestStatus {
  const allPassed = topics.every((topic) => isTopicPassed(progress, topic));
  return testStatus(progress.exam, FINAL_EXAM.minutes, allPassed, now);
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

/** One certificate for the whole training, from the day the final exam is passed. */
export function certificate(progress: StudentProgress, now: number) {
  const status = finalExamStatus(progress, now);
  if (status.state !== "passed") return null;
  const validUntil = new Date(status.passedAt);
  const day = validUntil.getDate();
  validUntil.setMonth(validUntil.getMonth() + CERTIFICATE_MONTHS);
  // 29 Feb plus 12 months is 28 Feb, not 1 Mar
  if (validUntil.getDate() !== day) validUntil.setDate(0);
  return { issuedAt: status.passedAt, validUntil: validUntil.getTime(), score: status.score };
}
