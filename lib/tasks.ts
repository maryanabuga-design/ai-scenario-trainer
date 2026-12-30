import type { Course } from "@/lib/content";
import { answeredCount } from "@/lib/practice";
import { entryHref, findAssessment, FINAL_ID, openExtra, recordOf, statusOf, topicAssessment } from "@/lib/assessment";
import { formatDay } from "@/lib/dates";
import { topicTestStatus, type StudentProgress } from "@/lib/progress";
import { lessonHref, quizHref, scenarioPlayHref, topicHref } from "@/lib/routes";
import { FINAL_EXAM, TOPIC_TEST } from "@/lib/training-rules";

export type TaskKind = "test" | "scenario" | "lessons" | "topic";

/** One thing the student can do now. The texts are short for the lists and full for the "Up next" card. */
export type Task = {
  id: string;
  kind: TaskKind;
  /** Left in the middle: a running test, an unfinished scenario or quiz. */
  inProgress: boolean;
  /** In "Your tasks". */
  title: string;
  action: string;
  /** In "2 more tasks in …". */
  short: string;
  /** On the "Up next" card. */
  headline: string;
  detail: string;
  /** How much of it is done. A test has none. */
  percent?: number;
  href: string;
  /** Not only for the chosen course: the final exam. */
  allCourses?: boolean;
  /** Above the headline and on the button, for one more attempt from the instructor. */
  extra?: { due?: string; button: string };
};

const lessonCount = (count: number) => `${count} ${count === 1 ? "lesson" : "lessons"}`;

/** False until the student has read a lesson, tried a scenario or started a test in the course. */
export function isCourseStarted(progress: StudentProgress, course: Course) {
  return course.topics.some(
    (topic) =>
      topic.lessons.some(({ id }) => progress.lessons[id]) ||
      topic.scenarios.some(({ id }) => progress.scenarios[id]) ||
      progress.tests[topic.id],
  );
}

/** One more attempt from the instructor, for a topic test or the final exam. */
function extraTask(progress: StudentProgress, testId: string, title: string, now: number): Task | undefined {
  const test = findAssessment(testId);
  const extra = openExtra(recordOf(progress, testId), testId);
  if (!test || !extra) return undefined;
  const { state } = statusOf(progress, test, now);
  if (state !== "revision" && state !== "open") return undefined;
  const open = state === "open";
  return {
    id: `extra-${testId}`,
    kind: "test",
    inProgress: false,
    title,
    action: open ? "Take your extra attempt" : "One more attempt · do your revision tasks",
    short: `One more attempt: ${title}`,
    headline: "One more attempt from your instructor",
    detail: open ? `${title} · open now` : "Do your revision tasks to open it",
    href: entryHref(progress, test, now),
    allCourses: !test.topic,
    extra: {
      due: extra.dueAt === undefined ? undefined : `Extra attempt due ${formatDay(extra.dueAt)}`,
      button: open ? "See your extra attempt" : "See revision tasks",
    },
  };
}

/** The final exam belongs to all courses, so it is a task in each of them. */
function examTask(progress: StudentProgress, now: number): Task | undefined {
  const exam = findAssessment(FINAL_ID);
  if (!exam) return undefined;
  const { state } = statusOf(progress, exam, now);
  const inProgress = state === "inProgress";
  if (!inProgress && state !== "open") return undefined;
  return {
    id: "exam",
    kind: "test",
    inProgress,
    title: "Final exam",
    action: inProgress ? "Finish the final exam" : `Take the final exam · ${FINAL_EXAM.questions} questions`,
    short: "Final exam",
    headline: inProgress ? "Finish the final exam" : "Take the final exam",
    detail: inProgress ? "The time is running" : `${FINAL_EXAM.questions} questions · ${FINAL_EXAM.minutes} min`,
    href: entryHref(progress, exam, now),
    allCourses: true,
  };
}

/**
 * What to do in a course, most urgent first: a running test, one more attempt, the final exam, unfinished scenarios and quizzes, open topic tests,
 * lessons that are started, and the first topic that is not. Scenarios nobody started are practice, not tasks.
 */
