import type { CourseAccent } from "@/components/CourseChip/CourseChip";
import electrical from "@/content/courses/electrical.json";
import fire from "@/content/courses/fire.json";
import hazardous from "@/content/courses/hazardous.json";
import height from "@/content/courses/height.json";
import exam from "@/content/final-exam.json";
import { FINAL_EXAM, TOPIC_TEST } from "@/lib/training-rules";

export type Question = {
  id: string;
  type: "single" | "trueFalse" | "multiple" | "order";
  text: string;
  /** `feedback`: in a scenario, what the student reads after this choice instead of `why`. */
  options: { id: string; text: string; feedback?: string }[];
  /** The ids of the right options. For "order": all options in the right order. */
  correct: string[];
  /** Shown after the answer. */
  why: string;
  /** Only for the instructor. */
  level?: Level;
  /** When the instructor published it, and changed it last. The prepared content has none. */
  addedAt?: number;
  editedAt?: number;
};

export type Level = "basic" | "medium" | "hard";

export type Lesson = {
  id: string;
  title: string;
  minutes: number;
  summary: string;
  intro: string;
  sections: { heading: string; text: string }[];
  remember: string[];
  /** How many questions the quiz has when it is complete. */
  quizLength: number;
  quiz: Question[];
  /** The file name of a picture the instructor chose, or null for no picture. */
  cover?: string | null;
  addedAt?: number;
};

export type Scenario = {
  id: string;
  title: string;
  minutes: number;
  briefing: string;
  role: string;
  goal: string;
  /** The lessons it is based on. */
  lessonIds: string[];
  /** How many steps it has when it is complete. */
  stepCount: number;
  /** A step without a situation goes on from the step before it. */
  steps: { situation: string | null; question: Question }[];
  addedAt?: number;
};

export type Topic = {
  id: string;
  title: string;
  summary: string;
  lessons: Lesson[];
  scenarios: Scenario[];
  test: Question[];
};

export type CourseId = CourseAccent;

export type Course = { id: CourseId; title: string; summary: string; topics: Topic[] };

export const courses = [fire, electrical, height, hazardous] as Course[];
export const topics = courses.flatMap((course) => course.topics);
export const lessons = topics.flatMap((topic) => topic.lessons);
export const scenarios = topics.flatMap((topic) => topic.scenarios);
/** Every question of the final exam belongs to a topic, so the result can say what to revise. */
export const finalExam = exam as { title: string; questions: (Question & { topicId: string })[] };

export const findCourse = (id: string) => courses.find((course) => course.id === id);
/** All topics of a course, also what the instructor took out: the saved progress has them. */
export const allTopics = courses.map((course) => ({ course, topics: [...course.topics] }));

/** Where a question belongs: the quiz of a lesson, the test of a topic, or the final exam (the id is a topic). */
export type Place = { kind: "quiz" | "test" | "exam"; id: string };

/** What the instructor can change in a lesson, a question and a scenario. */
export type LessonEdit = Pick<Lesson, "title" | "minutes" | "intro" | "sections" | "remember" | "cover">;
export type QuestionEdit = Pick<Question, "text" | "options" | "correct" | "why" | "level"> & { at: number; step: number };
export type ScenarioEdit = Pick<Scenario, "title" | "briefing" | "role" | "goal" | "steps">;

/** `step` counts the changes of questions: an attempt remembers how many there were when it started. The day of the demo never changes, so times can’t tell. */
export type ContentChanges = {
  lessons: Record<string, LessonEdit>;
  scenarios: Record<string, ScenarioEdit>;
  /** Every version of a question, the oldest first: an attempt keeps the one it was taken with. */
  questions: Record<string, QuestionEdit[]>;
  /** Published by the instructor, the oldest first. */
  added: { place: Place; at: number; step: number; question: Question }[];
  /** Their texts are in `lessons` and `scenarios`. */
  newLessons: NewItem[];
  newScenarios: NewItem[];
};
export type NewItem = { id: string; topicId: string; at: number };

export const noContentChanges: ContentChanges = { lessons: {}, scenarios: {}, questions: {}, added: [], newLessons: [], newScenarios: [] };

/** New lessons and scenarios get one of these ids, so their pages exist before the browser knows them. */
const NEW_ITEMS = 10;
const newIds = (kind: string) => Array.from({ length: NEW_ITEMS }, (_, index) => `new-${kind}-${index + 1}`);
export const newLessonIds = newIds("lesson");
export const newScenarioIds = newIds("scenario");
/** Every id a page can have. */
export const lessonIds = [...lessons.map(({ id }) => id), ...newLessonIds];
export const scenarioIds = [...scenarios.map(({ id }) => id), ...newScenarioIds];

