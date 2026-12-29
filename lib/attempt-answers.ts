import type { Assessment } from "@/lib/assessment";
import { courses, finalExam, findTopic, type Question } from "@/lib/content";
import type { Attempt, StudentProgress } from "@/lib/progress";
import { practiceScore } from "@/lib/readiness";
import type { Score } from "@/lib/scoring";

const hash = (text: string) => [...text].reduce((sum, letter) => (sum * 31 + letter.charCodeAt(0)) % 100_003, 7);

const examTopics = new Map(finalExam.questions.map(({ id, topicId }) => [id, topicId]));

/** The topic of a question in the final exam. */
export const examTopicOf = (questionId: string) => findTopic(examTopics.get(questionId) ?? "");

function wrongAnswer({ type, options, correct }: Question, seed: number) {
  if (type === "order") return [correct[1], correct[0], ...correct.slice(2)];
  if (type === "multiple" && correct.length > 1) return correct.slice(1);
  const others = options.filter(({ id }) => !correct.includes(id));
  return [others[seed % others.length].id];
}

/** Most mistakes are in the weakest course of the student, but never a whole topic wrong when it can be avoided. */
function mistakesOf(studentId: string, progress: StudentProgress, { questions }: Assessment, { correct, total }: Score) {
  const courseScores = new Map(courses.map((course) => [course, practiceScore(progress, course.topics) ?? 0]));
  const lowest = Math.min(...courseScores.values());
  const courseOf = (question: Question) => courses.find(({ topics }) => topics.some(({ id }) => id === groupOf(question)));
  const scoreOf = (question: Question) => courseScores.get(courseOf(question) ?? courses[0]) ?? 0;
  const groupOf = ({ id }: Question) => examTopicOf(id)?.id ?? "";
  const order = questions
    .map((question) => ({ question, order: (hash(`${studentId}-${correct}-${question.id}`) % 100) + 3 * scoreOf(question) }))
    .sort((a, b) => a.order - b.order)
    .map(({ question }) => question);

  const wrong: Question[] = [];
  const later: Question[] = [];
  for (const question of order) {
    const group = groupOf(question);
    const inGroup = questions.filter((other) => groupOf(other) === group).length;
    const wrongInGroup = wrong.filter((other) => groupOf(other) === group).length;
    const most = inGroup * (scoreOf(question) === lowest ? 2 / 3 : 1 / 2);
    (wrongInGroup + 1 <= most ? wrong : later).push(question);
  }
  return new Set([...wrong, ...later].slice(0, total - correct).map(({ id }) => id));
}

/**
 * The answers of an attempt. The prepared attempts have only a score: their answers are made up from it, always the
 * same ones. Null for an attempt that was left.
 */
export function answersOf(studentId: string, progress: StudentProgress, test: Assessment, attempt: Attempt): Record<string, string[]> | null {
  if (!attempt.score) return null;
  if (attempt.answers) return attempt.answers;
  const mistakes = mistakesOf(studentId, progress, test, attempt.score);
  return Object.fromEntries(
    test.questions.map((question) => [question.id, mistakes.has(question.id) ? wrongAnswer(question, hash(studentId + question.id)) : question.correct]),
  );
}
