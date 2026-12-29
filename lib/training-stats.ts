import { answersOf, firstQuizMistakes } from "@/lib/attempt-answers";
import { questionsOf, topicAssessment } from "@/lib/assessment";
import { allTopics, type Course, type Lesson, type Topic } from "@/lib/content";
import { daysBetween } from "@/lib/dates";
import type { GroupStudent } from "@/lib/group-students";
import { finalExamStatus, isTopicPassed, topicTestStatus } from "@/lib/progress";
import { practiceScore } from "@/lib/readiness";
import { isCorrect, isPass, percent, type Score } from "@/lib/scoring";
import { hasStarted, INACTIVE_DAYS, isRead, passedIn, statusOf } from "@/lib/student-status";
import type { AutoReminder } from "@/lib/training-changes";
import { trainingDeadline } from "@/lib/training-rules";

const mean = (values: number[]) => (values.length ? Math.round(values.reduce((sum, value) => sum + value, 0) / values.length) : null);
const meanOf = (scores: Score[]) => mean(scores.map(percent));
const joined = (students: GroupStudent[]) => students.filter(({ joinedAt }) => joinedAt !== undefined);

export const courseOf = (topicId: string) => (allTopics.find(({ topics }) => topics.some(({ id }) => id === topicId)) ?? allTopics[0]).course;

/** How a group is doing in a course. The suggested pace is one topic a week. */
export function courseStats(students: GroupStudent[], course: Course, now: number) {
  const { length } = course.topics;
  const passed = students.map(({ progress }) => passedIn(progress, course));
  const late = joined(students).map(({ progress, joinedAt = now }) =>
    Math.max(0, Math.min(length, Math.floor(daysBetween(joinedAt, now) / 7)) - passedIn(progress, course)),
  );
  return {
    total: students.length,
    started: students.filter(({ progress }) => hasStarted(progress, course)).length,
    finished: passed.filter((count) => count === length).length,
    testsPassed: passed.reduce((sum, count) => sum + count, 0),
    weeksBehind: mean(late) ?? 0,
    topics: course.topics.map((topic) => ({
      topic,
      read: students.filter(({ progress }) => isRead(progress, topic)).length,
      passed: students.filter(({ progress }) => isTopicPassed(progress, topic)).length,
      score: meanOf(students.flatMap(({ progress }) => progress.tests[topic.id]?.attempts.findLast(({ score }) => score)?.score ?? [])),
    })),
  };
}

/** The final exam in numbers. */
export function examStats(students: GroupStudent[], now: number) {
  const states = students.map(({ progress }) => finalExamStatus(progress, now).state);
  const count = (...wanted: typeof states) => states.filter((state) => wanted.includes(state)).length;
  return { open: count("open", "inProgress", "waiting", "revision"), passed: count("passed"), noAttempts: count("noAttempts") };
}

const HARDEST = 3;

/** The questions most students got wrong in their last finished attempt at a topic test. */
export function hardestQuestions(students: GroupStudent[], topic: Topic) {
  const test = topicAssessment(courseOf(topic.id), topic);
  const wrong = new Map<string, { text: string; wrong: number; answered: number }>();
  for (const { id, progress } of students) {
    const attempt = progress.tests[topic.id]?.attempts.findLast(({ score }) => score);
    const answers = attempt && answersOf(id, progress, test, attempt);
    if (!answers) continue;
    for (const question of questionsOf(test, attempt)) {
      const entry = wrong.get(question.id) ?? { text: question.text, wrong: 0, answered: 0 };
      entry.answered += 1;
      if (!isCorrect(question, answers[question.id] ?? [])) entry.wrong += 1;
      wrong.set(question.id, entry);
    }
  }
  return [...wrong]
    .map(([id, entry]) => ({ id, text: entry.text, percent: Math.round((entry.wrong / entry.answered) * 100) }))
    .filter((question) => question.percent > 0)
    .sort((a, b) => b.percent - a.percent)
    .slice(0, HARDEST);
}

