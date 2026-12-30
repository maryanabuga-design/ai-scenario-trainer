import type { Place, Question } from "@/lib/content";
import { isRecord } from "@/lib/stored-value";

/** Writing and changing questions. A question in a form can have empty parts. */

export const isPlace = (value: unknown): value is Place => isRecord(value) && ["quiz", "test", "exam"].includes(value.kind as string) && typeof value.id === "string";

/** Has the parts of a question. An edit has the same ones without `id` and `type`. */
export const isQuestion = (value: unknown): value is Question =>
  isRecord(value) &&
  typeof value.text === "string" &&
  typeof value.why === "string" &&
  Array.isArray(value.correct) &&
  Array.isArray(value.options) &&
  value.options.every((option) => isRecord(option) && typeof option.id === "string" && typeof option.text === "string");

export const typeNames: Record<Question["type"], string> = {
  single: "Single choice",
  multiple: "Choose all that apply",
  order: "Put in order",
  trueFalse: "True or false",
};

const OPTION_IDS = ["a", "b", "c", "d"];
export const optionLetter = (index: number) => String.fromCharCode(65 + index);

export const emptyQuestion = (id: string): Question => ({ id, type: "single", text: "", options: OPTION_IDS.map((option) => ({ id: option, text: "" })), correct: [], why: "" });

/** The answers in the order of the form: the steps of "Put in order" stand in their right order. */
export const formOptions = ({ type, options, correct }: Question) =>
  type === "order" ? correct.flatMap((id) => options.find((option) => option.id === id) ?? []) : options;

/** Keeps the texts of the answers when they fit the new type. */
export function changeType(question: Question, type: Question["type"]): Question {
  if (type === "trueFalse") {
    return { ...question, type, correct: [], options: [{ id: "true", text: "True" }, { id: "false", text: "False" }] };
  }
  const options = question.type === "trueFalse" ? emptyQuestion("").options : formOptions(question);
  const correct = type === "order" ? options.map(({ id }) => id) : question.type === "order" || (type === "single" && question.correct.length > 1) ? [] : question.correct;
  return { ...question, type, options, correct };
}

/** Nothing written yet. */
export const isBlank = ({ type, text, options, why }: Question) => !text.trim() && !why.trim() && (type === "trueFalse" || options.every((option) => !option.text.trim()));

export type QuestionErrors = { text?: string; answers?: string; why?: string };

/** What is missing, or an empty object when the question is ready. */
export function questionErrors({ type, text, options, correct, why }: Question): QuestionErrors {
  const filled = options.filter((option) => option.text.trim());
  const right = filled.filter(({ id }) => correct.includes(id)).length;
  const least = type === "order" ? 3 : 2;
  const texts = new Set(filled.map((option) => option.text.trim().toLowerCase()));
  const answers =
    filled.length < least
      ? `Write at least ${least} ${type === "order" ? "steps" : "answers"}.`
      : texts.size < filled.length
        ? "Two answers are the same."
        : right === 0
          ? type === "multiple"
            ? "Mark the correct answers."
            : "Mark one answer as correct."
          : undefined;
  return {
    ...(!text.trim() && { text: "Write the question." }),
    ...(answers && { answers }),
    ...(!why.trim() && { why: "Write why the answer is right." }),
  };
}

const MOST_BYTES = 5 * 1024 * 1024;

/** Can we take this file? */
export function fileError({ name, size }: { name: string; size: number }) {
  if (!/\.(xlsx|csv)$/i.test(name)) return "Choose an Excel (.xlsx) or a CSV file.";
  if (size > MOST_BYTES) return "This file is too big. Choose one up to 5 MB.";
  return size === 0 ? "This file is empty. Choose another one." : null;
}

export const isReady = (question: Question) => Object.keys(questionErrors(question)).length === 0;

/** Without spaces around the texts and without empty answers. */
export function tidyQuestion(question: Question): Question {
  const options = question.options.flatMap((option) => {
    const text = option.text.trim();
    const feedback = option.feedback?.trim();
    return text ? [{ id: option.id, text, ...(feedback && { feedback }) }] : [];
  });
  const correct = question.correct.filter((id) => options.some((option) => option.id === id));
  // the student must not find the steps in the right order
  const inOrder = question.type === "order" && options.every(({ id }, index) => correct[index] === id);
  return { ...question, text: question.text.trim(), why: question.why.trim(), options: inOrder ? [...options.slice(1), options[0]] : options, correct };
}
