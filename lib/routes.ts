/** Addresses of the student screens. */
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
/** A topic test (the id of its topic) or the final exam ("final"): the details before the start. */
export const testHref = (testId: string) => `/exams/${testId}`;
export const testRunHref = (testId: string) => `${testHref(testId)}/questions`;
export const testResultHref = (testId: string) => `${testHref(testId)}/result`;
export const testAnswersHref = (testId: string) => `${testHref(testId)}/answers`;
export const testExtraHref = (testId: string) => `${testHref(testId)}/extra`;
export const certificateHref = "/exams/certificate";
