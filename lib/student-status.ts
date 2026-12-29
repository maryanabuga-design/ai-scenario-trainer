import { attemptsFor, bestScore, FINAL_ID, openExtra } from "@/lib/assessment";
import { courses, topics, type Course, type Topic } from "@/lib/content";
import { daysAgo, daysBetween, formatDay, timeLeft } from "@/lib/dates";
import type { GroupStudent } from "@/lib/group-students";
import { finalExamStatus, isTopicPassed, topicTestStatus, type ExtraAttempt, type StudentProgress, type TestRecord } from "@/lib/progress";
import { practiceScore, readiness } from "@/lib/readiness";
import { percent } from "@/lib/scoring";
import { PASS_MARK } from "@/lib/training-rules";

/** Without opening the app for this many days, a student is not active. */
export const INACTIVE_DAYS = 7;
/** A practice score under this needs help. */
const LOW_SCORE = 60;
/** Falling behind: less than half of the topic tests passed, and fewer lessons than this in the last 7 days. */
const LESSONS_A_WEEK = 3;

export type Problem = "noAttempts" | "behind" | "low" | "inactive" | "notStarted";

/** Most urgent first. */
const urgency: Problem[] = ["noAttempts", "behind", "low", "inactive", "notStarted"];

export type Standing = "attention" | "onTrack" | "finished" | "certified" | "notStarted" | "notJoined";

/** A test with one more attempt from the instructor. */
export type OpenExtra = { id: string; title: string; extra: ExtraAttempt };

/** How a student is doing in a course, or in the whole training. */
export type StudentStatus = {
  student: GroupStudent;
  standing: Standing;
  problem?: Problem;
  /** What the problem is, in one or two sentences. */
  reason?: string;
  /** One short line for a list of all students. */
  summary: string;
  /** The instructor gave one more attempt and it is not used yet. */
  extra?: OpenExtra;
};

const scopeOf = (course?: Course) => course?.topics ?? topics;

/** A lesson the instructor added later does not count: the topic test is open without it. */
export const isRead = (progress: StudentProgress, topic: Topic) =>
  topic.lessons.every(({ id, addedAt }) => addedAt !== undefined || progress.lessons[id]?.readAt !== undefined);

export const hasStarted = (progress: StudentProgress, course?: Course) =>
  scopeOf(course).some(({ lessons }) => lessons.some(({ id }) => progress.lessons[id]?.readAt !== undefined));

export const passedIn = (progress: StudentProgress, course?: Course) =>
  scopeOf(course).filter((topic) => isTopicPassed(progress, topic)).length;

export function lessonsThisWeek(progress: StudentProgress, now: number) {
  return Object.values(progress.lessons).filter(({ readAt }) => readAt !== undefined && daysBetween(readAt, now) <= 7).length;
}

/** "2 lessons in the last 7 days." */
export function weekText(progress: StudentProgress, now: number) {
  const count = lessonsThisWeek(progress, now);
  return `${count || "No"} ${count === 1 ? "lesson" : "lessons"} in the last 7 days.`;
}

/** The course with the lowest practice score. */
function weakestCourse(progress: StudentProgress) {
  const scores = courses.flatMap((course) => {
    const score = practiceScore(progress, course.topics);
    return score === null ? [] : [{ course, score }];
  });
  return scores.sort((a, b) => a.score - b.score)[0]?.course;
}

/** The final exam or a topic test without attempts left. The instructor decides about one more. */
export function usedAttempts(progress: StudentProgress, now: number, course?: Course) {
  if (!course && finalExamStatus(progress, now).state === "noAttempts") {
    return { id: FINAL_ID, title: "Final exam", record: progress.exam };
  }
  const topic = scopeOf(course).find((item) => topicTestStatus(progress, item, now).state === "noAttempts");
  return topic && { id: topic.id, title: `${topic.title} test`, record: progress.tests[topic.id] };
}

