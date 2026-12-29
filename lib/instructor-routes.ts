/** Addresses of the instructor screens of the instructor app. */
export const studentsHref = "/instructor/students";
export const studentHref = (studentId: string) => `${studentsHref}/${studentId}`;
export const trainingHref = "/instructor/training";
export const trainingCourseHref = (courseId: string) => `${trainingHref}/${courseId}`;
export const trainingTopicHref = (topicId: string) => `${trainingHref}/topics/${topicId}`;
export const trainingLessonHref = (lessonId: string) => `${trainingHref}/lessons/${lessonId}`;
export const editLessonHref = (lessonId: string) => `${trainingLessonHref(lessonId)}/edit`;
/** The results of a topic test, or of the final exam with the id "final". */
export const resultsHref = (testId: string) => `/instructor/results?test=${testId}`;
/** `attempt` counts from 1. */
export const studentAnswersHref = (studentId: string, testId: string, attempt: number) =>
  `${studentHref(studentId)}/answers?test=${testId}&attempt=${attempt}`;
