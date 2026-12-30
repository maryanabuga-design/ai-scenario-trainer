"use client";

import { ArrowLeft, Clock, Lock } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/Button/Button";
import { Dialog } from "@/components/Dialog/Dialog";
import { firstAnswer, QuestionHint, QuestionInput, questionText } from "@/components/Question/Question";
import { leaveAttempt, questionsOf, saveAnswer, submitAttempt, TRAINING_TITLE, type Assessment } from "@/lib/assessment";
import { demoNow } from "@/lib/demo-date";
import type { Attempt, StudentProgress } from "@/lib/progress";
import { updateProgress } from "@/lib/progress-store";
import { testHref, testResultHref } from "@/lib/routes";
import { useAssessment } from "./useAssessment";

export function TestRunView({ testId }: { testId: string }) {
  const { studentId, test, record, status } = useAssessment(testId);
  const router = useRouter();
  const attempt = record.attempts.at(-1);
  const running = status.state === "inProgress";
  // submitted or out of time: the result; left: the list of tests; an attempt out of time is scored first
  const next = !attempt
    ? testHref(test.id)
    : attempt.finishedAt === undefined
      ? null
      : attempt.score
        ? testResultHref(test.id)
        : "/exams";

  useEffect(() => {
    if (!running && next) router.replace(next);
  }, [running, next, router]);

  if (!running || !attempt) {
    return (
      <main aria-busy className="flex-1">
        <span className="sr-only">Loading</span>
      </main>
    );
  }
  return (
    <Run
      key={attempt.startedAt}
      test={test}
      attempt={attempt}
      number={record.attempts.length}
      endsAt={status.endsAt}
      onChange={(change) => updateProgress(studentId, (progress) => change(progress, test, demoNow()))}
    />
  );
}

type Change = (progress: StudentProgress, test: Assessment, now: number) => StudentProgress;

/** "14:38" */
const clock = (seconds: number) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;

function Timer({ endsAt }: { endsAt: number }) {
  const [now, setNow] = useState(demoNow);
  useEffect(() => {
    const timer = setInterval(() => setNow(demoNow()), 500);
    return () => clearInterval(timer);
  }, []);
  const seconds = Math.max(0, Math.ceil((endsAt - now) / 1000));
  return (
    <>
      <span
        role="timer"
        aria-label={`Time left ${Math.floor(seconds / 60)} minutes ${seconds % 60} seconds`}
        className="flex h-10 items-center gap-1.5 rounded-control bg-text px-3.5 text-body font-semibold text-text-on-dark tabular-nums"
      >
        <Clock aria-hidden size={18} strokeWidth={1.75} />
        {clock(seconds)}
      </span>
      <span role="status" className="sr-only">
        {seconds <= 60 ? "1 minute left" : seconds <= 300 ? "5 minutes left" : ""}
      </span>
    </>
  );
}

/** "23 and 41", "3, 4 and 5" or "3, 4, 5, 6, 7 and 9 more" */
function listNumbers(numbers: number[]) {
  const shown = numbers.length > 6 ? [...numbers.slice(0, 5), `${numbers.length - 5} more`] : numbers;
  return shown.length === 1 ? `${shown[0]}` : `${shown.slice(0, -1).join(", ")} and ${shown.at(-1)}`;
}

