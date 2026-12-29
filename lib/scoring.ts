import type { Question } from "@/lib/content";
import { PASS_MARK } from "@/lib/training-rules";

/** `passMark`: only when it was not the usual one. A later change of the rule does not change a result. */
export type Score = { correct: number; total: number; passMark?: number };

/** An answer is the chosen option ids. For "order" their order counts, for the other types it does not. */
export function isCorrect(question: Question, answer: string[]) {
  const [given, right] =
    question.type === "order" ? [answer, question.correct] : [[...answer].sort(), [...question.correct].sort()];
  return given.length === right.length && given.every((id, index) => id === right[index]);
}

/** Questions without an answer count as wrong. */
export function scoreAnswers(questions: Question[], answers: Record<string, string[]>): Score {
  return {
    correct: questions.filter((question) => isCorrect(question, answers[question.id] ?? [])).length,
    total: questions.length,
  };
}

/** Rounded for display only: whether it is a pass is decided by `isPass`. */
export function percent({ correct, total }: Score) {
  return total === 0 ? 0 : Math.round((correct / total) * 100);
}

export function isPass({ correct, total, passMark = PASS_MARK }: Score) {
  return total > 0 && correct * 100 >= passMark * total;
}
