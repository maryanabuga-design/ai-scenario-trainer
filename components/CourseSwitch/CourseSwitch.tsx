"use client";

import { ChevronDown } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { ChooseCourseSheet } from "@/components/ChooseCourseSheet/ChooseCourseSheet";
import { courseLooks } from "@/components/CourseChip/CourseChip";
import { CourseImage } from "@/components/CourseImage/CourseImage";
import { useStudent } from "@/components/StudentGate/StudentGate";
import { Toast, type ToastMessage } from "@/components/Toast/Toast";
import { findCourse, type Course } from "@/lib/content";
import { updateProgress } from "@/lib/progress-store";

const CourseSwitchContext = createContext<() => void>(() => {});

/** Opens the "Choose a course" sheet. Only for screens with the bottom navigation. */
export const useCourseSwitch = () => useContext(CourseSwitchContext);

/** The sheet and the message are shared by the tabs: after a change the app opens Home and says what changed. */
export function CourseSwitchProvider({ children }: { children: ReactNode }) {
  const { id, progress } = useStudent();
  const router = useRouter();
  const pathname = usePathname();
  const [choosing, setChoosing] = useState(false);
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const open = useCallback(() => setChoosing(true), []);
  const closeToast = useCallback(() => setToast(null), []);

  // the message belongs to Home: it closes when the student goes on
  useEffect(() => (pathname === "/" ? closeToast : undefined), [pathname, closeToast]);

  function choose(chosen: Course) {
    setChoosing(false);
    if (chosen.id === progress.courseId) return;
    updateProgress(id, (current) => ({ ...current, courseId: chosen.id }));
    setToast({
      title: `Switched to ${chosen.title}`,
      detail: "Materials, Scenarios, Exams and Progress show it now.",
      picture: <CourseImage course={chosen.id} size={28} />,
    });
    router.push("/");
  }

  return (
    <CourseSwitchContext value={open}>
      {children}
      <ChooseCourseSheet open={choosing} onClose={() => setChoosing(false)} progress={progress} onChoose={choose} />
      <Toast message={toast} onClose={closeToast} />
    </CourseSwitchContext>
  );
}

/** The course in the header of a tab. */
export function CourseSwitcher() {
  const { courseId } = useStudent().progress;
  const open = useCourseSwitch();
  const title = findCourse(courseId)?.title ?? "";
  return (
    // 36px high in the design; the touch area is 44px
    <button
      type="button"
      aria-haspopup="dialog"
      aria-label={`${title}. Change the course for the whole app`}
      onClick={open}
      className={`relative inline-flex h-9 items-center gap-1 rounded-nav pr-2 pl-3 text-body-sm font-semibold whitespace-nowrap after:absolute after:-inset-1 ${courseLooks[courseId]}`}
    >
      {title}
      <ChevronDown aria-hidden size={16} strokeWidth={2} />
    </button>
  );
}
