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
  options: { id: string; text: string }[];
  /** The ids of the right options. For "order": all options in the right order. */
  correct: string[];
  /** Shown after the answer. */
  why: string;
};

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
const everyTopic = [...topics];
const firstLessons = lessons.map((lesson) => ({ lesson, first: { ...lesson } }));
const everyScenario = [...scenarios];

export const findTopic = (id: string) => everyTopic.find((topic) => topic.id === id);
export const findLesson = (id: string) => firstLessons.find(({ lesson }) => lesson.id === id)?.lesson;
export const topicOfLesson = (id: string) => everyTopic.find((topic) => topic.lessons.some((lesson) => lesson.id === id));
export const findScenario = (id: string) => everyScenario.find((scenario) => scenario.id === id);

/** What the instructor can change in a lesson. */
export type LessonEdit = Pick<Lesson, "title" | "minutes" | "intro" | "sections" | "remember">;

const replace = <T>(list: T[], next: T[]) => list.splice(0, list.length, ...next);

/**
 * Only for `lib/training-changes.ts`. The lists above change in place, so the whole app shows the new training.
 * `order`: the topics of a course that changed, in their order. A topic that is not in it is taken out.
 */
export function applyContent(order: Partial<Record<CourseId, string[]>>, edits: Record<string, LessonEdit>) {
  for (const { course, topics: all } of allTopics) {
    const ids = order[course.id];
    replace(course.topics, ids ? ids.flatMap((id) => all.find((topic) => topic.id === id) ?? []) : all);
  }
  for (const { lesson, first } of firstLessons) Object.assign(lesson, first, edits[lesson.id]);
  replace(topics, courses.flatMap((course) => course.topics));
  replace(lessons, topics.flatMap((topic) => topic.lessons));
  replace(scenarios, topics.flatMap((topic) => topic.scenarios));
}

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
