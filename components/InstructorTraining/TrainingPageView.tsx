"use client";

import { Award, Bell, BookOpen, Calendar, ChevronRight, ClipboardList, Target, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/Button/Button";
import { useGroupStudents } from "@/components/GroupOverview/useGroupStudents";
import { IconTile } from "@/components/IconTile/IconTile";
import { PageHeader } from "@/components/PageHeader/PageHeader";
import { StatusChip } from "@/components/StatusChip/StatusChip";
import { cell, ProfileCard, SmallTable } from "@/components/StudentProfile/parts";
import { Switch } from "@/components/Switch/Switch";
import { TileRow } from "@/components/TileRow/TileRow";
import { Toast } from "@/components/Toast/Toast";
import { FINAL_ID } from "@/lib/assessment";
import { courses, type Course } from "@/lib/content";
import { deadlineDay, timeLeft } from "@/lib/dates";
import type { GroupStudent } from "@/lib/group-students";
import { resultsHref, trainingCourseHref } from "@/lib/instructor-routes";
import { changeTraining, clearTrainingChanges, hasChanges, useTrainingChanges, type AutoReminder } from "@/lib/training-changes";
import { CERTIFICATE_MONTHS, FINAL_EXAM, HOURS_BETWEEN_ATTEMPTS, TOPIC_TEST } from "@/lib/training-rules";
import { courseStats, examStats, remindersThisWeek } from "@/lib/training-stats";
import { EditTrainingDialog, useEditTraining } from "./EditTrainingDialog";
import { counted, NumberTile } from "./parts";

export function TrainingPageView() {
  const { group, now } = useGroupStudents();
  const changes = useTrainingChanges();
  const edit = useEditTraining();
  return (
    <>
      <PageHeader
        title="Training"
        description={`Everything your group learns: ${courses.length} courses, one final exam and one certificate.`}
        actions={
          <Button variant="secondary" size="desktop" onClick={() => edit.start("deadline")}>
            Edit training
          </Button>
        }
      />
      <CoursesCard group={group} now={now} />
      <ExamCard group={group} now={now} />
      <RulesCard />
      <RemindersCard group={group} now={now} />
      {hasChanges(changes) && (
        <button
          type="button"
          onClick={() => {
            clearTrainingChanges();
            edit.say({ title: "The training is as it was at the start", detail: "The deadline, rules, topics and everything in Content are back." });
          }}
          className="min-h-11 self-start text-body-sm font-medium text-text-muted underline underline-offset-4"
        >
          Demo: undo all changes in the training
        </button>
      )}
      {edit.section && <EditTrainingDialog first={edit.section} now={now} onClose={edit.close} onSaved={edit.saved} />}
      <Toast side="instructor" message={edit.toast} onClose={edit.hideToast} />
    </>
  );
}

function CoursesCard({ group, now }: { group: GroupStudent[]; now: number }) {
  return (
    <ProfileCard icon={BookOpen} title="Courses" text={`${courses.length} courses for this group. Open a course to see its topics, lessons, quizzes and scenarios.`}>
      <div className="flex items-start gap-3 rounded-card border border-status-on-track-card-border bg-status-on-track-card p-4">
        <IconTile icon={Calendar} tone="on-track" />
        <p className="flex min-h-10 flex-col justify-center gap-0.5">
          <span className="text-body font-semibold">One deadline for all courses: {deadlineDay()}</span>
          <span className="text-caption text-text-secondary">{timeLeft(now)}. Students can take the courses in any order, at the same time.</span>
        </p>
      </div>
      <SmallTable label="Courses" heads={["Course", "Started", "Finished", "Status"]} widths={["", "w-[14%]", "w-[14%]", "w-[20%]"]} right={[3]}>
        {courses.map((course, index) => (
          <CourseRow key={course.id} course={course} number={index + 1} group={group} now={now} />
        ))}
      </SmallTable>
    </ProfileCard>
  );
}

function CourseRow({ course, number, group, now }: { course: Course; number: number; group: GroupStudent[]; now: number }) {
  const router = useRouter();
  const { total, started, finished } = courseStats(group, course, now);
  const href = trainingCourseHref(course.id);
  const lessons = course.topics.reduce((sum, topic) => sum + topic.lessons.length, 0);
  const scenarios = course.topics.reduce((sum, topic) => sum + topic.scenarios.length, 0);
  return (
    <tr onClick={() => router.push(href)} className="group cursor-pointer hover:bg-page">
      <th scope="row" className={`${cell} h-16 text-left font-normal`}>
        <span className="flex items-start gap-3.5">
          <TileRow tile={<NumberTile>{number}</NumberTile>} height={42}>
            <Link href={href} onClick={(event) => event.stopPropagation()} className="text-body font-semibold group-hover:underline">
              {course.title}
            </Link>
            <span className="text-caption text-text-muted">
              {[counted(course.topics.length, "topic"), counted(lessons, "lesson"), counted(scenarios, "scenario")].join(" · ")}
            </span>
          </TileRow>
        </span>
      </th>
      <td className={cell}>{`${started} of ${total}`}</td>
      <td className={`${cell} font-semibold`}>{`${finished} of ${total}`}</td>
      <td className={`${cell} pr-0`}>
        <span className="flex items-center justify-end gap-3">
          {started === 0 ? (
            <StatusChip level="neutral">Not started</StatusChip>
          ) : finished === total ? (
            <StatusChip level="done">Finished</StatusChip>
          ) : (
            <StatusChip level="neutral">In progress</StatusChip>
          )}
          <ChevronRight aria-hidden size={16} strokeWidth={1.75} className="text-text-subtle" />
        </span>
      </td>
    </tr>
  );
}

function ExamCard({ group, now }: { group: GroupStudent[]; now: number }) {
  const { open, passed, noAttempts } = examStats(group, now);
  const tiles = [
    { label: "Can take it now", value: open, text: "Passed every topic test", look: "bg-status-on-track-bg" },
    { label: "Passed", value: passed, text: "Got the certificate", look: "bg-status-done-bg" },
    { label: "No attempts left", value: noAttempts, text: noAttempts ? "Needs your decision" : "Nobody is waiting for you", look: "bg-status-warning-bg" },
  ];
  return (
    <ProfileCard
      icon={Award}
      title="Final exam"
      text={`One exam for the whole training, on all ${courses.length} courses. It opens for a student when every topic test in all ${courses.length} courses is passed. Passing it gives the certificate.`}
    >
      <dl className="grid grid-cols-3 gap-2.5">
        {tiles.map(({ label, value, text, look }) => (
          <div key={label} className={`flex flex-col gap-0.5 rounded-option p-4 ${look}`}>
            <dt className="text-caption text-text-secondary">{label}</dt>
            <dd className="flex flex-col gap-0.5">
              <span className="text-title-3">{value}</span>
              <span className="text-caption text-text-secondary">{text}</span>
            </dd>
          </div>
        ))}
      </dl>
      <Link href={resultsHref(FINAL_ID)} className="-mb-2 flex min-h-11 items-center gap-1.5 self-start text-body-sm font-medium underline underline-offset-4">
        See final exam results
        <ChevronRight aria-hidden size={14} strokeWidth={1.75} />
      </Link>
    </ProfileCard>
  );
}

function Rule({ icon, title, text }: { icon: LucideIcon; title: string; text: string }) {
  return (
    <li className="flex items-start gap-3.5 py-2.5">
      <IconTile icon={icon} />
      <p className="flex min-h-10 flex-col justify-center gap-0.5">
        <span className="text-body font-semibold">{title}</span>
        <span className="text-caption text-text-secondary">{text}</span>
      </p>
    </li>
  );
}

function RulesCard() {
  const line = ({ questions, minutes, passMark, attempts }: { questions: number; minutes: number; passMark: number; attempts: number }) =>
    [`${questions} questions`, `${minutes} min`, `${passMark}% to pass`, `${attempts} attempts, ${HOURS_BETWEEN_ATTEMPTS} h apart`].join(" · ");
  return (
    <ProfileCard icon={Target} title="Rules">
      <ul className="-mb-3">
        <Rule icon={ClipboardList} title="Topic tests" text={line(TOPIC_TEST)} />
        <Rule icon={BookOpen} title="Final exam" text={line(FINAL_EXAM)} />
        <Rule icon={Award} title="Certificate" text={`One certificate for the whole training · valid for ${CERTIFICATE_MONTHS} months`} />
      </ul>
    </ProfileCard>
  );
}

const autoReminders: { id: AutoReminder; label: string; hint: string }[] = [
  { id: "inactive", label: "Not active for 7 days", hint: "Students who haven’t opened the app for a week" },
  { id: "deadline", label: "Before the deadline", hint: "7 days and 1 day before, to anyone who hasn’t finished" },
  { id: "examReady", label: "Final exam is ready", hint: "When a student can take it but hasn’t started in 3 days" },
  { id: "invite", label: "Invite not accepted", hint: "Send the invite again after 3 days" },
];

function RemindersCard({ group, now }: { group: GroupStudent[]; now: number }) {
  const { reminders } = useTrainingChanges();
  const sent = remindersThisWeek(group, reminders, now);
  return (
    <ProfileCard icon={Bell} title="Automatic reminders" text="We remind students in the app and by email, so you don’t have to.">
      <ul>
        {autoReminders.map(({ id, label, hint }) => (
          <li key={id} className="border-b border-border">
            <Switch label={label} hint={hint} checked={reminders[id]} onChange={(on) => changeTraining({ reminders: { ...reminders, [id]: on } })} />
          </li>
        ))}
      </ul>
      <p className="text-caption text-text-muted">{counted(sent, "reminder")} sent this week · You can still send your own any time.</p>
    </ProfileCard>
  );
}