/** One more attempt that waits for the student, in the final exam first. */
export function extraOf(progress: StudentProgress, course?: Course): OpenExtra | undefined {
  const exam = course ? undefined : openExtra(progress.exam, FINAL_ID);
  if (exam) return { id: FINAL_ID, title: "Final exam", extra: exam };
  for (const { id, title } of scopeOf(course)) {
    const extra = progress.tests[id] && openExtra(progress.tests[id], id);
    if (extra) return { id, title: `${title} test`, extra };
  }
}

/** Each test can have one extra attempt. */
export const canGiveExtra = ({ id, record: { attempts, extra } }: { id: string; record: TestRecord }) => attempts.length === attemptsFor(id) && !extra;

function attemptsText({ id, title, record }: { id: string; title: string; record: TestRecord }) {
  const best = bestScore(record);
  return `${title}: ${record.attempts.length} of ${Math.max(attemptsFor(id), record.attempts.length)} attempts used${best ? `, best ${percent(best)}%` : ""}.`;
}

function findProblem({ progress, lastActiveAt = 0 }: GroupStudent, now: number, course?: Course): { problem: Problem; behind: boolean } | null {
  const behind = passedIn(progress) < topics.length / 2 && lessonsThisWeek(progress, now) < LESSONS_A_WEEK;
  if (usedAttempts(progress, now, course)) return { problem: "noAttempts", behind };
  if (!hasStarted(progress)) return { problem: "notStarted", behind };
  // the certificate, or this course, is done
  if (course ? passedIn(progress, course) === course.topics.length : finalExamStatus(progress, now).state === "passed") return null;
  if (daysBetween(lastActiveAt, now) >= INACTIVE_DAYS) return { problem: "inactive", behind };
  if (behind) return { problem: "behind", behind };
  const { score } = readiness(progress, now, scopeOf(course));
  return score !== null && score < LOW_SCORE ? { problem: "low", behind } : null;
}

function reasonOf(problem: Problem, behind: boolean, student: GroupStudent, now: number, course?: Course) {
  const { progress, joinedAt = now, lastActiveAt = now } = student;
  const total = scopeOf(course).length;
  const passed = passedIn(progress, course);
  const away = daysBetween(lastActiveAt, now);
  switch (problem) {
    case "noAttempts": {
      const used = usedAttempts(progress, now, course);
      const weakest = weakestCourse(progress);
      return `${used ? attemptsText(used) : ""}${!course && weakest ? ` Weakest in ${weakest.title}.` : ""}`;
    }
    case "behind": {
      if (course) {
        const start = hasStarted(progress, course) ? weekText(progress, now) : `Hasn’t opened ${course.title} yet.`;
        return `${start} ${passed} of ${total} topic tests.`;
      }
      const unopened = courses.find((item) => !hasStarted(progress, item));
      return `Passed ${passed} of ${total} topic tests.${unopened ? ` Hasn’t started ${unopened.title} yet.` : ""}`;
    }
    case "low": {
      const { score } = readiness(progress, now, scopeOf(course));
      const weakest = weakestCourse(progress);
      return `Scores ${score}% in practice (pass mark ${PASS_MARK}%)${!course && weakest ? `, lowest in ${weakest.title}` : ""}.`;
    }
    case "inactive": {
      if (!course) return `Hasn’t opened the app for ${away} days.${behind ? ` Also falling behind: ${passed} of ${total} tests.` : ""}`;
      const topic = course.topics.find((item) => !isTopicPassed(progress, item));
      return hasStarted(progress, course) && topic
        ? `Stopped in ${topic.title} ${away} days ago. ${passed} of ${total} topic tests.`
        : `Hasn’t opened ${course.title} yet, or the app for ${away} days.`;
    }
    case "notStarted":
      return `Joined ${daysAgo(joinedAt, now)} but hasn’t opened a lesson${course ? " in any course" : ""} yet.`;
  }
}

