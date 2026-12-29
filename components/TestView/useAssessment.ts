import { useStudent } from "@/components/StudentGate/StudentGate";
import { findAssessment, FINAL_ID, recordOf, statusOf, TRAINING_TITLE } from "@/lib/assessment";
import { demoNow } from "@/lib/demo-date";

export function useAssessment(testId: string) {
  const { id: studentId, progress } = useStudent();
  const test = findAssessment(testId) ?? findAssessment(FINAL_ID)!;
  const now = demoNow();
  return {
    studentId,
    progress,
    test,
    now,
    record: recordOf(progress, test.id),
    status: statusOf(progress, test, now),
    /** "Fire safety · First aid" */
    subtitle: test.course ? `${test.course.title} · ${test.title}` : `${TRAINING_TITLE} · Final exam`,
  };
}
