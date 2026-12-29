"use client";

import { BookOpen, Calendar, Check, ChevronRight, CircleQuestionMark, Lock, MessageCircle, RotateCcw, Signpost } from "lucide-react";
import Link from "next/link";
import { ButtonLink } from "@/components/Button/Button";
import { EmptyState } from "@/components/EmptyState/EmptyState";
import { Note } from "@/components/InfoRow/InfoRow";
import { LearnScreen } from "@/components/LearnScreen/LearnScreen";
import { StepStrip } from "@/components/StepStrip/StepStrip";
import { openExtra } from "@/lib/assessment";
import { findLesson, findScenario, findTopic } from "@/lib/content";
import { formatDay, formatDayTime } from "@/lib/dates";
import { latestScore } from "@/lib/practice";
import { revisionDone, type RevisionTask, type StudentProgress } from "@/lib/progress";
import { lessonHref, scenarioHref, testRunHref } from "@/lib/routes";
import { questionsOf } from "@/lib/topic-step";
import { PASS_MARK } from "@/lib/training-rules";
import { SkipWait } from "./SkipWait";
import { StartTest } from "./StartTest";
import { useAssessment } from "./useAssessment";

const icons = { lessons: BookOpen, scenario: Signpost, quiz: CircleQuestionMark };

function describe(progress: StudentProgress, task: RevisionTask, since: number) {
  const { done, total } = revisionDone(progress, task, since);
  const finished = done >= total;
  if (task.kind === "lessons") {
    const topic = findTopic(task.id);
    const next = topic?.lessons.find(({ id }) => {
      const lesson = progress.lessons[id];
      return (lesson?.rereadAt ?? lesson?.readAt ?? -Infinity) < since;
    });
    return {
      finished,
      title: `${topic?.title} lessons`,
      text: `${done} of ${total} read again`,
      href: lessonHref(next?.id ?? topic?.lessons[0].id ?? ""),
    };
  }
  const scenario = task.kind === "scenario" ? findScenario(task.id) : undefined;
  const lesson = findLesson(task.id);
  const score = scenario
    ? latestScore(progress.scenarios[task.id], questionsOf(scenario))
    : lesson && latestScore(progress.lessons[task.id]?.quiz, lesson.quiz);
  return {
    finished,
    title: scenario ? `Scenario: ${scenario.title}` : `Quiz: ${lesson?.title}`,
    text: finished && score ? `Done · ${score.correct} of ${score.total} correct` : "Not done yet",
    href: scenario ? scenarioHref(task.id) : lessonHref(task.id),
  };
}

/** The attempt the instructor gave after three failed ones: what to revise, and the start when it is open. */
export function TestExtraView({ testId }: { testId: string }) {
  const { progress, test, record, status, subtitle } = useAssessment(testId);
  const back = { href: "/exams", label: "Back to exams" };
  const { extra } = record;

  if (status.state === "inProgress") {
    return (
      <LearnScreen back={back}>
        <h1 className="mt-4.5 mb-5 text-title-1">One more attempt</h1>
        <EmptyState icon={RotateCcw} action={<ButtonLink href={testRunHref(test.id)}>Back to the {test.name}</ButtonLink>}>
          The time is running.
        </EmptyState>
      </LearnScreen>
    );
  }
  if (!extra || !openExtra(record) || status.state === "passed") {
    return (
      <LearnScreen back={back}>
        <h1 className="mt-4.5 mb-5 text-title-1">One more attempt</h1>
        <EmptyState icon={RotateCcw} action={<ButtonLink href="/exams">Back to exams</ButtonLink>}>
          {`There is no extra attempt to use for this ${test.name}.`}
        </EmptyState>
      </LearnScreen>
    );
  }

  const tasks = extra.tasks.map((task) => ({ ...task, ...describe(progress, task, extra.givenAt) }));
  const done = tasks.filter(({ finished }) => finished).length;
  const next = tasks.find(({ finished }) => !finished);
  const due = extra.dueAt === undefined ? "" : ` · due ${formatDay(extra.dueAt)}`;
  return (
    <LearnScreen
      back={back}
      footer={
        next ? (
          <ButtonLink href={next.href} wide>
            Continue revision
          </ButtonLink>
        ) : status.state === "open" ? (
          <StartTest test={test} used={record.attempts.length} />
        ) : (
          <>
            <ButtonLink href="/exams" wide>
              Back to exams
            </ButtonLink>
            <SkipWait test={test} />
          </>
        )
      }
    >
      <p className="mt-4 text-caption text-text-subtle">{subtitle}{test.topic && " topic test"}</p>
      <h1 className="mt-1 text-title-1">One more attempt</h1>
      <p className="mt-2 text-body text-text-secondary">
        {next
          ? "Your instructor gave you one more attempt. Do these revision tasks to open it."
          : status.state === "open"
            ? "Revision done. Your extra attempt is open."
            : "Revision done. Your extra attempt opens soon."}
      </p>
      {extra.note && (
        <div className="mt-5 flex flex-col gap-2 rounded-card-lg border border-border bg-surface p-4">
          <p className="flex items-center gap-2 text-caption text-text-subtle">
            <MessageCircle aria-hidden size={16} strokeWidth={1.5} />
            Note from your instructor
          </p>
          <p className="text-body text-text-body">{extra.note}</p>
        </div>
      )}
      <section aria-labelledby="revision" className="mt-6 flex flex-col gap-3">
        <div className="flex items-baseline justify-between gap-3">
          <h2 id="revision" className="text-heading">
            Revision tasks
          </h2>
          <p className="text-caption text-text-subtle">
            {done} of {tasks.length} done
          </p>
        </div>
        <StepStrip label="Revision tasks done" done={done} total={tasks.length} current={false} />
        <ul className="flex flex-col gap-2">
          {tasks.map(({ kind, id, finished, title, text, href }) => {
            const Icon = finished ? Check : icons[kind];
            return (
              <li key={`${kind}-${id}`}>
                <Link
                  href={href}
                  className="flex min-h-16 items-center gap-3 rounded-card border border-border bg-surface px-3 py-2.5 hover:bg-surface-muted"
                >
                  <span
                    aria-hidden
                    className={`flex size-9 shrink-0 items-center justify-center rounded-nav ${finished ? "bg-text text-text-on-dark" : "bg-surface-muted"}`}
                  >
                    <Icon size={18} strokeWidth={finished ? 2 : 1.5} />
                  </span>
                  <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                    <span className="text-body font-medium">{title}</span>
                    <span className="text-caption text-text-subtle">{text}</span>
                  </span>
                  <ChevronRight aria-hidden size={18} strokeWidth={1.5} className="shrink-0 text-text-subtle" />
                </Link>
              </li>
            );
          })}
        </ul>
      </section>
      <div className="mt-5">
        {next ? (
          <Note
            icon={Lock}
            title="Opens when all tasks are done"
            text={extra.opensAt ? `Not before ${formatDay(extra.opensAt)}${due}` : `Then you get 1 attempt at the ${test.name}${due}`}
          />
        ) : status.state === "waiting" ? (
          <Note icon={Lock} title={`Opens ${formatDayTime(status.opensAt)}`} text={`1 attempt at the ${test.name}${due}`} />
        ) : (
          <Note
            icon={Calendar}
            title={`Open now${extra.dueAt === undefined ? "" : ` · due ${formatDayTime(extra.dueAt)}`}`}
            text={`1 attempt · ${test.questions.length} questions · ${test.minutes} min · pass mark ${PASS_MARK}%`}
          />
        )}
      </div>
    </LearnScreen>
  );
}
