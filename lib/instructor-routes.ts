/** Addresses of the instructor screens about one student. */
export const studentsHref = "/instructor/students";
export const studentHref = (studentId: string) => `${studentsHref}/${studentId}`;
/** `attempt` counts from 1. */
export const studentAnswersHref = (studentId: string, testId: string, attempt: number) =>
  `${studentHref(studentId)}/answers?test=${testId}&attempt=${attempt}`;
