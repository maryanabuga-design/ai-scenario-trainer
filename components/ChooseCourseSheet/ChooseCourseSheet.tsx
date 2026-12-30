import { Check } from "lucide-react";
import { BottomSheet } from "@/components/BottomSheet/BottomSheet";
import { CourseImage } from "@/components/CourseImage/CourseImage";
import { ProgressBar } from "@/components/ProgressBar/ProgressBar";
import { courses, type Course } from "@/lib/content";
import { topicsPassed, type StudentProgress } from "@/lib/progress";
import { percent } from "@/lib/scoring";

export function ChooseCourseSheet({
  open,
  onClose,
  progress,
  onChoose,
}: {
  open: boolean;
  onClose: () => void;
  progress: StudentProgress;
  onChoose: (course: Course) => void;
}) {
  return (
    <BottomSheet open={open} onClose={onClose} title="Choose a course">
      <p className="-mt-2.5 text-body-sm text-text-secondary">
        This changes the course in the whole app: Home, Materials, Scenarios, Exams and Progress. Your progress in the
        other courses stays.
      </p>
      <ul className="flex flex-col gap-2">
        {courses.map((course) => {
          const { passed, total } = topicsPassed(progress, course.id);
          const done = percent({ correct: passed, total });
          const current = course.id === progress.courseId;
          return (
            <li key={course.id}>
              <button
                type="button"
                aria-current={current || undefined}
                onClick={() => onChoose(course)}
                className={`flex min-h-23 w-full items-center gap-3 rounded-card px-3 py-2.5 text-left hover:bg-surface-muted ${current ? "border-[1.5px] border-text" : "border border-border"}`}
              >
                <CourseImage course={course.id} size={48} />
                <span className="flex min-w-0 flex-1 flex-col gap-1.5">
                  <span className="text-body font-semibold">{course.title}</span>
                  <ProgressBar label={`${course.title} progress`} percent={done} fill={course.id} />
                  <span className="text-caption text-text-subtle">
                    {passed} of {total} topics · {done}%
                  </span>
                </span>
                {current && <Check aria-hidden size={20} strokeWidth={2} className="shrink-0" />}
              </button>
            </li>
          );
        })}
      </ul>
    </BottomSheet>
  );
}
