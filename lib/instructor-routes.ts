import type { Place } from "@/lib/content";

/** Addresses of the instructor screens of the instructor app. */
export const studentsHref = "/instructor/students";
export const studentHref = (studentId: string) => `${studentsHref}/${studentId}`;
export const trainingHref = "/instructor/training";
export const trainingCourseHref = (courseId: string) => `${trainingHref}/${courseId}`;
export const trainingTopicHref = (topicId: string) => `${trainingHref}/topics/${topicId}`;
export const trainingLessonHref = (lessonId: string) => `${trainingHref}/lessons/${lessonId}`;
export const editLessonHref = (lessonId: string) => `${trainingLessonHref(lessonId)}/edit`;
export const contentHref = "/instructor/content";
/** What is open in Content, all in the address. `test` is a topic or "final", `edit` opens the editor, `new` is a lesson or a scenario for `topic`. */
export type ContentParams = Partial<
  Record<"course" | "lesson" | "scenario" | "test" | "question" | "draft" | "topic", string> & {
    edit: "1";
    new: "lesson" | "scenario";
    show: "fix" | "low" | "drafts";
    /** How many questions were published just now, or "drafts" when they were kept as drafts. */
    done: string;
  }
>;
export const contentPageHref = (params: ContentParams) => `${contentHref}?${new URLSearchParams(params)}`;
/** The pages that add questions to a quiz, a topic test or the final exam. */
export const addQuestionsHref = (step: "write" | "upload" | "upload/check", { kind, id }: Place) => `${contentHref}/${step}?${new URLSearchParams({ to: kind, id })}`;
/** The spreadsheet for questions. */
export const QUESTIONS_TEMPLATE = "/templates/questions-template.xlsx";
export const instructorProfileHref = "/instructor/profile";
export const messagesHref = "/instructor/messages";
/** The conversation with a student, or with everyone: "group". */
export const conversationHref = (id: string) => `${messagesHref}?${new URLSearchParams({ with: id })}`;
export const updatesHref = "/instructor/updates";
export const questionCheckHref = `${updatesHref}/check`;
/** The results of a topic test, or of the final exam with the id "final". */
export const resultsHref = (testId: string) => `/instructor/results?test=${testId}`;
/** `attempt` counts from 1. */
export const studentAnswersHref = (studentId: string, testId: string, attempt: number) =>
  `${studentHref(studentId)}/answers?test=${testId}&attempt=${attempt}`;
