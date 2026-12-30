import { answersOf } from "@/lib/attempt-answers";
import { questionsOf, recordOf, type Assessment } from "@/lib/assessment";
import { allTopics, courses, examTopicOf, findLesson, findScenario, findTopic, type Topic } from "@/lib/content";
import type { RevisionTask, StudentProgress } from "@/lib/progress";
import { isCorrect, percent } from "@/lib/scoring";

export const taskKey = ({ kind, id }: RevisionTask) => `${kind}-${id}`;

export function taskTitle({ kind, id }: RevisionTask) {
  if (kind === "lessons") return `Revise the ${findTopic(id)?.title} lessons`;
  return kind === "scenario" ? `Scenario: ${findScenario(id)?.title}` : `Quiz: ${findLesson(id)?.title}`;
}

export const topicOfTask = ({ kind, id }: RevisionTask) =>
  allTopics.flatMap((item) => item.topics).find((topic) => (kind === "lessons" ? topic.id === id : (kind === "scenario" ? topic.scenarios : topic.lessons).some((item) => item.id === id)));

/** How each topic went in the last finished attempt, the weakest first. */
export function topicResults(studentId: string, progress: StudentProgress, test: Assessment) {
  const last = recordOf(progress, test.id).attempts.findLast(({ score }) => score);
  const answers = last && answersOf(studentId, progress, test, last);
  if (!answers) return [];
  const results = new Map<Topic, { correct: number; total: number }>();
  for (const question of questionsOf(test, last)) {
    const topic = test.topic ?? examTopicOf(question.id);
    if (!topic) continue;
    const { correct, total } = results.get(topic) ?? { correct: 0, total: 0 };
    results.set(topic, { correct: correct + Number(isCorrect(question, answers[question.id] ?? [])), total: total + 1 });
  }
  return [...results].map(([topic, score]) => ({ topic, score })).sort((a, b) => percent(a.score) - percent(b.score));
}

export type SuggestedTask = RevisionTask & { why: string };

/** The lessons and a scenario of the weakest topic, and the weakest quiz of the next one. */
export function suggestedTasks(studentId: string, progress: StudentProgress, test: Assessment): SuggestedTask[] {
  const [weakest, next] = topicResults(studentId, progress, test);
  const topic = weakest?.topic ?? test.topic ?? courses[0].topics[0];
  const tasks: SuggestedTask[] = [
    {
      kind: "lessons",
      id: topic.id,
      why: weakest ? `Suggested · ${weakest.score.total - weakest.score.correct} of ${weakest.score.total} questions wrong in the last attempt` : "Suggested · the topic of this test",
    },
  ];
  const [scenario] = topic.scenarios
    .map(({ id }) => ({ id, score: progress.scenarios[id]?.firstScore }))
    .sort((a, b) => (a.score ? percent(a.score) : 0) - (b.score ? percent(b.score) : 0));
  if (scenario) {
    tasks.push({ kind: "scenario", id: scenario.id, why: `Suggested · ${scenario.score ? `scenario score ${percent(scenario.score)}%` : "not played yet"}` });
  }
  const [quiz] = (next?.topic.lessons ?? [])
    .flatMap(({ id }) => {
      const score = progress.lessons[id]?.quiz?.firstScore;
      return score ? [{ id, score: percent(score) }] : [];
    })
    .sort((a, b) => a.score - b.score);
  if (quiz && next) tasks.push({ kind: "quiz", id: quiz.id, why: `Suggested · ${next.topic.title}, quiz score ${quiz.score}%` });
  return tasks;
}
