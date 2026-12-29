import type { Question } from "@/lib/content";
import type { Practice } from "@/lib/progress";
import { scoreAnswers, type Score } from "@/lib/scoring";

/** The first question without an answer, or 0 when nothing is answered yet. */
export function nextQuestion(questions: Question[], practice: Practice | undefined) {
  const index = questions.findIndex(({ id }) => !practice?.answers?.[id]);
  return Math.max(index, 0);
}

export const answeredCount = (questions: Question[], practice: Practice | undefined) =>
  questions.filter(({ id }) => practice?.answers?.[id]).length;

/** Saves one answer. The last one finishes the try; only the first try sets `firstScore`. */
export function answerQuestion(
  practice: Practice | undefined,
  questions: Question[],
  questionId: string,
  answer: string[],
  now: number,
): Practice {
  const { firstScore, doneAt, last } = practice ?? {};
  const answers = { ...practice?.answers, [questionId]: answer };
  if (questions.some(({ id }) => !answers[id])) return { ...practice, answers, answeredAt: now };
  const score = scoreAnswers(questions, answers);
  return {
    firstScore: firstScore ?? score,
    doneAt: firstScore ? doneAt : now,
    last: { answers, at: Math.max(now, (last?.at ?? 0) + 1), score },
  };
}

/** Clears the unfinished try. Finished ones stay. */
export function startOver({ firstScore, doneAt, last }: Practice): Practice {
  return { ...(firstScore && { firstScore, doneAt }), ...(last && { last }) };
}

/** The questions of a finished try: the instructor can add more later. */
export const triedQuestions = <T>(items: T[], { answers }: { answers: Record<string, string[]> }, idOf: (item: T) => string) => items.filter((item) => answers[idOf(item)]);

/** The score of the last finished try, or undefined when there is none. A later change of a question does not change it. */
export function latestScore(practice: Practice | undefined, questions: Question[]): Score | undefined {
  const last = practice?.last;
  return last ? (last.score ?? scoreAnswers(triedQuestions(questions, last, ({ id }) => id), last.answers)) : practice?.firstScore;
}

export const isRetake = ({ doneAt, last }: Practice) => last !== undefined && last.at !== doneAt;
