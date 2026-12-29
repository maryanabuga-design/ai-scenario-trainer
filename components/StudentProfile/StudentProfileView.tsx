"use client";

import { Bell, MessageCircle, Users } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { Avatar } from "@/components/Avatar/Avatar";
import { Button } from "@/components/Button/Button";
import { EmptyState } from "@/components/EmptyState/EmptyState";
import { GiveAttemptDialog } from "@/components/GiveAttempt/GiveAttemptDialog";
import { examFact, MessageView, ReminderView } from "@/components/GroupOverview/StudentPanel";
import { problemLook } from "@/components/GroupOverview/looks";
import { useGroupStudents } from "@/components/GroupOverview/useGroupStudents";
import { useCourseChoice } from "@/components/InstructorGate/CourseChoice";
import { Select } from "@/components/Select/Select";
import { SidePanel } from "@/components/SidePanel/SidePanel";
import { StatusChip } from "@/components/StatusChip/StatusChip";
import { Toast, type ToastMessage } from "@/components/Toast/Toast";
import groups from "@/content/groups.json";
import { bestScore } from "@/lib/assessment";
import { courses, topics, type Course, type CourseId } from "@/lib/content";
import { dayName, daysBetween, deadlineDay, deadlineTimestamp, formatDay, timeLeft } from "@/lib/dates";
import { cancelExtraAttempt, giveExtraAttempt } from "@/lib/extra-attempts";
import type { GroupStudent } from "@/lib/group-students";
import { studentsHref } from "@/lib/instructor-routes";
import { finalExamStatus } from "@/lib/progress";
import { percent } from "@/lib/scoring";
import { canGiveExtra, currentCourse, passedIn, statusOf, usedAttempts, type StudentStatus } from "@/lib/student-status";
import { PASS_MARK } from "@/lib/training-rules";
import { ActivityCard } from "./ActivityCard";
import { AllowedCard, PermissionBanner } from "./ExtraAttemptCard";
import { BackLink, BigFact, cardLook } from "./parts";
import { ExamCard, LearningCard, TestsCard } from "./ResultCards";

type Panel = "reminder" | "message" | "messageFromReminder";

/** Everything the instructor knows about one student. */
export function StudentProfileView({ studentId }: { studentId: string }) {
  const { group, now } = useGroupStudents();
  const student = group.find(({ id }) => id === studentId);
  return (
    <>
      <BackLink href={studentsHref}>Back to Students</BackLink>
      {student ? <Profile student={student} now={now} /> : <EmptyState icon={Users}>This student isn’t in your group.</EmptyState>}
    </>
  );
}

function Profile({ student, now }: { student: GroupStudent; now: number }) {
  const { id, firstName, name, progress } = student;
  const { course: chosenBefore } = useCourseChoice();
  const [chosen, setChosen] = useState<Course>();
  const [panel, setPanel] = useState<Panel | null>(null);
  const [giving, setGiving] = useState(false);
  /** "Not now" hides the question until the profile is opened again. */
  const [later, setLater] = useState(false);
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const hideToast = useCallback(() => setToast(null), []);

  // Next.js keeps the page after leaving it: come back to it with nothing open
  useEffect(
    () => () => {
      setChosen(undefined);
      setPanel(null);
      setGiving(false);
      setLater(false);
      setToast(null);
    },
    [],
  );

  const status = statusOf(student, now);
  const used = usedAttempts(progress, now);
  const toDecide = used && canGiveExtra(used.record) ? used : undefined;
  const { extra } = status;
  const course = chosen ?? chosenBefore ?? currentCourse(progress);

  function cancel() {
    if (!extra) return;
    cancelExtraAttempt(id, extra.id);
    setToast({
      title: "The extra attempt is cancelled",
      detail: `${firstName} no longer sees the revision tasks.`,
      action: { label: "Undo", onSelect: () => giveExtraAttempt(id, extra.id, extra.extra) },
    });
  }

  const panelProps = { titleId: "profile-panel", status, now, onClose: () => setPanel(null) };
  return (
    <>
      <ProfileHeader
        status={status}
        now={now}
        onRemind={toDecide || used || finalExamStatus(progress, now).state === "passed" ? undefined : () => setPanel("reminder")}
        onMessage={() => setPanel("message")}
      />
      {toDecide && !later && <PermissionBanner firstName={firstName} test={toDecide} onReview={() => setGiving(true)} onLater={() => setLater(true)} />}
      {extra && <AllowedCard firstName={firstName} extra={extra} onCancel={cancel} />}
      <div className="grid grid-cols-[minmax(0,2fr)_minmax(0,1fr)] items-start gap-5">
        <div className="flex flex-col gap-5">
          <ExamCard student={student} now={now} />
          <div className="flex items-center gap-3">
            <Select<CourseId>
              inline
              label="Course"
              placeholder="Choose a course"
              value={course.id}
              options={courses.map((item) => ({ value: item.id, label: item.title, text: `${passedIn(progress, item)} of ${item.topics.length} tests` }))}
              onChoose={(courseId) => setChosen(courses.find((item) => item.id === courseId))}
            />
            <span className="text-caption text-text-muted">{courses.length} courses</span>
          </div>
          <TestsCard student={student} course={course} now={now} />
          <LearningCard student={student} course={course} />
        </div>
        <ActivityCard student={student} now={now} />
      </div>

      <SidePanel open={panel !== null} onClose={() => setPanel(null)} labelledBy="profile-panel">
        {panel === "reminder" ? (
          <ReminderView
            {...panelProps}
            onSent={() => {
              setPanel(null);
              setToast({ title: `Reminder sent to ${name}`, detail: "It arrives in the app and by email." });
            }}
            onWrite={() => setPanel("messageFromReminder")}
          />
        ) : (
          <MessageView key={panel} {...panelProps} fromReminder={panel === "messageFromReminder"} />
        )}
      </SidePanel>
      {giving && toDecide && (
        <GiveAttemptDialog
          student={student}
          testId={toDecide.id}
          now={now}
          onClose={() => setGiving(false)}
          onGiven={(message) => {
            setGiving(false);
            setToast(message);
          }}
        />
      )}
      <Toast side="instructor" message={toast} onClose={hideToast} />
    </>
  );
}

