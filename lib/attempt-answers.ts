import { questionsOf, type Assessment } from "@/lib/assessment";
import { courses, finalExam, findTopic, type Lesson, type Question } from "@/lib/content";
import type { Attempt, Practice, StudentProgress } from "@/lib/progress";
import { practiceScore } from "@/lib/readiness";
import { isCorrect, type Score } from "@/lib/scoring";

const hash = (text: string) => [...text].reduce((sum, letter) => (sum * 31 + letter.charCodeAt(0)) % 100_003, 7);

/** 0 to 99, always the same for a text and very different for two similar ones. */
function draw(text: string) {
  const mix = (value: number, by: number) => Math.imul(value ^ (value >>> 9), by) >>> 0;
  return (mix(mix(hash(text), 2_654_435_761), 1_597_334_677) >>> 8) % 100;
}

/** Some questions are harder for everybody, the rest depends on the student. */
const difficulty = (student: string, questionId: string) => draw(student + questionId) + draw(questionId) / 2;

const examTopics = new Map(finalExam.questions.map(({ id, topicId }) => [id, topicId]));

/** The topic of a question in the final exam. */
export const examTopicOf = (questionId: string) => findTopic(examTopics.get(questionId) ?? "");

function wrongAnswer({ id, type, options, correct }: Question, seed: number) {
  if (type === "order") return [correct[1], correct[0], ...correct.slice(2)];
  if (type === "multiple" && correct.length > 1) return correct.filter((_, index) => index !== seed % correct.length);
  const others = options.filter(({ id }) => !correct.includes(id));
  // one of the wrong answers is the usual mistake, for some questions more than for others
  const usual = draw(id);
  return [others[(seed % 100 < 40 + usual / 2 ? usual : seed) % others.length].id];
}

/** Some questions are harder for everybody. Most mistakes are in the weakest course of the student, but never a whole topic wrong when it can be avoided. */
function mistakesOf(studentId: string, progress: StudentProgress, questions: Question[], { correct, total }: Score) {
  const courseScores = new Map(courses.map((course) => [course, practiceScore(progress, course.topics) ?? 0]));
  const lowest = Math.min(...courseScores.values());
  const courseOf = (question: Question) => courses.find(({ topics }) => topics.some(({ id }) => id === groupOf(question)));
  const scoreOf = (question: Question) => courseScores.get(courseOf(question) ?? courses[0]) ?? 0;
  const groupOf = ({ id }: Question) => examTopicOf(id)?.id ?? "";
  const order = questions
    .map((question) => ({ question, order: difficulty(`${studentId}-${correct}-`, question.id) + 3 * scoreOf(question) }))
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

/** The questions a student got wrong in the first try at a quiz. Without saved answers they are made up from the score. */
export function firstQuizMistakes(studentId: string, { quiz }: Lesson, practice: Practice | undefined) {
  const { firstScore, doneAt, last } = practice ?? {};
  if (!firstScore) return null;
  if (last && last.at === doneAt) return quiz.filter((question) => !isCorrect(question, last.answers[question.id] ?? []));
  return quiz
    .toSorted((a, b) => difficulty(studentId, a.id) - difficulty(studentId, b.id))
    .slice(0, firstScore.total - firstScore.correct);
}

/**
 * The answers of an attempt. The prepared attempts have only a score: their answers are made up from it, always the
 * same ones. Null for an attempt that was left.
 */
export function answersOf(studentId: string, progress: StudentProgress, test: Assessment, attempt: Attempt): Record<string, string[]> | null {
  if (!attempt.score) return null;
  if (attempt.answers) return attempt.answers;
  const questions = questionsOf(test, attempt);
  const mistakes = mistakesOf(studentId, progress, questions, attempt.score);
  return Object.fromEntries(
    questions.map((question) => [question.id, mistakes.has(question.id) ? wrongAnswer(question, draw(studentId + question.id)) : question.correct]),
  );
}