// the prepared content, to put everything back
const firstTopics = topics.map((topic) => ({
  topic,
  lessons: topic.lessons.map((lesson) => ({ lesson, first: { ...lesson }, quiz: lesson.quiz.map(({ id }) => id) })),
  scenarios: topic.scenarios.map((scenario) => ({ scenario, first: { ...scenario } })),
  test: topic.test.map(({ id }) => id),
}));
const firstExam = finalExam.questions.map(({ id, topicId }) => ({ id, topicId }));

type Known = { question: Question; place: Place; first: Question; edits: QuestionEdit[]; step: number };
const firstQuestions: Known[] = [
  ...lessons.flatMap(({ id, quiz }) => quiz.map((question) => ({ question, place: { kind: "quiz", id } as Place }))),
  ...topics.flatMap(({ id, test }) => test.map((question) => ({ question, place: { kind: "test", id } as Place }))),
  ...finalExam.questions.map((question) => ({ question, place: { kind: "exam", id: question.topicId } as Place })),
].map(({ question, place }) => ({ question, place, first: { ...question }, edits: [], step: 0 }));
const knownQuestions = new Map(firstQuestions.map((item) => [item.question.id, item]));

/** Also the ones that wait for something: a new lesson without a quiz, or a topic that was taken out. */
const knownLessons = new Map<string, { lesson: Lesson; topic: Topic }>();
const knownScenarios = new Map<string, { scenario: Scenario; topic: Topic }>();

export const findTopic = (id: string) => firstTopics.find(({ topic }) => topic.id === id)?.topic;
export const findLesson = (id: string) => knownLessons.get(id)?.lesson;
export const topicOfLesson = (id: string) => knownLessons.get(id)?.topic;
export const findScenario = (id: string) => knownScenarios.get(id)?.scenario;
export const topicOfScenario = (id: string) => knownScenarios.get(id)?.topic;
/** A question of a quiz, a topic test or the final exam, as it is now, with its first version. */
export const findQuestion = (id: string) => knownQuestions.get(id);
/** The topic of a question in the final exam. */
export const examTopicOf = (questionId: string) => {
  const place = knownQuestions.get(questionId)?.place;
  return place?.kind === "exam" ? findTopic(place.id) : undefined;
};

/** What the prepared students worked with: a later change does not reach their results. */
export const preparedLessons = ({ id }: Topic) => firstTopics.find(({ topic }) => topic.id === id)?.lessons.map(({ first }) => first) ?? [];
export const preparedScenarios = ({ id }: Topic) => firstTopics.find(({ topic }) => topic.id === id)?.scenarios.map(({ first }) => first) ?? [];
/** New lessons of a topic, also the ones students cannot see yet. */
export const newLessonsOf = (topicId: string) => [...knownLessons.values()].filter(({ lesson, topic }) => lesson.addedAt !== undefined && topic.id === topicId).map(({ lesson }) => lesson);

/** How many changes of questions there are now. */
export const contentStep = () => Math.max(0, ...[...knownQuestions.values()].flatMap(({ step, edits }) => [step, ...edits.map((edit) => edit.step)]));

/** A question as it was after so many changes. */
function versionAt(id: string, step: number): Question {
  const { question, first, edits } = knownQuestions.get(id)!;
  const edit = edits.findLast((item) => item.step <= step);
  if (edit === edits.at(-1)) return question;
  return { ...first, ...(edit && { ...edit, editedAt: edit.at }) };
}

const addedIds = (kind: Place["kind"], id: string, step: number) =>
  [...knownQuestions.values()]
    .filter((item) => item.place.kind === kind && item.place.id === id && item.step > 0 && item.step <= step)
    .map(({ question }) => question.id);

/** All questions of a topic test after so many changes, the new ones first. A test asks the first ones of them. */
export const testQuestionsAt = (topicId: string, step: number) => {
  const prepared = firstTopics.find(({ topic }) => topic.id === topicId)?.test ?? [];
  return [...addedIds("test", topicId, step).reverse(), ...prepared].map((id) => versionAt(id, step));
};

const topicIdsOfExam = [...new Set(firstExam.map(({ topicId }) => topicId))];

/** The final exam after so many changes. A new question takes the place of the last one of the same topic. */
export function examQuestionsAt(step: number) {
  const waiting = new Map(topicIdsOfExam.map((topicId) => [topicId, [...addedIds("exam", topicId, step).reverse(), ...firstExam.filter((item) => item.topicId === topicId).map(({ id }) => id)]]));
  return firstExam.map(({ topicId }) => {
    const question = versionAt(waiting.get(topicId)!.shift()!, step);
    return Object.assign(question, { topicId });
  });
}

