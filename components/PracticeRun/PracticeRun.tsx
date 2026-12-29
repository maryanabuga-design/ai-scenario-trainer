"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { BottomSheet } from "@/components/BottomSheet/BottomSheet";
import { Button, ButtonLink } from "@/components/Button/Button";
import { LearnScreen } from "@/components/LearnScreen/LearnScreen";
import { firstAnswer, QuestionHint, QuestionInput, QuestionResult, questionText } from "@/components/Question/Question";
import { StepStrip } from "@/components/StepStrip/StepStrip";
import type { Question } from "@/lib/content";
import { nextQuestion } from "@/lib/practice";
import type { Practice } from "@/lib/progress";
import { isCorrect } from "@/lib/scoring";

/** What the student reads after the answer: a choice in a scenario can have its own feedback. */
const feedbackOf = ({ options, why }: Question, answer: string[]) =>
  (answer.length === 1 && options.find(({ id }) => id === answer[0])?.feedback) || why;

/**
 * Questions one by one, each with its explanation right after the answer: a quiz or a scenario.
 * Every checked answer is saved, so the student can leave and come back to the same question.
 */
export function PracticeRun({
  title,
  unit,
  back,
  questions,
  practice,
  onAnswer,
  resultHref,
  note,
  intro,
}: {
  title: string;
  unit: "Question" | "Step";
  back: { href: string; label: string };
  questions: Question[];
  practice: Practice | undefined;
  onAnswer: (questionId: string, answer: string[]) => void;
  resultHref: string;
  /** Above the first line, for a retake. */
  note?: string;
  /** What the student sees before the question. It has the id "situation". */
  intro?: (index: number) => ReactNode;
}) {
  const [draft, setDraft] = useState<string[] | null>(null);
  // the answer on the screen after "Check answer": it is saved already, so the next open question is another one
  const [checked, setChecked] = useState<{ index: number; answer: string[]; note?: string } | null>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const index = checked?.index ?? nextQuestion(questions, practice);
  const question = questions[index];
  const answer = checked?.answer ?? draft ?? firstAnswer(question);
  const right = checked !== null && isCorrect(question, checked.answer);
  const last = index === questions.length - 1;
  const shownNote = checked ? checked.note : note;

  function clear() {
    setDraft(null);
    setChecked(null);
  }

  // Next.js keeps the page and its state after leaving it: start again from the saved answers
  useEffect(() => clear, []);

  function check() {
    setChecked({ index, answer, note });
    onAnswer(question.id, answer);
  }

  function next() {
    clear();
    window.scrollTo({ top: 0 });
    // after the sheet has given the focus back
    requestAnimationFrame(() => heading.current?.focus());
  }

  return (
    <>
      <LearnScreen
        back={back}
        title={title}
        footer={
          <Button wide disabled={answer.length === 0} onClick={check}>
            Check answer
          </Button>
        }
      >
        {shownNote && <p className="mt-4 text-caption text-text-subtle">{shownNote}</p>}
        <div className={`flex flex-col gap-2 ${shownNote ? "mt-3" : "mt-6"}`}>
          <p className="text-caption text-text-subtle">
            {unit} {index + 1} of {questions.length}
          </p>
          <StepStrip label={`${unit}s answered`} done={checked ? index + 1 : index} total={questions.length} current={!checked} />
        </div>
        {intro?.(index)}
        <h1 id="question" ref={heading} tabIndex={-1}
          aria-describedby={intro && "situation"}
          className={intro ? "mt-3 text-title-3" : "mt-4 text-title-2"}>
          {questionText(question)}
        </h1>
        <QuestionHint question={question} id="question-hint" />
        <div className={intro ? "mt-3.5" : "mt-5"}>
          {checked ? (
            <QuestionResult question={question} answer={checked.answer} />
          ) : (
            <QuestionInput
              key={question.id}
              question={question}
              answer={answer}
              onChange={setDraft}
              labelledBy="question"
              describedBy="question-hint"
            />
          )}
        </div>
      </LearnScreen>
      <BottomSheet
        open={checked !== null}
        title={right ? "That’s right" : "Not quite"}
        picture={
          <Image src={`/images/badge-${right ? "" : "not-"}passed.png`} alt="" width={56} height={56} className="rounded-option" />
        }
      >
        <p className="text-body text-text-body">{feedbackOf(question, answer)}</p>
        <div className="mt-2 flex flex-col">
          {last ? (
            <ButtonLink href={resultHref} replace wide>
              See your result
            </ButtonLink>
          ) : (
            <Button wide onClick={next}>
              Next {unit.toLowerCase()}
            </Button>
          )}
        </div>
      </BottomSheet>
    </>
  );
}
