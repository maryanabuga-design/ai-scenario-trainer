/** Addresses of the student screens. The tests open their tab until their screens are built (docs/build-plan.md). */
export const topicHref = (topicId: string) => `/topics/${topicId}`;
export const lessonHref = (lessonId: string) => `/lessons/${lessonId}`;
export const quizHref = (lessonId: string) => `/lessons/${lessonId}/quiz`;
export const quizResultHref = (lessonId: string) => `${quizHref(lessonId)}/result`;
export const quizAnswersHref = (lessonId: string) => `${quizHref(lessonId)}/answers`;
/** The briefing, before the first step. */
export const scenarioHref = (scenarioId: string) => `/scenarios/${scenarioId}`;
export const scenarioPlayHref = (scenarioId: string) => `${scenarioHref(scenarioId)}/play`;
export const scenarioResultHref = (scenarioId: string) => `${scenarioHref(scenarioId)}/result`;
export const scenarioAnswersHref = (scenarioId: string) => `${scenarioHref(scenarioId)}/answers`;
export const topicTestHref = () => "/exams";
