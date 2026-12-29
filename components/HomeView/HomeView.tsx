"use client";

import { ArrowRightLeft, Award, Bell, ChevronRight, ClipboardCheck, MessageCircle, Signpost, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { Avatar } from "@/components/Avatar/Avatar";
import { ButtonLink } from "@/components/Button/Button";
import { ChooseCourseSheet } from "@/components/ChooseCourseSheet/ChooseCourseSheet";
import { courseLooks } from "@/components/CourseChip/CourseChip";
import { CourseImage } from "@/components/CourseImage/CourseImage";
import { IconTile } from "@/components/IconTile/IconTile";
import { ProgressBar } from "@/components/ProgressBar/ProgressBar";
import { ProgressRing } from "@/components/ProgressRing/ProgressRing";
import { useStudent } from "@/components/StudentGate/StudentGate";
import { Toast, type ToastMessage } from "@/components/Toast/Toast";
import { UnreadDot } from "@/components/UnreadDot/UnreadDot";
import { courses, type Course } from "@/lib/content";
import { deadlineDay, formatDay } from "@/lib/dates";
import { demoNow } from "@/lib/demo-date";
import { useConversation } from "@/lib/messages";
import { notificationsOf, useNotificationsSeenAt } from "@/lib/notifications";
import { finalExamStatus, topicsPassed, type StudentProgress, type TestStatus } from "@/lib/progress";
import { updateProgress } from "@/lib/progress-store";
import { percent } from "@/lib/scoring";
import { courseTasks, isCourseStarted, type Task } from "@/lib/tasks";
import { FINAL_EXAM } from "@/lib/training-rules";

export function HomeView() {
  const { id, name, progress } = useStudent();
  const { unread } = useConversation(id);
  const seenAt = useNotificationsSeenAt(id);
  const news = seenAt === "loading" ? 0 : notificationsOf(progress).filter(({ at }) => at > seenAt).length;
  const [choosing, setChoosing] = useState(false);
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const closeToast = useCallback(() => setToast(null), []);

  // Next.js keeps the page and its state after leaving it: do not show an old message again
  useEffect(() => closeToast, [closeToast]);

  const course = courses.find((item) => item.id === progress.courseId) ?? courses[0];
  const tasks = courseTasks(progress, course, demoNow());

  function choose(chosen: Course) {
    setChoosing(false);
    if (chosen.id === course.id) return;
    updateProgress(id, (current) => ({ ...current, courseId: chosen.id }));
    setToast({
      title: `Switched to ${chosen.title}`,
      detail: "Materials, Scenarios, Exams and Progress show it now.",
      picture: <CourseImage course={chosen.id} size={28} />,
    });
  }

  return (
    <div className="flex flex-col">
      <header className="flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <Link href="/profile" aria-label="Your profile" className="rounded-full">
            <Avatar name={name.firstName} size={44} tone="grey" />
          </Link>
          <p className="truncate text-body-lg font-medium">Hi, {name.firstName}</p>
        </div>
        <div className="flex gap-2">
          <HeaderLink href="/messages" icon={MessageCircle} label="Messages" unread={unread} />
          <HeaderLink href="/notifications" icon={Bell} label="Notifications" unread={news} />
        </div>
      </header>
      <h1 className="mt-4 text-title-1">What will you practise today?</h1>
      <CourseCard course={course} progress={progress} onChange={() => setChoosing(true)} />
      <UpNext course={course} tasks={tasks} started={isCourseStarted(progress, course)} />
      <FinalExam course={course} progress={progress} />
      <ChooseCourseSheet open={choosing} onClose={() => setChoosing(false)} progress={progress} onChoose={choose} />
      <Toast message={toast} onClose={closeToast} />
    </div>
  );
}

function HeaderLink({ href, icon: Icon, label, unread }: { href: string; icon: LucideIcon; label: string; unread: number }) {
  return (
    <Link
      href={href}
      aria-label={unread ? `${label}, ${unread} unread` : label}
      className="relative flex size-11 shrink-0 items-center justify-center rounded-control border border-border bg-surface hover:bg-surface-muted"
    >
      <Icon aria-hidden size={20} strokeWidth={1.5} />
      {unread > 0 && <UnreadDot />}
    </Link>
  );
}

function CourseCard({ course, progress, onChange }: { course: Course; progress: StudentProgress; onChange: () => void }) {
  const { passed, total } = topicsPassed(progress, course.id);
  const done = percent({ correct: passed, total });
  return (
    <section aria-labelledby="course" className={`mt-5 flex flex-col gap-4 rounded-sheet p-4 ${courseLooks[course.id]}`}>
      <div className="flex items-center gap-3.5">
        <CourseImage course={course.id} size={72} />
        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          <p className="text-caption font-medium">Your course</p>
          <h2 id="course" className="text-title-3 text-text">
            {course.title}
          </h2>
          <p className="text-caption text-text-secondary">
            {passed} of {total} topics
          </p>
        </div>
        {/* 36px high in the design; the touch area is 44px */}
        <button
          type="button"
          aria-label="Change course"
          aria-haspopup="dialog"
          onClick={onChange}
          className="relative flex h-9 shrink-0 items-center gap-1.5 self-start rounded-control bg-surface px-3 text-body-sm font-medium text-text after:absolute after:-inset-1 hover:bg-surface-muted"
        >
          <ArrowRightLeft aria-hidden size={16} strokeWidth={1.75} />
          Change
        </button>
      </div>
      <div className="flex items-center gap-2.5">
        <ProgressBar label={`${course.title} progress`} percent={done} fill={course.id} onTint />
        <span className="text-micro text-text-secondary">{done}%</span>
      </div>
    </section>
  );
}

function UpNext({ course, tasks: [next, ...more], started }: { course: Course; tasks: Task[]; started: boolean }) {
  return (
    <section aria-labelledby="next" className="mt-6 flex flex-col gap-3">
      <h2 id="next" className="text-heading">
        {started ? "Up next in" : "Start with"} {course.title}
      </h2>
      <div className="overflow-hidden rounded-card-lg border border-border bg-surface">
        {next ? (
          <div className="flex flex-col gap-3.5 p-4">
            <div className="flex items-center gap-3.5">
              {next.percent === undefined ? (
                <IconTile icon={ClipboardCheck} size={48} />
              ) : (
                <ProgressRing percent={next.percent} course={course.id} />
              )}
              <div className="flex min-w-0 flex-col gap-1">
                <p className="text-body font-semibold">{next.headline}</p>
                <p className="text-caption text-text-subtle">{next.detail}</p>
              </div>
            </div>
            <ButtonLink href={next.href} wide>
              {next.inProgress || next.kind === "lessons" ? "Continue" : "Start"}
            </ButtonLink>
          </div>
        ) : (
          <p className="p-4 text-body text-text-secondary">
            Nothing is open in {course.title} right now. Use Change above to go on with another course.
          </p>
        )}
        {more.length > 0 && (
          <Link
            href="/tasks"
            className="flex min-h-16 items-center gap-3 border-t border-border px-4 py-3 hover:bg-surface-muted focus-visible:-outline-offset-2"
          >
            <IconTile icon={more[0].kind === "test" ? ClipboardCheck : Signpost} />
            <span className="flex min-w-0 flex-1 flex-col gap-0.5">
              <span className="text-body font-semibold">
                {more.length} more {more.length === 1 ? "task" : "tasks"} in {course.title}
              </span>
              <span className="text-caption text-text-subtle">{more.map((task) => task.short).join(" · ")}</span>
            </span>
            <ChevronRight aria-hidden size={18} strokeWidth={1.5} className="shrink-0 text-text-subtle" />
          </Link>
        )}
        {!started && (
          <p className="border-t border-border px-4 py-3 text-caption text-text-subtle">
            All {courses.length} courses are open. Take them in any order: use Change above to start there instead.
          </p>
        )}
      </div>
    </section>
  );
}

function examTitle(status: TestStatus, total: number) {
  switch (status.state) {
    case "locked":
      return `Opens after all ${total} topic tests`;
    case "open":
      return `Open now: ${FINAL_EXAM.questions} questions, ${FINAL_EXAM.minutes} min`;
    case "inProgress":
      return "Finish the final exam";
    case "waiting":
      return `Next attempt opens ${formatDay(status.opensAt)}`;
    case "revision":
      return "Finish the revision tasks first";
    case "noAttempts":
      return "No attempts left";
    case "passed":
      return `Passed with ${percent(status.score)}%`;
  }
}

function FinalExam({ course, progress }: { course: Course; progress: StudentProgress }) {
  const { passed, total } = topicsPassed(progress);
  const status = finalExamStatus(progress, demoNow());
  return (
    <section aria-labelledby="exam" className="mt-6 flex flex-col gap-3">
      <div className="flex flex-col gap-1">
        <h2 id="exam" className="text-heading">
          Final exam
        </h2>
        <p className="text-caption text-text-subtle">One exam for all your courses, not just {course.title}</p>
      </div>
      <Link
        href="/exams"
        className="flex items-center gap-3 rounded-card-lg border border-border bg-surface px-4 py-3.5 hover:bg-surface-muted"
      >
        <IconTile icon={Award} />
        <span className="flex min-w-0 flex-1 flex-col gap-1.5">
          <span className="text-body font-semibold">{examTitle(status, total)}</span>
          <span className="flex items-center gap-2.5">
            <ProgressBar label="Topic tests passed in all courses" percent={percent({ correct: passed, total })} />
            <span className="text-micro whitespace-nowrap text-text-secondary">
              {passed} of {total}
            </span>
          </span>
          <span className="text-caption text-text-subtle">Due {deadlineDay} · one certificate for all courses</span>
        </span>
        <ChevronRight aria-hidden size={18} strokeWidth={1.5} className="shrink-0 text-text-subtle" />
      </Link>
    </section>
  );
}
