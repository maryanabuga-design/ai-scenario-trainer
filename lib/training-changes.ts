import { applyContent, courses, type CourseId, type LessonEdit } from "@/lib/content";
import { isRecord, storedValue, subscribe } from "@/lib/stored-value";
import { applyRules, firstRules, type Rules, type RuleId } from "@/lib/training-rules";

/** What students read about a change in their notifications. */
export type TrainingNews = { title: string; text: string; at: number };

/** A topic without lessons: only the instructor sees it. `after` is a topic of the course, or null for the first place. */
export type NewTopic = { id: string; courseId: CourseId; title: string; after: string | null };

export type AutoReminder = "inactive" | "deadline" | "examReady" | "invite";

/** Everything the instructor changed in the training, on top of the prepared content. */
export type TrainingChanges = {
  deadline?: number;
  rules: Partial<Rules>;
  /** The topics of a course in their new order, without the ones taken out. */
  order: Partial<Record<CourseId, string[]>>;
  newTopics: NewTopic[];
  lessons: Record<string, LessonEdit>;
  reminders: Record<AutoReminder, boolean>;
  news: TrainingNews[];
};

const nothing: TrainingChanges = {
  rules: {},
  order: {},
  newTopics: [],
  lessons: {},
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

const pick = <T>(value: unknown, fits: (item: unknown) => item is T) =>
  Object.fromEntries(Object.entries(isRecord(value) ? value : {}).filter((entry): entry is [string, T] => fits(entry[1])));

export function cleanChanges(saved: unknown): TrainingChanges {
  if (!isRecord(saved)) return nothing;
  const { deadline, rules, order, newTopics, lessons, reminders, news } = saved;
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
    reminders: { ...nothing.reminders, ...known(pick(reminders, isSwitch), Object.keys(nothing.reminders)) },
    news: Array.isArray(news) ? news.filter((item): item is TrainingNews => isRecord(item) && typeof item.title === "string" && typeof item.at === "number") : [],
  };
}

const store = storedValue<TrainingChanges>("training-changes", cleanChanges);

function apply() {
  const { deadline, rules, order, lessons } = store.read();
  applyRules(rules, deadline);
  applyContent(order, lessons);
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
export const hasChanges = ({ deadline, rules, order, newTopics, lessons }: TrainingChanges) =>
  deadline !== undefined || newTopics.length > 0 || [rules, order, lessons].some((item) => Object.keys(item).length > 0);
