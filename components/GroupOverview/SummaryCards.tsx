import type { ReactNode } from "react";
import { ProgressBar } from "@/components/ProgressBar/ProgressBar";
import type { Course } from "@/lib/content";
import { daysToDeadline, deadlineDay } from "@/lib/dates";
import type { GroupOverview } from "@/lib/group-overview";
import { PASS_MARK } from "@/lib/training-rules";

function NumberCard({ label, value, text, children }: { label: string; value: string; text: string; children?: ReactNode }) {
  return (
    <li className="flex flex-col gap-2 rounded-card-lg border border-border bg-surface p-5">
      <p className="text-caption font-medium text-text-subtle">{label}</p>
      <p className="text-display">{value}</p>
      {children}
      <p className="text-caption text-text-muted">{text}</p>
    </li>
  );
}

export function SummaryCards({ overview, course, now }: { overview: GroupOverview; course?: Course; now: number }) {
  const { readiness, total, statuses, passedTests, topics } = overview;
  const attention = statuses.filter(({ standing }) => standing === "attention").length;
  const onTrack = statuses.filter(({ standing }) => standing === "onTrack" || standing === "certified").length;
  const label = course ? "Course readiness" : "Group readiness";
  return (
    <ul aria-label="Your group in numbers" className="grid grid-cols-4 gap-4">
      <NumberCard label={label} value={readiness === null ? "–" : `${readiness}%`} text={`Pass mark ${PASS_MARK}%`}>
        <ProgressBar label={label} percent={readiness ?? 0} passMark={PASS_MARK} />
      </NumberCard>
      {course ? (
        <NumberCard label="Finished the course" value={`${passedTests} of ${total}`} text={`Passed all ${topics.length} topic tests`} />
      ) : (
        <NumberCard label="On track" value={`${onTrack} of ${total}`} text="Students" />
      )}
      <NumberCard label="Need attention" value={`${attention}`} text={course ? "In this course" : "Students"} />
      <NumberCard label="Time left" value={daysToDeadline(now)} text={`Finish by ${deadlineDay()}`} />
    </ul>
  );
}
