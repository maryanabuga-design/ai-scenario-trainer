import type { Course } from "@/lib/content";
import { answeredCount } from "@/lib/practice";
import { topicTestStatus, type StudentProgress } from "@/lib/progress";
import { lessonHref, quizHref, scenarioPlayHref, topicHref, topicTestHref } from "@/lib/routes";
import { TOPIC_TEST } from "@/lib/training-rules";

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

/**
 * What to do in a course, most urgent first: a running test, unfinished scenarios and quizzes, open topic tests,
 * lessons that are started, and the first topic that is not. Scenarios nobody started are practice, not tasks.
 */
export function courseTasks(progress: StudentProgress, course: Course, now: number): Task[] {
  const running: Task[] = [];
  const unfinished: Task[] = [];
  const tests: Task[] = [];
  const lessons: Task[] = [];
  let nextTopic: Task | undefined;
  const started = isCourseStarted(progress, course);

  for (const topic of course.topics) {
    const { id, title } = topic;
    const status = topicTestStatus(progress, topic, now);
    const test = { id: `test-${id}`, kind: "test" as const, title, short: `${title} topic test`, href: topicTestHref() };
    if (status.state === "inProgress") {
      running.push({
        ...test,
        inProgress: true,
        action: "Finish the topic test",
        headline: `Finish the topic test: ${title}`,
        detail: "The time is running",
      });
    }
    if (status.state === "open") {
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

  return [...running, ...unfinished, ...tests, ...lessons, ...(nextTopic ? [nextTopic] : [])];
}
