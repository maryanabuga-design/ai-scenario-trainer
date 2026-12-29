import { cleanDrafts, preparedDrafts, type Draft } from "@/lib/content-drafts";
import { applyContent, courses, noContentChanges, type ContentChanges, type CourseId, type LessonEdit, type NewItem, type ScenarioEdit } from "@/lib/content";
import { isPlace, isQuestion } from "@/lib/question-form";
import { isRecord, storedValue, subscribe } from "@/lib/stored-value";
import { applyRules, firstRules, type Rules, type RuleId } from "@/lib/training-rules";

/** What students read about a change in their notifications. */
export type TrainingNews = { title: string; text: string; at: number };

/** A topic without lessons: only the instructor sees it. `after` is a topic of the course, or null for the first place. */
export type NewTopic = { id: string; courseId: CourseId; title: string; after: string | null };

export type AutoReminder = "inactive" | "deadline" | "examReady" | "invite";

/** Everything the instructor changed in the training, on top of the prepared content. */
export type TrainingChanges = ContentChanges & {
  deadline?: number;
  rules: Partial<Rules>;
  /** The topics of a course in their new order, without the ones taken out. */
  order: Partial<Record<CourseId, string[]>>;
  newTopics: NewTopic[];
  /** Questions that are not published. */
  drafts: Draft[];
  reminders: Record<AutoReminder, boolean>;
  news: TrainingNews[];
};

const nothing: TrainingChanges = {
  rules: {},
  order: {},
  newTopics: [],
  ...noContentChanges,
  drafts: preparedDrafts,
  reminders: { inactive: true, deadline: true, examReady: true, invite: false },
  news: [],
};

const isTexts = (value: unknown): value is string[] => Array.isArray(value) && value.every((item) => typeof item === "string");
const isLessonEdit = (value: unknown): value is LessonEdit =>
  isRecord(value) &&
  typeof value.title === "string" &&
  typeof value.intro === "string" &&
  typeof value.minutes === "number" &&
  isTexts(value.remember) &&
  Array.isArray(value.sections) &&
  value.sections.every((section) => isRecord(section) && typeof section.heading === "string" && typeof section.text === "string");

const isScenarioEdit = (value: unknown): value is ScenarioEdit =>
  isRecord(value) && typeof value.title === "string" && typeof value.briefing === "string" && Array.isArray(value.steps) && value.steps.every((step) => isRecord(step) && isQuestion(step.question));
const isNewItem = (value: unknown): value is NewItem => isRecord(value) && typeof value.id === "string" && typeof value.topicId === "string" && typeof value.at === "number";
const isAdded = (value: unknown): value is ContentChanges["added"][number] => isRecord(value) && isPlace(value.place) && isQuestion(value.question) && typeof value.at === "number";

const listOf = <T>(value: unknown, fits: (item: unknown) => item is T) => (Array.isArray(value) ? value.filter(fits) : []);
const pick = <T>(value: unknown, fits: (item: unknown) => item is T) =>
  Object.fromEntries(Object.entries(isRecord(value) ? value : {}).filter((entry): entry is [string, T] => fits(entry[1])));

export function cleanChanges(saved: unknown): TrainingChanges {
  if (!isRecord(saved)) return nothing;
  const { deadline, rules, order, newTopics, lessons, reminders, news, scenarios, questions, added, newLessons, newScenarios, drafts } = saved;
  const isNumber = (item: unknown): item is number => typeof item === "number" && item > 0;
  const isSwitch = (item: unknown): item is boolean => typeof item === "boolean";
  const known = <T>(list: Record<string, T>, keys: string[]) => Object.fromEntries(Object.entries(list).filter(([key]) => keys.includes(key)));
  return {
    ...(isNumber(deadline) && { deadline }),
    rules: known(pick(rules, isNumber), Object.keys(firstRules)) as Partial<Rules>,
    order: known(
      pick(order, (item): item is string[] => isTexts(item) && item.length > 0),
      courses.map(({ id }) => id),
    ),
    newTopics: Array.isArray(newTopics) ? newTopics.filter((item): item is NewTopic => isRecord(item) && typeof item.id === "string" && typeof item.title === "string") : [],
    lessons: pick(lessons, isLessonEdit),
    scenarios: pick(scenarios, isScenarioEdit),
    questions: pick(questions, (list): list is ContentChanges["questions"][string] => Array.isArray(list) && list.length > 0 && list.every((edit) => isQuestion(edit) && "at" in edit)),
    added: listOf(added, isAdded),
    newLessons: listOf(newLessons, isNewItem),
    newScenarios: listOf(newScenarios, isNewItem),
    drafts: cleanDrafts(drafts),
    reminders: { ...nothing.reminders, ...known(pick(reminders, isSwitch), Object.keys(nothing.reminders)) },
    news: Array.isArray(news) ? news.filter((item): item is TrainingNews => isRecord(item) && typeof item.title === "string" && typeof item.at === "number") : [],
  };
}

const store = storedValue<TrainingChanges>("training-changes", cleanChanges);

function apply() {
  const { deadline, rules, order, ...changes } = store.read();
  applyRules(rules, deadline);
  applyContent(order, changes);
}

// before the first screen is drawn, and before the screens hear about a change
if (typeof window !== "undefined") {
  subscribe(apply);
  apply();
}

/** Also draws the screen again after a change. */
export function useTrainingChanges() {
  const saved = store.useValue();
  return saved === "loading" ? nothing : saved;
}

export const readTrainingChanges = () => store.read();
export const clearTrainingChanges = () => store.clear();

/** Saves a change. With `news` the students get a notification. */
export function changeTraining(change: Partial<TrainingChanges>, news?: TrainingNews) {
  const changes = store.read();
  store.write({ ...changes, ...change, ...(news && { news: [...changes.news, news] }) });
}

export const changeRule = (id: RuleId, value: number, news: TrainingNews) =>
  changeTraining({ rules: { ...store.read().rules, [id]: value } }, news);

/** Is there anything to put back? The automatic reminders are a setting and stay. */
export const hasChanges = ({ deadline, rules, order, newTopics, lessons, scenarios, questions, added, newLessons, newScenarios, drafts }: TrainingChanges) =>
  deadline !== undefined ||
  [newTopics, added, newLessons, newScenarios].some((list) => list.length > 0) ||
  [rules, order, lessons, scenarios, questions].some((item) => Object.keys(item).length > 0) ||
  JSON.stringify(drafts) !== JSON.stringify(preparedDrafts);
