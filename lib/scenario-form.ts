import type { Question, Scenario } from "@/lib/content";
import { tidyQuestion } from "@/lib/question-form";

/** A step in the editor. The explanation of the step is the feedback of its right choice. */
export type StepRow = { key: number; situation: string; question: Question };

export const stepRows = (steps: Scenario["steps"]): StepRow[] =>
  steps.map(({ situation, question }, key) => ({
    key,
    situation: situation ?? "",
    question: { ...question, options: question.options.map((option) => (question.correct.includes(option.id) ? { ...option, feedback: option.feedback ?? question.why } : option)) },
  }));

export const emptyStep = (key: number): StepRow => ({
  key,
  situation: "",
  question: { id: `new-step-s${Date.now()}`, type: "single", text: "What do you do?", options: ["a", "b", "c"].map((id) => ({ id, text: "" })), correct: [], why: "" },
});

const rightOf = ({ options, correct }: Question) => options.find(({ id }) => correct.includes(id));

export function stepErrors({ situation, question }: StepRow, index: number): { situation?: string; text?: string; choices?: string } {
  const right = rightOf(question);
  const filled = question.options.filter(({ text }) => text.trim());
  const choices =
    filled.length < 2 ? "Write at least 2 choices." : !right?.text.trim() ? "Mark the right choice." : !right.feedback?.trim() ? "Write the feedback of the right choice." : undefined;
  return {
    ...(index === 0 && !situation.trim() && { situation: "Write what happens first." }),
    ...(!question.text.trim() && { text: "Write the question." }),
    ...(choices && { choices }),
  };
}

export const scenarioSteps = (rows: StepRow[]): Scenario["steps"] =>
  rows.map(({ situation, question }) => ({ situation: situation.trim() || null, question: tidyQuestion({ ...question, why: rightOf(question)?.feedback ?? question.why }) }));
