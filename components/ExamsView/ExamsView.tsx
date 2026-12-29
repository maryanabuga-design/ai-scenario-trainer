"use client";

import { ArrowRight, Award, BookOpen, Check, ChevronRight, Lock, RotateCcw } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { ButtonLink } from "@/components/Button/Button";
import { DateChip } from "@/components/DarkHeader/DarkHeader";
import { InfoLink } from "@/components/HowItWorks/HowItWorks";
import { IconTile } from "@/components/IconTile/IconTile";
import { ProgressBar } from "@/components/ProgressBar/ProgressBar";
import { useStudent } from "@/components/StudentGate/StudentGate";
import { TabHeader } from "@/components/TabHeader/TabHeader";
import {
  entryHref,
  findAssessment,
  FINAL_ID,
  openExtra,
  recordOf,
  statusOf,
  topicAssessment,
  TRAINING_TITLE,
  type Assessment,
} from "@/lib/assessment";
import { courses, findCourse } from "@/lib/content";
import { dayAndTime, deadlineDay, formatDay } from "@/lib/dates";
import { demoNow } from "@/lib/demo-date";
import { topicsPassed, type StudentProgress, type TestStatus } from "@/lib/progress";
import { topicHref } from "@/lib/routes";
import { percent } from "@/lib/scoring";
import { ATTEMPTS, CERTIFICATE_MONTHS, FINAL_EXAM, PASS_MARK } from "@/lib/training-rules";

const attempts = (count: number) => `${count} ${count === 1 ? "attempt" : "attempts"}`;

export function ExamsView() {
  const { progress } = useStudent();
  const now = demoNow();
  const course = findCourse(progress.courseId) ?? courses[0];
  const { passed, total } = topicsPassed(progress);
  const tests = course.topics.map((topic) => {
    const test = topicAssessment(course, topic);
    return { test, status: statusOf(progress, test, now) };
  });
  const coursePassed = tests.filter(({ status }) => status.state === "passed").length;
  // with nothing to do yet, the first locked test shows how to open it
  const hasCurrent = tests.some(({ status }) => status.state !== "passed" && status.state !== "locked");
  const first = hasCurrent ? undefined : tests.find(({ status }) => status.state === "locked")?.test.id;
  const started = passed > 0 || tests.some(({ status }) => status.state !== "locked");
  return (
    <div className="flex flex-col">
      <TabHeader
        title="Exams"
        description="Pass each topic test, then the final exam."
        action={<InfoLink href="/exams/how-it-works" label="How exams work" />}
      />
      <PathCard progress={progress} passed={passed} total={total} />
      {!started && (
        <div className="mt-3.5 flex items-center gap-3 rounded-card bg-track px-3.5 py-3">
          <IconTile icon={BookOpen} tone="white" />
          <p className="text-body-sm">
            <strong className="font-semibold">Start with the lessons.</strong> Read all lessons in a topic to open its test.
            Quizzes and scenarios help you prepare.
          </p>
        </div>
      )}
      <section aria-labelledby="tests" className="mt-7">
        <h2 id="tests" className="text-heading">
          Topic tests
        </h2>
        <p className="mt-1 text-body-sm text-text-subtle">
          {coursePassed} of {tests.length} passed
        </p>
        <ol className="mt-3.5">
          {tests.map(({ test, status }, index) => (
            <TestStop
              key={test.id}
              test={test}
              status={status}
              progress={progress}
              now={now}
              highlighted={test.id === first}
              last={index === tests.length - 1}
            />
          ))}
        </ol>
      </section>
      <FinalExamCard progress={progress} now={now} passed={passed} total={total} />
    </div>
  );
}

