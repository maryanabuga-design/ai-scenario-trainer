"use client";

import { CircleQuestionMark, Clock, Eye, Pencil, RotateCcw, Target, type LucideIcon } from "lucide-react";
import { useRef, type ReactNode } from "react";
import { ButtonLink } from "@/components/Button/Button";
import { DarkHeader } from "@/components/DarkHeader/DarkHeader";
import { IconTile } from "@/components/IconTile/IconTile";
import { Point } from "@/components/InfoRow/InfoRow";
import { entryHref } from "@/lib/assessment";
import { courses } from "@/lib/content";
import { dayAndTimeInText, daysLeft, deadlineTime } from "@/lib/dates";
import { topicsPassed } from "@/lib/progress";
import { testResultHref, topicHref } from "@/lib/routes";
import { HOURS_BETWEEN_ATTEMPTS } from "@/lib/training-rules";
import { SkipWait } from "./SkipWait";
import { StartTest } from "./StartTest";
import { useAssessment } from "./useAssessment";

/** The rules of a topic test or the final exam, and the way to start it. */
export function TestDetailView({ testId }: { testId: string }) {
  const { progress, test, now, record, status } = useAssessment(testId);
  const { topic } = test;
  const bar = useRef<HTMLDivElement>(null);
  const { passed, total } = topicsPassed(progress);
  const left = Math.max(0, test.attempts - record.attempts.length);
  const days = daysLeft(now);
  const href = entryHref(progress, test, now);

  function footer(): { note?: string; action: ReactNode } {
    switch (status.state) {
      case "open":
        return { action: record.attempts.length < test.attempts ? <StartTest test={test} used={record.attempts.length} /> : <Go href={href}>See your extra attempt</Go> };
      case "inProgress":
        return { note: "The time is running.", action: <Go href={href}>{`Back to the ${test.name}`}</Go> };
      case "waiting":
        return {
          note: `Next attempt opens ${dayAndTimeInText(status.opensAt, now)}.`,
          action: topic ? <Go href={`${topicHref(topic.id)}#lessons`}>Review the lessons</Go> : <Go href={testResultHref(test.id)}>See what to revise</Go>,
        };
      case "revision":
        return { action: <Go href={href}>View revision tasks</Go> };
      case "noAttempts":
        return { note: "No attempts left. Your instructor has been told.", action: <Go href={href}>See your result</Go> };
      case "passed":
        return { note: "You passed.", action: <Go href={href}>{topic ? "See your result" : "View certificate"}</Go> };
      case "locked":
        return topic
          ? { note: `Opens when you’ve read all ${topic.title} lessons.`, action: <Go href={topicHref(topic.id)}>{`Go to ${topic.title}`}</Go> }
          : { note: `Opens after all ${total} topic tests · ${passed} of ${total} passed`, action: <Go href="/exams">Back to exams</Go> };
    }
  }
  const { note, action } = footer();

  return (
    <>
      <DarkHeader
        back={{ href: "/exams", label: "Back to exams" }}
        date={`Due ${deadlineTime()}${!topic && days ? ` · ${days}` : ""}`}
        label={topic ? `${test.course?.title} · topic test` : "Final exam"}
        title={test.title}
        text={
          topic
            ? `Questions from all ${topic.lessons.length} lessons`
            : `${test.questions.length / courses.length} questions from each of the ${courses.length} courses`
        }
      />
      <main className="flex flex-1 flex-col px-4 pt-5 pb-7">
        <ul className="grid grid-cols-2 gap-2.5">
          <Tile icon={CircleQuestionMark} value={`${test.questions.length}`} label="questions" />
          <Tile icon={Clock} value={`${test.minutes} min`} label="no pauses" />
          <Tile icon={Target} value={`${test.passMark}%`} label="pass mark" />
          <Tile icon={RotateCcw} value={`${left} of ${test.attempts}`} label="attempts left" />
        </ul>
        <h2 className="mt-6 text-heading">{topic ? "Before you begin" : "How it works"}</h2>
        <ul className="mt-3 flex flex-col gap-4">
          <Point
            icon={Pencil}
            title="Change answers until you submit"
            text="Tap a question number to go back. When time runs out, your answers are sent."
          />
          <Point icon={Eye} title="See your score right away" text="Then review each answer with an explanation." />
          {topic ? (
            <Point
              icon={RotateCcw}
              title="No pauses"
              text={`Leaving ends the attempt. Try again after ${HOURS_BETWEEN_ATTEMPTS} hours.`}
            />
          ) : (
            <Point
              icon={RotateCcw}
              title={`Up to ${test.attempts} attempts`}
              text={`${HOURS_BETWEEN_ATTEMPTS} hours apart. After ${test.attempts}, your instructor decides.`}
            />
          )}
        </ul>
      </main>
      <div
        ref={bar}
        tabIndex={-1}
        className="sticky bottom-0 z-10 flex flex-col gap-2.5 border-t border-border bg-surface px-4 pt-3 pb-[max(1.75rem,env(safe-area-inset-bottom))]"
      >
        {note && <p className="text-center text-caption text-text-muted">{note}</p>}
        {action}
        {/* the link goes away, so the focus moves to the bar with the start button */}
        {status.state === "waiting" && <SkipWait test={test} onSkipped={() => bar.current?.focus()} />}
      </div>
    </>
  );
}

const Go = ({ href, children }: { href: string; children: string }) => (
  <ButtonLink href={href} wide>
    {children}
  </ButtonLink>
);

function Tile({ icon, value, label }: { icon: LucideIcon; value: string; label: string }) {
  return (
    <li className="flex flex-col gap-2 rounded-card border border-border bg-surface p-3.5">
      <IconTile icon={icon} size={36} />
      <p className="flex flex-col gap-0.5">
        <span className="text-heading">{value}</span>
        <span className="text-caption text-text-subtle">{label}</span>
      </p>
    </li>
  );
}
