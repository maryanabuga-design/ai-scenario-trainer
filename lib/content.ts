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

/** `null` and shorter lists mean that the content is not written yet: see docs/content-gaps.md. */
export type Lesson = {
  id: string;
  title: string | null;
  minutes: number | null;
  summary: string | null;
  intro: string | null;
  sections: { heading: string; text: string }[];
  remember: string[];
  /** How many questions the quiz has when it is complete. */
  quizLength: number;
  quiz: Question[];
};

export type Scenario = {
  id: string;
  title: string | null;
  minutes: number | null;
  briefing: string | null;
  role: string | null;
  goal: string | null;
  /** The lessons it is based on. */
  lessonIds: string[];
  /** How many steps it has when it is complete. */
  stepCount: number | null;
  steps: { situation: string; question: Question }[];
};

export type Topic = {
  id: string;
  title: string;
  summary: string | null;
  lessons: Lesson[];
  scenarios: Scenario[];
  test: Question[];
};

export type CourseId = CourseAccent;

export type Course = { id: CourseId; title: string; summary: string | null; topics: Topic[] };

export const courses = [fire, electrical, height, hazardous] as Course[];
export const topics = courses.flatMap((course) => course.topics);
export const lessons = topics.flatMap((topic) => topic.lessons);
export const scenarios = topics.flatMap((topic) => topic.scenarios);
export const finalExam = exam as { title: string; questions: Question[] };

export const findCourse = (id: string) => courses.find((course) => course.id === id);
export const findTopic = (id: string) => topics.find((topic) => topic.id === id);
export const findLesson = (id: string) => lessons.find((lesson) => lesson.id === id);
export const findScenario = (id: string) => scenarios.find((scenario) => scenario.id === id);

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
