import accounts from "@/content/accounts.json";
import data from "@/content/group-students.json";
import { allTopics, preparedLessons, preparedScenarios, type Topic } from "@/lib/content";
import { applyExtras, type ExtraAttempts } from "@/lib/extra-attempts";
import type { Invite } from "@/lib/group";
import { emptyProgress, type Practice, type StudentProgress, type Attempt } from "@/lib/progress";
import type { Score } from "@/lib/scoring";
import { FINAL_EXAM, firstRules, PASS_MARK } from "@/lib/training-rules";

/** A student as the instructor sees them. Without `joinedAt` they were only invited. */
export type GroupStudent = {
  id: string;
  firstName: string;
  /** The email, until the student joins and gives a name. */
  name: string;
  email: string;
  invitedAt?: number;
  joinedAt?: number;
  lastActiveAt?: number;
  device: "phone" | "computer";
  progress: StudentProgress;
};

type ExamTry = { correct: number; daysAgo?: number; hoursAgo?: number };

/**
 * A student in `content/group-students.json`. `topics` has one letter per topic, courses divided by a space:
 * P test passed, O all lessons read, a number for that many lessons, - not started. `score` is the practice
 * score to aim for, `practice` the same for one course.
 */
type Prepared = {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  invitedDaysAgo?: number;
  joinedDaysAgo?: number;
  /** When the last lesson before the final exam was done. */
  practisedDaysAgo?: number;
  activeDaysAgo?: number;
  device?: string;
  score?: number;
  practice?: Record<string, number>;
  topics?: string;
  scenarios?: Record<string, { correct: number; daysAgo: number }>;
  exam?: ExamTry[];
  /** Right answers in the tries that were not passed, by topic. */
  failedTests?: Record<string, number[]>;
};

const HOUR = 60 * 60 * 1000;
const MINUTE = 60 * 1000;
/** Between two tries at a test: a little more than the 24 hours of the rules. */
const TRY_AGAIN_AFTER = 26 * HOUR;
const prepared = data.students as Prepared[];
/** Topics and lessons the whole group finds difficult: percent points under the usual score. */
const harder = data.harder as Record<string, number>;

/** A time of day so many days ago, never later than now. */
function daysBefore(now: number, days: number, hour = 10) {
  const date = new Date(now);
  date.setDate(date.getDate() - days);
  date.setHours(hour, 0, 0, 0);
  return Math.min(date.getTime(), now - 10 * MINUTE);
}

function lessonsRead(topic: Topic, letter: string) {
  if (letter === "P" || letter === "O") return preparedLessons(topic).length;
  return letter === "-" ? 0 : Number(letter);
}

/** Lessons, scenarios and tests in the order of the courses, spread evenly over the days since the student joined. */
function buildProgress({ topics: letters = "", score = 0, practice = {}, scenarios = {}, exam = [], failedTests = {}, ...student }: Prepared, now: number) {
  const joinedAt = daysBefore(now, student.joinedDaysAgo ?? 0, 9);
  const progress: StudentProgress = { ...emptyProgress, joinedAt, lessons: {}, scenarios: {}, tests: {}, exam: { attempts: [] } };
  if (!letters) return progress;

  const steps: ((at: number) => void)[] = [];
  let missing = 0;
  /** The points one answer takes too many are given back by the next ones, so the average is right. */
  const tryOf = (target: number, id: string, topic: Topic, total: number): Score => {
    // some lessons go better than others, always the same ones for a student
    const letterSum = [...student.id, ...id].reduce((sum, letter) => sum + letter.charCodeAt(0), 0);
    const aim = target + ((letterSum % 5) - 2) * 8 - (harder[topic.id] ?? 0) - (harder[id] ?? 0);
    const correct = Math.min(total, Math.max(1, Math.round(((aim + missing) / 100) * total)));
    missing += target - (correct / total) * 100;
    return { correct, total };
  };

  allTopics.forEach(({ course, topics: all }, courseIndex) => {
    const courseLetters = letters.split(" ")[courseIndex];
    const target = practice[course.id] ?? score;
    all.forEach((topic, topicIndex) => {
      const letter = courseLetters[topicIndex];
      for (const lesson of preparedLessons(topic).slice(0, lessonsRead(topic, letter))) {
        const quiz = tryOf(target, lesson.id, topic, lesson.quizLength);
        steps.push((at) => (progress.lessons[lesson.id] = { readAt: at, quiz: { firstScore: quiz, doneAt: at } }));
      }
      const failed = failedTests[topic.id] ?? [];
      if (letter === "O" && failed.length > 0) {
        steps.push((at) => (progress.tests[topic.id] = { attempts: failed.map((right, index) => testTry(at - (failed.length - 1 - index) * TRY_AGAIN_AFTER, right)) }));
      }
      if (letter !== "P") return;
      for (const scenario of preparedScenarios(topic)) {
        const result = tryOf(target, scenario.id, topic, scenario.stepCount);
        steps.push((at) => (progress.scenarios[scenario.id] = { firstScore: result, doneAt: at }));
      }
      const pass = (PASS_MARK / 100) * firstRules.topicQuestions;
      const correct = Math.min(firstRules.topicQuestions, pass + ((student.id.length + topicIndex + courseIndex) % 4));
      steps.push((at) => (progress.tests[topic.id] = { attempts: [...failed, correct].map((right, index) => testTry(at - (failed.length - index) * TRY_AGAIN_AFTER, right)) }));
    });
  });

  const end = daysBefore(now, student.practisedDaysAgo ?? 0);
  steps.forEach((step, index) => step(joinedAt + ((end - joinedAt) * (index + 1)) / steps.length));
  for (const [id, { correct, daysAgo }] of Object.entries(scenarios)) {
    const total = allTopics.flatMap(({ topics }) => topics.flatMap(preparedScenarios)).find((scenario) => scenario.id === id)?.stepCount ?? 0;
    const practised: Practice = { firstScore: { correct, total }, doneAt: daysBefore(now, daysAgo, 14) };
    progress.scenarios[id] = practised;
  }
  progress.exam.attempts = exam.map(({ correct, daysAgo = 0, hoursAgo }) => {
    const finishedAt = hoursAgo === undefined ? daysBefore(now, daysAgo, 11) : now - hoursAgo * HOUR - MINUTE;
    return { startedAt: finishedAt - 50 * MINUTE, finishedAt, score: { correct, total: FINAL_EXAM.questions } };
  });
  return progress;
}