const replace = <T>(list: T[], next: T[]) => list.splice(0, list.length, ...next);

/**
 * Only for `lib/training-changes.ts`. The lists above change in place, so the whole app shows the new training.
 * `order`: the topics of a course that changed, in their order. A topic that is not in it is taken out.
 */
export function applyContent(order: Partial<Record<CourseId, string[]>>, changes: Partial<ContentChanges> = {}) {
  const { lessons: lessonEdits, scenarios: scenarioEdits, questions, added, newLessons, newScenarios } = { ...noContentChanges, ...changes };

  knownQuestions.clear();
  const newQuestions = added.map(({ place, at, step, question }): Known => ({ question: { ...question }, place, first: { ...question, addedAt: at }, edits: [], step }));
  for (const item of [...firstQuestions, ...newQuestions]) {
    item.edits = questions[item.question.id] ?? [];
    const edit = item.edits.at(-1);
    Object.assign(item.question, { level: undefined, addedAt: undefined, editedAt: undefined }, item.first, edit && { ...edit, editedAt: edit.at });
    knownQuestions.set(item.question.id, item);
  }

  knownLessons.clear();
  knownScenarios.clear();
  const quizOf = (id: string, prepared: string[]) => [...prepared, ...addedIds("quiz", id, Infinity)].map((questionId) => versionAt(questionId, Infinity));
  for (const { topic, lessons: ownLessons, scenarios: ownScenarios } of firstTopics) {
    for (const { lesson, first, quiz } of ownLessons) {
      Object.assign(lesson, { cover: undefined }, first, lessonEdits[lesson.id], { quiz: quizOf(lesson.id, quiz) });
      knownLessons.set(lesson.id, { lesson, topic });
    }
    for (const { scenario, first } of ownScenarios) {
      const edit = scenarioEdits[scenario.id];
      Object.assign(scenario, first, edit, edit && { stepCount: edit.steps.length });
      knownScenarios.set(scenario.id, { scenario, topic });
    }
    const lessonsHere = newLessons.flatMap(({ id, topicId, at }): Lesson[] => {
      const edit = lessonEdits[id];
      return edit && topicId === topic.id ? [{ id, summary: "", quizLength: 0, ...edit, quiz: quizOf(id, []), addedAt: at }] : [];
    });
    const scenariosHere = newScenarios.flatMap(({ id, topicId, at }): Scenario[] => {
      const edit = scenarioEdits[id];
      if (!edit || topicId !== topic.id) return [];
      const { length } = edit.steps;
      return [{ id, minutes: length, lessonIds: ownLessons.map(({ lesson }) => lesson.id), stepCount: length, ...edit, addedAt: at }];
    });
    for (const lesson of lessonsHere) knownLessons.set(lesson.id, { lesson, topic });
    for (const scenario of scenariosHere) knownScenarios.set(scenario.id, { scenario, topic });
    // a lesson is done when its quiz is finished: without a quiz students do not see it yet
    replace(topic.lessons, [...ownLessons.map(({ lesson }) => lesson), ...lessonsHere.filter(({ quiz }) => quiz.length > 0)]);
    replace(topic.scenarios, [...ownScenarios.map(({ scenario }) => scenario), ...scenariosHere]);
    replace(topic.test, testQuestionsAt(topic.id, Infinity));
  }
  replace(finalExam.questions, examQuestionsAt(Infinity));

  for (const { course, topics: all } of allTopics) {
    const ids = order[course.id];
    replace(course.topics, ids ? ids.flatMap((id) => all.find((topic) => topic.id === id) ?? []) : all);
  }
  replace(topics, courses.flatMap((course) => course.topics));
  replace(lessons, topics.flatMap((topic) => topic.lessons));
  replace(scenarios, topics.flatMap((topic) => topic.scenarios));
}

applyContent({});

/** What is still to be written, per topic. */
export function contentGaps(topic: Topic) {
  const sum = (values: number[]) => values.reduce((total, value) => total + value, 0);
  return {
    lessonTexts: topic.lessons.filter((lesson) => lesson.sections.length === 0).length,
    quizQuestions: sum(topic.lessons.map((lesson) => lesson.quizLength - lesson.quiz.length)),
    scenarios: topic.scenarios.filter((scenario) => scenario.steps.length === 0 || scenario.steps.length !== scenario.stepCount)
      .length,
    testQuestions: TOPIC_TEST.questions - topic.test.length,
  };
}

export const missingExamQuestions = () => FINAL_EXAM.questions - finalExam.questions.length;