export function topicStats(students: GroupStudent[], topic: Topic, now: number) {
  const states = students.map((student) => ({ student, status: topicTestStatus(student.progress, topic, now) }));
  const count = (...wanted: string[]) => states.filter(({ status }) => wanted.includes(status.state)).length;
  const help = states.flatMap(({ student, status }) => {
    const { progress } = student;
    if (student.joinedAt === undefined || status.state === "passed") return [];
    const tried = progress.tests[topic.id]?.attempts.length ?? 0;
    if (tried === 0 && statusOf(student, now).standing !== "attention") return [];
    return [{ student, why: whyStuck(student, topic, now) }];
  });
  return {
    total: students.length,
    read: students.filter(({ progress }) => isRead(progress, topic)).length,
    score: mean(students.flatMap(({ progress }) => practiceScore(progress, [topic]) ?? [])),
    lessons: topic.lessons.map((lesson) => {
      const tries = students.flatMap(({ progress }) => progress.lessons[lesson.id]?.quiz?.firstScore ?? []);
      return { lesson, read: students.filter(({ progress }) => progress.lessons[lesson.id]?.readAt !== undefined).length, score: meanOf(tries) };
    }),
    scenarios: topic.scenarios.map((scenario) => {
      const tries = students.flatMap(({ progress }) => progress.scenarios[scenario.id]?.firstScore ?? []);
      return { scenario, done: tries.length, score: meanOf(tries) };
    }),
    test: { passed: count("passed"), open: count("open", "inProgress", "waiting", "revision"), locked: count("locked"), noAttempts: count("noAttempts") },
    hardest: hardestQuestions(students, topic),
    help,
  };
}

function whyStuck({ progress }: GroupStudent, topic: Topic, now: number) {
  const status = topicTestStatus(progress, topic, now);
  const read = topic.lessons.filter(({ id }) => progress.lessons[id]?.readAt !== undefined).length;
  if (status.state === "noAttempts") return "Topic test: no attempts left";
  if (status.state === "revision") return "Has revision tasks to do";
  if (status.state === "inProgress") return "Taking the topic test now";
  if (progress.tests[topic.id]?.attempts.length && (status.state === "open" || status.state === "waiting")) {
    return `Topic test not passed · ${status.attemptsLeft} ${status.attemptsLeft === 1 ? "attempt" : "attempts"} left`;
  }
  if (read === topic.lessons.length) return "Lessons read, test not started";
  return read === 0 ? "No lessons read" : `${read} of ${topic.lessons.length} lessons read`;
}

export function lessonStats(students: GroupStudent[], lesson: Lesson) {
  const tries = students.flatMap((student) => {
    const practice = student.progress.lessons[lesson.id]?.quiz;
    const mistakes = firstQuizMistakes(student.id, lesson, practice);
    return mistakes && practice?.firstScore ? [{ student, score: practice.firstScore, mistakes }] : [];
  });
  return {
    total: students.length,
    read: students.filter(({ progress }) => progress.lessons[lesson.id]?.readAt !== undefined).length,
    tried: tries.length,
    passed: tries.filter(({ score }) => isPass(score)).length,
    score: meanOf(tries.map(({ score }) => score)),
    /** Hardest first. */
    questions: lesson.quiz
      .map((question, index) => {
        const right = tries.filter(({ mistakes }) => !mistakes.includes(question)).length;
        return { question, number: index + 1, right, percent: tries.length ? Math.round((right / tries.length) * 100) : null };
      })
      .sort((a, b) => (a.percent ?? 0) - (b.percent ?? 0)),
    notPassed: tries
      .filter(({ score }) => !isPass(score))
      .map(({ student, score, mistakes }) => ({ student, score, missed: mistakes.map((question) => lesson.quiz.indexOf(question) + 1).sort((a, b) => a - b) }))
      .sort((a, b) => percent(a.score) - percent(b.score)),
  };
}

export type LessonStats = ReturnType<typeof lessonStats>;

const EXAM_READY_DAYS = 3;
const INVITE_DAYS = 3;

/** How many automatic reminders the last 7 days had, for the kinds that are on. */
export function remindersThisWeek(students: GroupStudent[], on: Record<AutoReminder, boolean>, now: number) {
  /** The reminder went out so many days after `time`, in the last 7 days. */
  const inWeek = (time: number | undefined, days: number) => time !== undefined && daysBetween(time, now) >= days && daysBetween(time, now) < days + 7;
  const unfinished = joined(students).filter(({ progress }) => finalExamStatus(progress, now).state !== "passed");
  const daysLeft = daysBetween(now, trainingDeadline());
  const ready = unfinished.filter(({ progress }) => {
    if (progress.exam.attempts.length > 0 || finalExamStatus(progress, now).state !== "open") return false;
    const last = Math.max(...Object.values(progress.tests).flatMap(({ attempts }) => attempts.map(({ finishedAt = 0 }) => finishedAt)));
    return inWeek(last, EXAM_READY_DAYS);
  });
  // 7 days and 1 day before the deadline
  const deadline = [7, 1].filter((days) => daysLeft <= days && daysLeft > days - 7).length;
  return (
    (on.inactive ? unfinished.filter(({ lastActiveAt }) => inWeek(lastActiveAt, INACTIVE_DAYS)).length : 0) +
    (on.deadline ? unfinished.length * deadline : 0) +
    (on.examReady ? ready.length : 0) +
    (on.invite ? students.filter(({ joinedAt, invitedAt }) => joinedAt === undefined && inWeek(invitedAt, INVITE_DAYS)).length : 0)
  );
}