function Run({
  test,
  attempt,
  number,
  endsAt,
  onChange,
}: {
  test: Assessment;
  attempt: Attempt;
  /** Which attempt it is, counted from 1. */
  number: number;
  endsAt: number;
  onChange: (change: Change) => void;
}) {
  const { name, topic } = test;
  const questions = questionsOf(test, attempt);
  const answers = attempt.answers ?? {};
  // after a reload the student goes on with the first question without an answer
  const [index, setIndex] = useState(() => Math.max(0, questions.findIndex(({ id }) => !answers[id])));
  const [dialog, setDialog] = useState<"leave" | "finish" | null>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const current = useRef<HTMLButtonElement>(null);
  const question = questions[index];
  const last = index === questions.length - 1;
  const missing = questions.flatMap(({ id }, position) => (answers[id] ? [] : [position + 1]));
  const attemptsLeft = Math.max(0, test.attempts - number);
  const shortName = topic ? "topic test" : "exam";

  useEffect(() => () => setDialog(null), []);

  useEffect(() => {
    current.current?.scrollIntoView({ inline: "center", block: "nearest" });
  }, [index]);

  const save = (answer: string[]) => onChange((progress, item, now) => saveAnswer(progress, item, question.id, answer, now));

  /** Steps already have an order: going on without a change means the student agrees with it. */
  function keepOrder() {
    if (question.type === "order" && !answers[question.id]) save(firstAnswer(question));
  }

  function go(to: number) {
    setIndex(to);
    window.scrollTo({ top: 0 });
    heading.current?.focus({ preventScroll: true });
  }

  return (
    <>
      <main className="flex flex-1 flex-col px-4 pt-[max(1.25rem,env(safe-area-inset-top))] pb-6">
        <div className="flex items-center justify-between gap-3">
          <button
            type="button"
            aria-label={`Leave the ${name}`}
            aria-haspopup="dialog"
            onClick={() => setDialog("leave")}
            className="flex size-11 shrink-0 items-center justify-center rounded-control border border-border bg-surface hover:bg-surface-muted"
          >
            <ArrowLeft aria-hidden size={20} strokeWidth={1.5} />
          </button>
          <Timer endsAt={endsAt} />
        </div>
        <div className="mt-5 flex justify-between text-caption text-text-subtle">
          <p>
            Question {index + 1} of {questions.length}
          </p>
          <p>{questions.length - missing.length} answered</p>
        </div>
        <nav aria-label="Questions" className="-mx-4 mt-1.5 overflow-x-auto px-4 py-1 [scrollbar-width:none]">
          <ol className="flex w-max gap-1.5">
            {questions.map(({ id }, position) => {
              const answered = answers[id] !== undefined;
              const isCurrent = position === index;
              return (
                <li key={id}>
                  <button
                    type="button"
                    ref={isCurrent ? current : undefined}
                    aria-label={`Question ${position + 1}, ${answered ? "answered" : "not answered"}`}
                    aria-current={isCurrent ? "step" : undefined}
                    onClick={() => go(position)}
                    className={`flex size-11 items-center justify-center rounded-nav text-caption ${isCurrent ? "border-2 border-text bg-surface font-semibold" : answered ? "bg-text font-medium text-text-on-dark" : "border border-dashed border-border-control bg-surface font-medium text-text-subtle"}`}
                  >
                    {position + 1}
                  </button>
                </li>
              );
            })}
          </ol>
        </nav>
        <p className="mt-5 text-caption text-text-subtle">{topic ? `Topic test · ${test.title}` : `${TRAINING_TITLE} · Final exam`}</p>
        <h1 id="question" ref={heading} tabIndex={-1} className="mt-1 text-title-2">
          {questionText(question)}
        </h1>
        <QuestionHint question={question} id="question-hint" />
        <div className="mt-5">
          <QuestionInput
            key={question.id}
            question={question}
            answer={answers[question.id] ?? firstAnswer(question)}
            onChange={save}
            labelledBy="question"
            describedBy="question-hint"
          />
        </div>
      </main>
      <div className="sticky bottom-0 z-10 flex gap-2 border-t border-border bg-surface px-4 pt-3 pb-[max(1.75rem,env(safe-area-inset-bottom))]">
        <Button variant="secondary" disabled={index === 0} onClick={() => go(index - 1)}>
          Previous
        </Button>
        <div className="flex flex-1 flex-col">
          <Button
            wide
            onClick={() => {
              keepOrder();
              if (last) setDialog("finish");
              else go(index + 1);
            }}
          >
            {last ? `Finish ${shortName}` : "Next"}
          </Button>
        </div>
      </div>
      <Dialog
        open={dialog === "finish"}
        onClose={() => setDialog(null)}
        icon={Lock}
        title={`Finish the ${shortName}?`}
        actions={
          <>
            <Button wide onClick={() => onChange(submitAttempt)}>
              Submit {shortName}
            </Button>
            <Button variant="secondary" wide onClick={() => setDialog(null)}>
              Back to questions
            </Button>
          </>
        }
      >
        <p>
          <strong className="font-semibold text-text">
            {missing.length === 0
              ? `All ${questions.length} questions are answered.`
              : `${missing.length === 1 ? "1 question has" : `${missing.length} questions have`} no answer: ${listNumbers(missing)}.`}
          </strong>{" "}
          {missing.length > 0 && (missing.length === 1 ? "It’ll count as wrong. " : "They’ll count as wrong. ")}
          You can’t change answers after you submit.
        </p>
      </Dialog>
      <Dialog
        open={dialog === "leave"}
        onClose={() => setDialog(null)}
        icon={Clock}
        title={`Leave the ${shortName}?`}
        actions={
          <>
            <Button wide onClick={() => setDialog(null)}>
              Keep going
            </Button>
            <Button variant="secondary" wide onClick={() => onChange(leaveAttempt)}>
              Leave and end attempt
            </Button>
          </>
        }
      >
        <p>
          If you leave now, this attempt ends and{" "}
          <strong className="font-semibold text-text">your answers won’t be saved</strong>. It counts as used: you’ll have{" "}
          {attemptsLeft === 0 ? "no attempts" : attemptsLeft === 1 ? "1 attempt" : `${attemptsLeft} attempts`} left.
        </p>
      </Dialog>
    </>
  );
}
