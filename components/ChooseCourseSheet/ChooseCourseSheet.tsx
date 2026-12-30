import { Check } from "lucide-react";
import { BottomSheet } from "@/components/BottomSheet/BottomSheet";
import { CourseImage } from "@/components/CourseImage/CourseImage";
import { ProgressBar } from "@/components/ProgressBar/ProgressBar";
import { RowEnd, TileRow } from "@/components/TileRow/TileRow";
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
                className={`flex min-h-23 w-full items-start gap-3 rounded-card px-3 text-left hover:bg-surface-muted ${current ? "border-[1.5px] border-text py-[calc(1rem-0.5px)]" : "border border-border py-4"}`}
              >
                <TileRow
                  tile={<CourseImage course={course.id} size={48} />}
                  height={58}
                  gap="gap-1.5"
                  end={
                    current && (
                      <RowEnd>
                        <Check aria-hidden size={20} strokeWidth={2} />
                      </RowEnd>
                    )
                  }
                >
                  <span className="text-body font-semibold">{course.title}</span>
                  <ProgressBar label={`${course.title} progress`} percent={done} fill={course.id} />
                  <span className="text-caption text-text-subtle">
                    {passed} of {total} topics · {done}%
                  </span>
                </TileRow>
              </button>
            </li>
          );
        })}
      </ul>
    </BottomSheet>
  );
}