function ProfileHeader({ status, now, onRemind, onMessage }: { status: StudentStatus; now: number; onRemind?: () => void; onMessage: () => void }) {
  const { student, extra } = status;
  const { name, email, joinedAt, lastActiveAt, device, progress } = student;
  const { level, label, icon } = problemLook(status);
  const passed = passedIn(progress);
  const best = bestScore(progress.exam);
  const exam = examFact(student, now);
  const dueAt = extra?.extra.dueAt;
  const moved = dueAt !== undefined && daysBetween(deadlineTimestamp, dueAt) > 0;
  const days = lastActiveAt === undefined ? 0 : daysBetween(lastActiveAt, now);
  return (
    <header className={cardLook}>
      <div className="flex flex-wrap items-center gap-5">
        <Avatar name={name} size={64} />
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-title-1">{name}</h1>
            <StatusChip level={level} icon={icon}>
              {label}
            </StatusChip>
          </div>
          <p className="text-body-sm text-text-muted">
            {[email, groups.current.name, joinedAt !== undefined && `joined ${formatDay(joinedAt)}`].filter(Boolean).join(" · ")}
          </p>
        </div>
        <div className="flex gap-2">
          {onRemind && (
            <Button variant="secondary" size="desktop" onClick={onRemind}>
              <Bell aria-hidden size={18} strokeWidth={1.75} />
              Send reminder
            </Button>
          )}
          <Button variant="secondary" size="desktop" onClick={onMessage}>
            <MessageCircle aria-hidden size={18} strokeWidth={1.75} />
            Message
          </Button>
        </div>
      </div>
      <dl className="mt-5 grid grid-cols-4 gap-4 border-t border-border pt-5">
        <BigFact label="Topic tests" value={`${passed} of ${topics.length}`} text={passed === topics.length ? "All passed, 4 courses" : "In all 4 courses"} />
        <BigFact
          label="Final exam"
          value={exam.value}
          text={best ? `${progress.exam.attempts.length > 1 ? `Best of ${progress.exam.attempts.length}` : `${percent(best) >= PASS_MARK ? "Passed" : "1 attempt"}`} · pass mark ${PASS_MARK}%` : exam.text}
        />
        <BigFact label="Deadline" value={dueAt !== undefined && moved ? formatDay(dueAt) : deadlineDay} text={moved ? `Extended from ${deadlineDay}` : timeLeft(now)} />
        <BigFact
          label="Last active"
          value={lastActiveAt === undefined ? "Never" : days > 1 ? `${days} days ago` : dayName(lastActiveAt, now)}
          text={lastActiveAt === undefined ? "Only joined" : device === "phone" ? "On a phone" : "On a computer"}
        />
      </dl>
    </header>
  );
}
