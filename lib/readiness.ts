import { courses, topics, type Course, type Topic } from "@/lib/content";
import { latestScore } from "@/lib/practice";
import { isTopicPassed, topicTestStatus, type StudentProgress } from "@/lib/progress";
import { percent, type Score } from "@/lib/scoring";
import { questionsOf, topicFilter } from "@/lib/topic-step";
import { PASS_MARK } from "@/lib/training-rules";

const DAY = 24 * 60 * 60 * 1000;
const WINDOW_DAYS = 30;

/** First tries only: a retake is practice and does not change the score. */
function firstTries(progress: StudentProgress, topic: Topic) {
  return [...topic.lessons.map(({ id }) => progress.lessons[id]?.quiz), ...topic.scenarios.map(({ id }) => progress.scenarios[id])].flatMap(
    (practice) => (practice?.firstScore ? [{ score: practice.firstScore, at: practice.doneAt ?? 0 }] : []),
  );
}

/** The average of the scores in percent: every quiz and scenario counts the same. */
function average(scores: Score[]) {
  if (scores.length === 0) return null;
  return Math.round(scores.reduce((sum, { correct, total }) => sum + (correct / total) * 100, 0) / scores.length);
}

/** The practice score of a topic: the average of the first tries. */
export const practiceScore = (progress: StudentProgress, scope: Topic[]) =>
  average(scope.flatMap((topic) => firstTries(progress, topic)).map(({ score }) => score));

/** The practice score in all courses, or in some topics, from the last 30 days, and how much it changed in a week. */
export function readiness(progress: StudentProgress, now: number, scope: Topic[] = topics) {
  const tries = scope.flatMap((topic) => firstTries(progress, topic));
  // whole days, so the score does not change during a day by itself
  const today = new Date(now).setHours(0, 0, 0, 0);
  const scoreAt = (end: number, start: number) => average(tries.filter(({ at }) => at >= start && at <= end).map(({ score }) => score));
  const score = scoreAt(now, today - WINDOW_DAYS * DAY);
  const before = scoreAt(now - 7 * DAY, today - (WINDOW_DAYS + 7) * DAY);
  return { score, change: score === null || before === null ? 0 : score - before };
}

export type TopicScore = { topic: Topic; state: "notStarted" | "practise" | "onTrack" | "passed"; percent: number };

/** A passed topic shows the score of its test, any other topic the practice score. */
export function topicScore(progress: StudentProgress, topic: Topic, now: number): TopicScore {
  const status = topicTestStatus(progress, topic, now);
  if (status.state === "passed") return { topic, state: "passed", percent: percent(status.score) };
  const score = practiceScore(progress, [topic]);
  if (score === null) return { topic, state: topicFilter(progress, topic) === "notStarted" ? "notStarted" : "practise", percent: 0 };
  return { topic, state: score < PASS_MARK ? "practise" : "onTrack", percent: score };
}

/** Lowest score first. With the same score, a topic that is still to pass comes first. */
export function weakestFirst(scores: TopicScore[]) {
  return [...scores].sort((a, b) => a.percent - b.percent || Number(a.state === "passed") - Number(b.state === "passed"));
}

/** The topic to work on: the weakest one that is started and not passed, or else the next one to start. */
export function weakestTopic(progress: StudentProgress, now: number): TopicScore | undefined {
  const open = courses.flatMap((course) => course.topics.map((topic) => topicScore(progress, topic, now))).filter(({ state }) => state !== "passed");
  return weakestFirst(open.filter(({ state }) => state !== "notStarted"))[0] ?? open[0];
}

export type PracticeItem = { kind: "lesson" | "scenario"; id: string; title: string; topic: Topic; score?: Score };

const ITEMS = 3;

/**
 * Up to 3 quizzes and scenarios of a course with the lowest first scores. An item goes away when its last try had
 * no mistakes. When there is a scenario to try, in a topic with all lessons read, it takes the last place.
 */
export function practiceNext(progress: StudentProgress, course: Course): PracticeItem[] {
  const lost = course.topics
    .flatMap((topic) => [
      ...topic.lessons.map(({ id, title, quiz }) => ({
        item: { kind: "lesson" as const, id, title, topic },
        practice: progress.lessons[id]?.quiz,
        questions: quiz,
      })),
      ...topic.scenarios.map((scenario) => ({
        item: { kind: "scenario" as const, id: scenario.id, title: scenario.title, topic },
        practice: progress.scenarios[scenario.id],
        questions: questionsOf(scenario),
      })),
    ])
    .flatMap(({ item, practice, questions }) => {
      const score = practice?.firstScore;
      const latest = latestScore(practice, questions);
      if (!score || !latest || score.correct === score.total || latest.correct === latest.total) return [];
      return [{ item: { ...item, score }, share: score.correct / score.total, at: practice?.doneAt ?? 0 }];
    })
    .sort((a, b) => a.share - b.share || b.at - a.at)
    .map(({ item }): PracticeItem => item);

  const ready = course.topics.filter((topic) => topic.lessons.every(({ id }) => progress.lessons[id]?.readAt !== undefined));
  const [untried] = [...ready]
    .sort((a, b) => Number(isTopicPassed(progress, a)) - Number(isTopicPassed(progress, b)))
    .flatMap((topic) =>
      topic.scenarios
        .filter(({ id }) => !progress.scenarios[id]?.firstScore)
        .map(({ id, title }): PracticeItem => ({ kind: "scenario", id, title, topic })),
    );
  return untried ? [...lost.slice(0, ITEMS - 1), untried] : lost.slice(0, ITEMS);
}
