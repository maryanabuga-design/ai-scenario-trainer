"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { BottomSheet } from "@/components/BottomSheet/BottomSheet";
import { Button, ButtonLink } from "@/components/Button/Button";
import { StepStrip } from "@/components/StepStrip/StepStrip";
import type { Question } from "@/lib/content";
import { dayAndTime } from "@/lib/dates";
import { demoNow } from "@/lib/demo-date";
import { answeredCount } from "@/lib/practice";
import type { Practice } from "@/lib/progress";

const words = {
  quiz: {
    heading: "Continue the quiz?",
    before: "the ",
    after: " quiz",
    saved: "Your answers so far are saved.",
    progress: (done: number, total: number) => `${done} of ${total} answered`,
    next: "question",
    warning: "Starting over clears your answers in this quiz. Quizzes are practice and don’t count towards your topic test.",
  },
  scenario: {
    heading: "Continue where you left off?",
    before: "",
    after: "",
    saved: "Your choices so far are saved.",
    progress: (done: number, total: number) => `Step ${done + 1} of ${total}`,
    next: "step",
    warning: "Starting over clears your choices in this run. Practice runs don’t count towards your topic test.",
  },
};

/** Opens a quiz or a scenario. When it was left before the end, it first asks: continue or start over. */
export function PracticeButton({
  kind,
  title,
  href,
  questions,
  practice,
  onStartOver,
  variant,
  children,
}: {
  kind: keyof typeof words;
  title: string;
  href: string;
  questions: Question[];
  practice: Practice | undefined;
  onStartOver: () => void;
  variant?: "primary" | "secondary";
  children: ReactNode;
}) {
  const router = useRouter();
  const [asking, setAsking] = useState(false);
  const done = answeredCount(questions, practice);
  const { heading, before, after, saved, progress, next, warning } = words[kind];

  // Next.js keeps the page and its state after leaving it: do not show the sheet again
  useEffect(() => () => setAsking(false), []);

  if (done === 0) {
    return (
      <ButtonLink href={href} variant={variant} wide>
        {children}
      </ButtonLink>
    );
  }
  return (
    <>
      <Button variant={variant} wide aria-haspopup="dialog" onClick={() => setAsking(true)}>
        {children}
      </Button>
      <BottomSheet open={asking} onClose={() => setAsking(false)} title={heading}>
        <p className="-mt-1.5 text-body text-text-secondary">
          You left {before}
          <strong className="font-semibold">{title}</strong>
          {after} before the end. {saved}
        </p>
        <div className="flex flex-col gap-2.5 rounded-card border border-border bg-page p-3.5">
          <div className="flex items-baseline justify-between gap-3">
            <p className="text-body font-semibold">{progress(done, questions.length)}</p>
            {practice?.answeredAt !== undefined && (
              <p className="text-caption text-text-subtle">{dayAndTime(practice.answeredAt, demoNow())}</p>
            )}
          </div>
          <StepStrip label={`${done} of ${questions.length} answered`} done={done} total={questions.length} current={false} />
        </div>
        <p className="text-caption text-text-subtle">{warning}</p>
        <div className="mt-0.5 flex flex-col gap-2">
          <ButtonLink href={href} wide>
            Continue from {next} {done + 1}
          </ButtonLink>
          <Button
            variant="outline"
            wide
            onClick={() => {
              onStartOver();
              router.push(href);
            }}
          >
            Start over
          </Button>
        </div>
      </BottomSheet>
    </>
  );
}