function PathCard({ progress, passed, total }: { progress: StudentProgress; passed: number; total: number }) {
  const extra = openExtra(progress.exam);
  const done = statusOf(progress, findAssessment(FINAL_ID)!, demoNow()).state === "passed";
  const line = done
    ? "Training complete · your certificate is ready"
    : passed === 0
      ? `${total} topic tests in ${courses.length} courses, then one final exam`
      : passed === total
        ? `All ${total} topic tests passed · final exam left`
        : `${passed} of ${total} topic tests passed · then one final exam`;
  return (
    <section aria-labelledby="training" className="mt-5 flex flex-col gap-2.5 rounded-card-lg bg-text p-4.5 text-text-on-dark">
      <p className="text-caption text-text-on-dark-muted">Your path to the certificate</p>
      <h2 id="training" className="-mt-1 text-title-2">
        {TRAINING_TITLE}
      </h2>
      <DateChip>{extra?.dueAt ? `Extra attempt due ${formatDay(extra.dueAt)}` : `Finish by ${deadlineDay}`}</DateChip>
      <div className="mt-1.5">
        <ProgressBar label="Topic tests passed in all courses" percent={percent({ correct: passed, total })} onDark />
      </div>
      <p className="text-caption text-text-on-dark-muted">{line}</p>
      <Link
        href="/exams/training"
        className="mt-1.5 flex h-11 items-center justify-center rounded-nav bg-surface text-body-sm font-medium text-text hover:bg-surface-muted focus-visible:outline-text-on-dark"
      >
        View details
      </Link>
    </section>
  );
}

/** The chip on a test that the instructor opened once more. */
function ExtraChip() {
  return (
    <span className="mt-0.5 inline-flex items-center gap-1.5 self-start rounded-chip border border-border-strong bg-surface-muted px-2 py-0.5 text-micro">
      <RotateCcw aria-hidden size={13} strokeWidth={1.75} />
      One more attempt from your instructor
    </span>
  );
}

function Meta({ children }: { children: ReactNode }) {
  return <p className="text-caption text-text-subtle">{children}</p>;
}

const Line = ({ children }: { children: ReactNode }) => <p className="text-caption font-medium">{children}</p>;

/** What the student can do with a test or the final exam that is not locked. */
function TestState({ test, status, progress, now }: { test: Assessment; status: TestStatus; progress: StudentProgress; now: number }) {
  const { attempts: used, extra } = recordOf(progress, test.id);
  const href = entryHref(progress, test, now);
  const isExtra = extra !== undefined && used.length >= ATTEMPTS;
  const button = (label: string) => (
    <div className="mt-2 flex flex-col">
      <ButtonLink href={href} size="desktop" wide>
        {label}
      </ButtonLink>
    </div>
  );
  const textLink = (to: string, label: string) => (
    <Link href={to} className="flex min-h-11 items-center gap-1 self-start text-body-sm font-medium hover:underline">
      {label}
      <ArrowRight aria-hidden size={16} strokeWidth={1.75} />
    </Link>
  );
  switch (status.state) {
    case "passed":
      return (
        <>
          <Line>Passed {percent(status.score)}%</Line>
          {!test.topic && button("View certificate")}
        </>
      );
    case "inProgress":
      return (
        <>
          <Line>The time is running</Line>
          {button(`Back to the ${test.name}`)}
        </>
      );
    case "open":
      return (
        <>
          {isExtra ? <ExtraChip /> : <Line>Open now</Line>}
          {button(isExtra ? "See your extra attempt" : `Start ${test.name}`)}
        </>
      );
    case "waiting":
      return (
        <>
          {isExtra && <ExtraChip />}
          <Line>
            Next attempt opens {dayAndTime(status.opensAt, now)} · {attempts(status.attemptsLeft)} left
          </Line>
          {isExtra
            ? textLink(href, "See your extra attempt")
            : textLink(test.topic ? `${topicHref(test.id)}#lessons` : href, test.topic ? "Review the lessons" : "See details")}
        </>
      );
    case "revision":
      return (
        <>
          <ExtraChip />
          {button("View revision tasks")}
        </>
      );
    case "noAttempts":
      return (
        <>
          <Line>No attempts left. Your instructor has been told.</Line>
          {textLink(href, "See your result")}
        </>
      );
    case "locked":
      return null;
  }
}

