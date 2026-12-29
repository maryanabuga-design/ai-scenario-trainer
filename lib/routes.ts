/** Addresses of the student screens. Exams and scenarios open their tab until their screens are built (docs/build-plan.md). */
export const topicHref = (topicId: string) => `/topics/${topicId}`;
export const lessonHref = (lessonId: string) => `/lessons/${lessonId}`;
export const quizHref = (lessonId: string) => `/lessons/${lessonId}/quiz`;
export const quizResultHref = (lessonId: string) => `${quizHref(lessonId)}/result`;
export const quizAnswersHref = (lessonId: string) => `${quizHref(lessonId)}/answers`;
export const scenarioHref = () => "/scenarios";
export const topicTestHref = () => "/exams";