function problemSummary(problem: Problem, { progress, lastActiveAt = 0 }: GroupStudent, now: number, course?: Course) {
  switch (problem) {
    case "noAttempts":
      return `Used all ${usedAttempts(progress, now, course)?.id === FINAL_ID ? "final exam" : "test"} attempts`;
    case "behind":
      return `Falling behind · ${passedIn(progress, course)} of ${scopeOf(course).length} topic tests passed`;
    case "low":
      return `Low practice score · ${readiness(progress, now, scopeOf(course)).score}%`;
    case "inactive":
      return `Not active for ${daysBetween(lastActiveAt, now)} days`;
    case "notStarted":
      return "Hasn’t started a lesson yet";
  }
}

export function statusOf(student: GroupStudent, now: number, course?: Course): StudentStatus {
  const { progress, joinedAt, invitedAt = now } = student;
  if (joinedAt === undefined) return { student, standing: "notJoined", summary: `Invited ${daysAgo(invitedAt, now)}` };

  const found = findProblem(student, now, course);
  if (found) {
    const { problem, behind } = found;
    return {
      student,
      standing: "attention",
      problem,
      reason: reasonOf(problem, behind, student, now, course),
      summary: problemSummary(problem, student, now, course),
    };
  }
  const extra = extraOf(progress, course);
  if (extra) {
    const due = extra.extra.dueAt === undefined ? "" : ` · due ${formatDay(extra.extra.dueAt)}`;
    return { student, standing: "onTrack", summary: `${extra.title}: one more attempt${due}`, extra };
  }
  const passed = `${passedIn(progress, course)} of ${scopeOf(course).length} topic tests passed`;
  if (course) {
    const standing = passedIn(progress, course) === course.topics.length ? "finished" : hasStarted(progress, course) ? "onTrack" : "notStarted";
    return { student, standing, summary: standing === "notStarted" ? `Hasn’t opened ${course.title} yet` : passed };
  }
  const exam = finalExamStatus(progress, now);
  return exam.state === "passed"
    ? { student, standing: "certified", summary: `Certified · final exam ${percent(exam.score)}%` }
    : { student, standing: "onTrack", summary: passed };
}

/** Who needs help, most urgent first. */
export const mostUrgentFirst = (list: StudentStatus[]) =>
  list
    .filter(({ problem }) => problem)
    .sort((a, b) => urgency.indexOf(a.problem as Problem) - urgency.indexOf(b.problem as Problem));

/** The course a student is working in: the first one that is started and not finished. */
export const currentCourse = (progress: StudentProgress) =>
  courses.find((course) => hasStarted(progress, course) && passedIn(progress, course) < course.topics.length) ?? courses[0];

/** "First aid, lesson 2", "Evacuation test" or "the final exam". */
export function nextStep(progress: StudentProgress, now: number, course?: Course) {
  const order = course ? course.topics : [...currentCourse(progress).topics, ...topics];
  const topic = order.find((item) => !isTopicPassed(progress, item) && topicTestStatus(progress, item, now).state !== "noAttempts");
  if (!topic) return course ? "the other courses" : "the final exam";
  const lesson = topic.lessons.findIndex(({ id }) => progress.lessons[id]?.readAt === undefined);
  return lesson < 0 ? `${topic.title} test` : `${topic.title}, lesson ${lesson + 1}`;
}

/** The text of a reminder, made from the progress. */
export function reminderFor({ progress }: GroupStudent, now: number, course?: Course) {
  const total = scopeOf(course).length;
  const extra = extraOf(progress, course);
  if (extra) {
    const due = extra.extra.dueAt === undefined ? "" : ` Take it by ${formatDay(extra.extra.dueAt)}.`;
    return { title: `${extra.title}: one more attempt`, text: `Do your revision tasks to open it.${due}` };
  }
  return {
    title: `${course?.title ?? "Your training"}: ${timeLeft(now).toLowerCase()}`,
    text: `You’ve passed ${passedIn(progress, course)} of ${total} topic tests. Next step: ${nextStep(progress, now, course)}.`,
  };
}
