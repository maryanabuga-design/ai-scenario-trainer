import type { Course, Lesson, Scenario, Topic } from "@/lib/content";
import { latestScore } from "@/lib/practice";
import { isTopicPassed, lessonsDone, topicTestStatus, type StudentProgress } from "@/lib/progress";
import { percent, type Score } from "@/lib/scoring";
import { SCENARIO_RETRY_BELOW } from "@/lib/training-rules";

/** What the student does next in a topic. */
export type TopicStep =
  | { kind: "lesson"; lesson: Lesson; number: number }
  | { kind: "quiz"; lesson: Lesson; number: number }
  | { kind: "scenario"; scenario: Scenario; stoppedAt?: number }
  | { kind: "scenarioAgain"; scenario: Scenario; score: Score }
  | { kind: "test"; attemptsLeft: number }
  | { kind: "testRunning" }
  | { kind: "waiting"; opensAt: number; attemptsLeft: number; lastScore?: Score }
  | { kind: "noAttempts" }
  | { kind: "revision"; tasksLeft: number }
  | { kind: "passed"; score: Score };

export const questionsOf = (scenario: Scenario) => scenario.steps.map(({ question }) => question);

export const isLow = (score: Score) => percent(score) < SCENARIO_RETRY_BELOW;

export function topicStep(progress: StudentProgress, topic: Topic, now: number): TopicStep {
  const status = topicTestStatus(progress, topic, now);
  const attempts = progress.tests[topic.id]?.attempts ?? [];
  switch (status.state) {
    case "passed":
      return { kind: "passed", score: status.score };
    case "inProgress":
      return { kind: "testRunning" };
    case "waiting":
      return { kind: "waiting", opensAt: status.opensAt, attemptsLeft: status.attemptsLeft, lastScore: attempts.at(-1)?.score };
    case "noAttempts":
      return { kind: "noAttempts" };
    case "revision":
      return { kind: "revision", tasksLeft: status.tasksLeft };
  }

  const undone = topic.lessons.findIndex(({ id }) => !progress.lessons[id]?.quiz?.firstScore);
  if (undone >= 0) {
    const lesson = topic.lessons[undone];
    return { kind: progress.lessons[lesson.id]?.readAt === undefined ? "lesson" : "quiz", lesson, number: undone + 1 };
  }

  // a scenario is practice: it is suggested before the first try at the test, not between tries
  const attemptsLeft = status.state === "open" ? status.attemptsLeft : 0;
  if (attempts.length > 0) return { kind: "test", attemptsLeft };
  const played = topic.scenarios.flatMap((scenario) => {
    const score = latestScore(progress.scenarios[scenario.id], questionsOf(scenario));
    return score ? [{ scenario, score }] : [];
  });
  if (played.length === 0) {
    const started = topic.scenarios.find(({ id }) => progress.scenarios[id]?.answers);
    const answered = started && Object.keys(progress.scenarios[started.id].answers ?? {}).length;
    return started
      ? { kind: "scenario", scenario: started, stoppedAt: (answered ?? 0) + 1 }
      : { kind: "scenario", scenario: topic.scenarios[0] };
  }
  if (played.every(({ score }) => isLow(score))) return { kind: "scenarioAgain", ...played[0] };
  return { kind: "test", attemptsLeft };
}

export type StepState = "done" | "now" | "next";

/** Lessons, scenario, topic test: what is done and where the student is now. */
export function topicPath(progress: StudentProgress, topic: Topic, step: TopicStep) {
  const done = lessonsDone(progress, topic);
  const total = topic.lessons.length;
  const now = step.kind === "lesson" || step.kind === "quiz" ? 0 : step.kind.startsWith("scenario") ? 1 : 2;
  const played = topic.scenarios.some(({ id }) => progress.scenarios[id]?.firstScore);
  const finished = [done === total, played, step.kind === "passed"];
  return [`Lessons ${done}/${total}`, "Scenario", "Topic test"].map((label, index) => ({
    label,
    state: (step.kind !== "passed" && index === now ? "now" : finished[index] ? "done" : "next") as StepState,
  }));
}

/** The next topic of the course that is not passed: the ones after this topic first. */
export function nextTopic(progress: StudentProgress, course: Course, topic: Topic) {
  const index = course.topics.indexOf(topic);
  return [...course.topics.slice(index + 1), ...course.topics.slice(0, index)].find((item) => !isTopicPassed(progress, item));
}

export type TopicFilter = "notStarted" | "inProgress" | "done";

export function topicFilter(progress: StudentProgress, topic: Topic): TopicFilter {
  if (isTopicPassed(progress, topic)) return "done";
  const started =
    topic.lessons.some(({ id }) => progress.lessons[id]) || topic.scenarios.some(({ id }) => progress.scenarios[id]);
  return started || progress.tests[topic.id] ? "inProgress" : "notStarted";
}