function TestStop({
  test,
  status,
  progress,
  now,
  highlighted,
  last,
}: {
  test: Assessment;
  status: TestStatus;
  progress: StudentProgress;
  now: number;
  highlighted: boolean;
  last: boolean;
}) {
  const passed = status.state === "passed";
  const locked = status.state === "locked" && !highlighted;
  const used = recordOf(progress, test.id).attempts.length;
  const facts = [`${test.questions.length} questions · ${test.minutes} min`];
  if (status.state === "open" && used < ATTEMPTS) facts.push(used > 0 ? `${attempts(status.attemptsLeft)} left` : attempts(ATTEMPTS));
  if (used >= ATTEMPTS && !passed) facts.push(`${ATTEMPTS} of ${ATTEMPTS} attempts used`);
  return (
    <li className={`relative flex gap-3.5 ${last ? "" : "pb-3"}`}>
      {!last && <span aria-hidden className={`absolute top-7.5 -bottom-1 left-[13px] w-0.5 ${passed ? "bg-text" : "bg-border-input"}`} />}
      <span
        aria-hidden
        className={`relative flex size-7 shrink-0 items-center justify-center rounded-full ${passed ? "bg-text text-text-on-dark" : locked ? "bg-segment-off text-text-muted" : "border-2 border-text bg-surface"}`}
      >
        {passed ? (
          <Check size={14} strokeWidth={2.5} />
        ) : locked ? (
          <Lock size={14} strokeWidth={1.75} />
        ) : (
          <span className="size-2.5 rounded-full bg-text" />
        )}
      </span>
      <div
        className={`flex min-w-0 flex-1 flex-col gap-1 rounded-card px-3.5 py-3 ${locked ? "border border-track bg-track text-text-muted" : passed ? "border border-border bg-surface" : "border-[1.5px] border-text bg-surface"}`}
      >
        <h3 className="text-body font-semibold">
          {locked && <span className="sr-only">Locked: </span>}
          {test.title}
        </h3>
        <p className={`text-caption ${locked ? "" : "text-text-subtle"}`}>{facts.join(" · ")}</p>
        {status.state === "locked" ? (
          <>
            <p className={`text-caption ${locked ? "" : "font-medium"}`}>Opens when you’ve read all {test.title} lessons</p>
            {highlighted && (
              <Link
                href={topicHref(test.id)}
                className="flex min-h-11 items-center gap-1 self-start text-body-sm font-medium hover:underline"
              >
                Go to {test.title}
                <ArrowRight aria-hidden size={16} strokeWidth={1.75} />
              </Link>
            )}
          </>
        ) : (
          <TestState test={test} status={status} progress={progress} now={now} />
        )}
      </div>
    </li>
  );
}

function FinalExamCard({ progress, now, passed, total }: { progress: StudentProgress; now: number; passed: number; total: number }) {
  const exam = findAssessment(FINAL_ID)!;
  const status = statusOf(progress, exam, now);
  const facts = `${FINAL_EXAM.questions} questions · ${FINAL_EXAM.minutes} min`;
  return (
    <section aria-labelledby="final" className="mt-7 flex flex-col gap-3">
      <div className="flex items-center justify-between gap-2">
        <h2 id="final" className="text-heading">
          Final exam
        </h2>
        <span className="rounded-chip border border-border-strong bg-surface-muted px-2 py-0.5 text-micro text-text-secondary">
          All {courses.length} courses
        </span>
      </div>
      {status.state === "locked" ? (
        <Link
          href={entryHref(progress, exam, now)}
          className="flex flex-col gap-3 rounded-card-lg border border-border bg-surface p-4 hover:bg-surface-muted"
        >
          <span className="flex items-start gap-3">
            <IconTile icon={Lock} />
            <span className="flex min-w-0 flex-1 flex-col gap-1">
              <span className="text-body-lg leading-snug font-semibold">
                <span className="sr-only">Locked: </span>
                {exam.title}
              </span>
              <span className="text-caption text-text-subtle">{facts}</span>
              <span className="text-caption text-text-subtle">
                Pass mark {PASS_MARK}% · {attempts(ATTEMPTS)}
              </span>
              <span className="text-caption">
                Opens after all {total} topic tests · {passed} of {total} passed
              </span>
            </span>
            <ChevronRight aria-hidden size={18} strokeWidth={1.5} className="mt-0.5 shrink-0 text-text-subtle" />
          </span>
          {passed === 0 && (
            <span className="flex items-center gap-2 border-t border-border pt-3 text-caption text-text-secondary">
              <Award aria-hidden size={16} strokeWidth={1.5} />
              One certificate for all courses · valid {CERTIFICATE_MONTHS} months
            </span>
          )}
        </Link>
      ) : (
        <div className="flex flex-col gap-1 rounded-card border-[1.5px] border-text bg-surface px-3.5 py-3">
          <h3 className="text-body font-semibold">{exam.title}</h3>
          <Meta>
            {facts} · pass mark {PASS_MARK}%
          </Meta>
          <TestState test={exam} status={status} progress={progress} now={now} />
        </div>
      )}
    </section>
  );
}