export function courseTasks(progress: StudentProgress, course: Course, now: number): Task[] {
  const running: Task[] = [];
  const unfinished: Task[] = [];
  const extras: Task[] = [];
  const tests: Task[] = [];
  const lessons: Task[] = [];
  let nextTopic: Task | undefined;
  const started = isCourseStarted(progress, course);

  for (const topic of course.topics) {
    const { id, title } = topic;
    const status = topicTestStatus(progress, topic, now);
    const test = { id: `test-${id}`, kind: "test" as const, title, short: `${title} topic test`, href: entryHref(progress, topicAssessment(course, topic), now) };
    if (status.state === "inProgress") {
      running.push({
        ...test,
        inProgress: true,
        action: "Finish the topic test",
        headline: `Finish the topic test: ${title}`,
        detail: "The time is running",
      });
    }
    const extra = extraTask(progress, id, title, now);
    if (extra) {
      extras.push(extra);
    } else if (status.state === "open") {
      tests.push({
        ...test,
        inProgress: false,
        action: `Take the topic test · ${TOPIC_TEST.questions} questions`,
        headline: `Take the topic test: ${title}`,
        detail: `${TOPIC_TEST.questions} questions · ${TOPIC_TEST.minutes} min`,
      });
    }

    for (const scenario of topic.scenarios) {
      const answered = Object.keys(progress.scenarios[scenario.id]?.answers ?? {}).length;
      if (!answered) continue;
      const step = Math.min(answered + 1, scenario.stepCount);
      unfinished.push({
        id: `scenario-${scenario.id}`,
        kind: "scenario",
        inProgress: true,
        title: scenario.title,
        action: `Finish the scenario · Step ${step} of ${scenario.stepCount}`,
        short: scenario.title,
        headline: `Finish the scenario: ${scenario.title}`,
        detail: `You stopped at step ${step} of ${scenario.stepCount}`,
        percent: (step / scenario.stepCount) * 100,
        href: scenarioPlayHref(scenario.id),
      });
    }

    const total = topic.lessons.length;
    const read = topic.lessons.filter((lesson) => progress.lessons[lesson.id]?.readAt !== undefined).length;
    const next = topic.lessons.find((lesson) => !progress.lessons[lesson.id]?.quiz?.firstScore);
    if (status.state === "passed" || !next) continue;
    const number = topic.lessons.indexOf(next) + 1;
    if (progress.lessons[next.id]?.readAt !== undefined) {
      const answered = answeredCount(next.quiz, progress.lessons[next.id].quiz);
      const where = `question ${answered + 1} of ${next.quiz.length}`;
      (answered > 0 ? unfinished : lessons).push({
        id: `quiz-${next.id}`,
        kind: "lessons",
        inProgress: answered > 0,
        title: next.title,
        action: `Finish the quiz · Q${where.slice(1)}`,
        short: `${next.title} quiz`,
        headline: `Finish the quiz: ${next.title}`,
        detail: answered > 0 ? `You stopped at ${where}` : `${next.quiz.length} questions to finish the lesson`,
        percent: (answered / next.quiz.length) * 100,
        href: quizHref(next.id),
      });
    } else if (read > 0) {
      lessons.push({
        id: `lessons-${id}`,
        kind: "lessons",
        inProgress: false,
        title,
        action: `Continue the lessons · ${read} of ${total} read`,
        short: `${title} lessons`,
        headline: `Lesson ${number} of ${total}: ${next.title}`,
        detail: `${title} · ${next.minutes} min`,
        percent: (read / total) * 100,
        href: lessonHref(next.id),
      });
    } else if (!nextTopic) {
      nextTopic = {
        id: `topic-${id}`,
        kind: "topic",
        inProgress: false,
        title,
        action: `Start the lessons · ${lessonCount(total)}`,
        short: `Start the next topic: ${title}`,
        headline: started ? `Start the next topic: ${title}` : `Your first lesson: ${next.title}`,
        detail: started
          ? `${lessonCount(total)} · each ends with a short quiz`
          : `${title} · ${next.minutes} min read · ends with a short quiz`,
        percent: 0,
        href: started ? topicHref(id) : lessonHref(next.id),
      };
    }
  }

  const examExtra = extraTask(progress, FINAL_ID, "Final exam", now);
  const exam = examExtra ?? examTask(progress, now);
  if (exam) (exam.inProgress ? running : extras).unshift(exam);
  return [...running, ...extras, ...unfinished, ...tests, ...lessons, ...(nextTopic ? [nextTopic] : [])];
}