const testTry = (finishedAt: number, correct: number): Attempt => ({
  startedAt: finishedAt - 12 * MINUTE,
  finishedAt,
  score: { correct, total: firstRules.topicQuestions },
});

/** The last thing a student did, as far as the progress tells. */
function latestActivity({ lessons, scenarios, tests, exam, joinedAt }: StudentProgress) {
  const times = [
    joinedAt,
    ...Object.values(lessons).flatMap(({ readAt, rereadAt, quiz }) => [readAt, rereadAt, quiz?.doneAt, quiz?.answeredAt, quiz?.last?.at]),
    ...Object.values(scenarios).flatMap(({ doneAt, answeredAt, last }) => [doneAt, answeredAt, last?.at]),
    ...[...Object.values(tests), exam].flatMap(({ attempts }) => attempts.map(({ startedAt, finishedAt }) => finishedAt ?? startedAt)),
  ];
  return Math.max(...times.filter((time) => time !== undefined));
}

/** The prepared students of the group: everyone but the demo student. */
export function preparedStudents(now: number): GroupStudent[] {
  return prepared.map((student) => {
    const { id, firstName, lastName, email, invitedDaysAgo, joinedDaysAgo, activeDaysAgo, device } = student;
    const base = { id, firstName, name: `${firstName} ${lastName}`, email, device: device === "computer" ? "computer" : "phone" } as const;
    if (joinedDaysAgo === undefined) return { ...base, invitedAt: daysBefore(now, invitedDaysAgo ?? 0), progress: emptyProgress };
    const progress = buildProgress(student, now);
    const active = activeDaysAgo === undefined ? undefined : Math.max(daysBefore(now, activeDaysAgo, 15), latestActivity(progress));
    return { ...base, joinedAt: progress.joinedAt, lastActiveAt: active, progress };
  });
}

/** The student who uses the student app in this browser: what they do there shows up here. */
export function demoStudent(name: { firstName: string; lastName: string }, progress: StudentProgress): GroupStudent {
  const { id, email } = accounts.student;
  return {
    id,
    firstName: name.firstName,
    name: `${name.firstName} ${name.lastName}`,
    email,
    joinedAt: progress.joinedAt,
    lastActiveAt: latestActivity(progress),
    device: "phone",
    progress,
  };
}

export const withExtras = (students: GroupStudent[], extras: ExtraAttempts) =>
  students.map((student) => (extras[student.id] ? { ...student, progress: applyExtras(student.progress, extras[student.id]) } : student));

/** Everyone by name, with the invites this instructor sent. An invite that was sent again has its new date. */
export function groupStudents(students: GroupStudent[], invites: Invite[]): GroupStudent[] {
  const sentAt = new Map(invites.map((invite) => [invite.email, invite.sentAt]));
  const known = new Set(students.map(({ email }) => email));
  const added = invites
    .filter(({ email }) => !known.has(email))
    .map(({ email, sentAt: invitedAt }): GroupStudent => ({ id: email, firstName: email, name: email, email, invitedAt, device: "phone", progress: emptyProgress }));
  return [...students.map((student) => (student.joinedAt ? student : { ...student, invitedAt: sentAt.get(student.email) ?? student.invitedAt })), ...added].sort(
    (a, b) => a.name.localeCompare(b.name),
  );
}
