import prepared from "@/content/content-drafts.json";
import example from "@/content/example-import.json";
import { findLesson, findTopic, topicOfLesson, type Place, type Question } from "@/lib/content";
import { isPlace, isQuestion } from "@/lib/question-form";
import { isRecord } from "@/lib/stored-value";

/** A question that is not published. */
export type Draft = {
  id: string;
  place: Place;
  question: Question;
  /** Its row, when it comes from a file: only these questions are checked. */
  row?: number;
  /** When the file was checked. */
  checkedAt?: number;
  /** The topic the file gives for it. */
  about?: string;
};

export const preparedDrafts = prepared as Draft[];

/** Nothing saved yet: the prepared ones. */
export const cleanDrafts = (saved: unknown): Draft[] =>
  Array.isArray(saved)
    ? saved.filter((item): item is Draft => isRecord(item) && typeof item.id === "string" && isPlace(item.place) && isQuestion(item.question))
    : preparedDrafts;

export const topicOfPlace = ({ kind, id }: Place) => (kind === "quiz" ? topicOfLesson(id) : findTopic(id));

/** "Moving through smoke", "Evacuation test" or "Final exam". */
export function placeTitle({ kind, id }: Place) {
  if (kind === "exam") return "Final exam";
  return kind === "quiz" ? (findLesson(id)?.title ?? "") : `${findTopic(id)?.title} test`;
}

/** "Evacuation · Moving through smoke" */
export const placeName = (place: Place) => `${topicOfPlace(place)?.title ?? ""} · ${placeTitle(place)}`;

export type Problem = { kind: "noAnswer" | "mismatch"; title: string; text: string };

/** What our check found in a question from a file. */
export function problemOf({ row, about, place, question }: Draft): Problem | null {
  if (row === undefined) return null;
  if (question.correct.length === 0) return { kind: "noAnswer", title: "No answer is marked as correct", text: "Choose the right one below." };
  const topic = topicOfPlace(place);
  if (about && about !== topic?.id) {
    return { kind: "mismatch", title: `This is about ${findTopic(about)?.title}, not ${placeTitle(place)}`, text: "Choose the topic and the lesson it belongs to." };
  }
  return null;
}

type Row = { row: number; type: Question["type"]; text: string; options: string[]; correct: number[]; why: string; about?: string };

export const newDraftId = () => `draft-${Date.now()}`;

/** The prepared result of the file check: the app does not read the file of the instructor. */
export const exampleFile = {
  name: example.file,
  place: { kind: "quiz", id: example.lessonId } as Place,
  drafts: (example.questions as Row[]).map(({ row, type, text, options, correct, why, about }): Draft => {
    const ids = type === "trueFalse" ? ["true", "false"] : ["a", "b", "c", "d"];
    return {
      id: `file-${row}`,
      row,
      ...(about && { about }),
      place: { kind: "quiz", id: example.lessonId },
      question: { id: `file-${row}`, type, text, options: options.map((option, index) => ({ id: ids[index], text: option })), correct: correct.map((index) => ids[index]), why },
    };
  }),
};
