import { contentStep, findQuestion, newLessonIds, newScenarioIds, type LessonEdit, type Place, type Question, type ScenarioEdit } from "@/lib/content";
import type { Draft } from "@/lib/content-drafts";
import { tidyQuestion } from "@/lib/question-form";
import { changeTraining, readTrainingChanges } from "@/lib/training-changes";

/** What the instructor saves in Content. */

/** New questions, live at once. The drafts they come from are gone. */
export function publishQuestions(items: { place: Place; question: Question }[], now: number, draftIds: string[] = []) {
  const { added, drafts } = readTrainingChanges();
  const step = contentStep() + 1;
  changeTraining({
    added: [...added, ...items.map(({ place, question }, index) => ({ place, at: now, step, question: { ...tidyQuestion(question), id: `new-question-${added.length + index + 1}` } }))],
    drafts: drafts.filter(({ id }) => !draftIds.includes(id)),
  });
}

/** A new version of a question: attempts that started before keep the old one. */
export function saveQuestion(question: Question, now: number) {
  const { questions } = readTrainingChanges();
  const { text, options, correct, why, level } = tidyQuestion(question);
  const edit = { text, options, correct, why, ...(level && { level }), at: now, step: contentStep() + 1 };
  changeTraining({ questions: { ...questions, [question.id]: [...(findQuestion(question.id)?.edits ?? []), edit] } });
}

const firstFree = (ids: string[], used: { id: string }[]) => ids.find((id) => !used.some((item) => item.id === id));

/** Returns the id, or undefined when there is no place for one more. Without `id` it is a new lesson. */
export function saveLesson(edit: LessonEdit, topicId: string, now: number, id?: string) {
  const { lessons, newLessons } = readTrainingChanges();
  const lessonId = id ?? firstFree(newLessonIds, newLessons);
  if (!lessonId) return undefined;
  changeTraining({ lessons: { ...lessons, [lessonId]: edit }, ...(!id && { newLessons: [...newLessons, { id: lessonId, topicId, at: now }] }) });
  return lessonId;
}

export function saveScenario(edit: ScenarioEdit, topicId: string, now: number, id?: string) {
  const { scenarios, newScenarios } = readTrainingChanges();
  const scenarioId = id ?? firstFree(newScenarioIds, newScenarios);
  if (!scenarioId) return undefined;
  changeTraining({ scenarios: { ...scenarios, [scenarioId]: edit }, ...(!id && { newScenarios: [...newScenarios, { id: scenarioId, topicId, at: now }] }) });
  return scenarioId;
}

/** Changes a draft, or adds it at the end. */
export function saveDraft(draft: Draft) {
  const { drafts } = readTrainingChanges();
  const isThere = drafts.some(({ id }) => id === draft.id);
  changeTraining({ drafts: isThere ? drafts.map((item) => (item.id === draft.id ? draft : item)) : [...drafts, draft] });
}

export const addDrafts = (list: Draft[]) => changeTraining({ drafts: [...readTrainingChanges().drafts, ...list] });
export const removeDraft = (draftId: string) => changeTraining({ drafts: readTrainingChanges().drafts.filter(({ id }) => id !== draftId) });
