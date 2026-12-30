"use client";

import { Award, CircleCheck, CircleX, FileQuestion, GraduationCap } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { answerLines } from "@/components/AnswerReview/AnswerReview";
import { EmptyState } from "@/components/EmptyState/EmptyState";
import { useGroupStudents } from "@/components/GroupOverview/useGroupStudents";
import { IconTile } from "@/components/IconTile/IconTile";
import { questionText } from "@/components/Question/Question";
import { StatusChip } from "@/components/StatusChip/StatusChip";
import { PAGE_SIZE, Pages } from "@/components/StudentsView/Pages";
import { answersOf } from "@/lib/attempt-answers";
import { findAssessment, questionsOf, recordOf, TRAINING_TITLE, type Assessment } from "@/lib/assessment";
import { examTopicOf, type Question } from "@/lib/content";
import { formatDay } from "@/lib/dates";
import type { GroupStudent } from "@/lib/group-students";
import { studentAnswersHref, studentHref } from "@/lib/instructor-routes";
import type { Attempt } from "@/lib/progress";
import { isCorrect, isPass, percent } from "@/lib/scoring";
import { PASS_MARK } from "@/lib/training-rules";
import { BackLink, BigFact, cardLook, NotPassed } from "./parts";

const MINUTE = 60 * 1000;
const pill = "inline-flex h-11 items-center rounded-control border px-3.5 text-body-sm font-medium";
const pillLook = (chosen: boolean) => `${pill} ${chosen ? "border-text bg-text text-text-on-dark" : "border-border bg-surface hover:bg-surface-muted"}`;

/** Every answer of one attempt. The address says which: "?test=evacuation&attempt=1". */
export function StudentAnswersView({ studentId }: { studentId: string }) {
  const { group } = useGroupStudents();
  const search = useSearchParams();
  const number = Number(search.get("attempt") ?? 1);
  const student = group.find(({ id }) => id === studentId);
  const test = findAssessment(search.get("test") ?? "");
  const attempt = student && test && recordOf(student.progress, test.id).attempts[number - 1];
  return (
    <>
      <BackLink href={studentHref(studentId)}>{student?.name ?? "Back to the profile"}</BackLink>
      {student && test && attempt?.score ? (
        <Answers key={`${test.id}-${number}`} student={student} test={test} attempt={attempt} number={number} />
      ) : (
        <EmptyState icon={FileQuestion}>There are no answers for this attempt.</EmptyState>
      )}
    </>
  );
}

function Answers({ student, test, attempt, number }: { student: GroupStudent; test: Assessment; attempt: Attempt; number: number }) {
  const { id, firstName, name, progress } = student;
  const [onlyWrong, setOnlyWrong] = useState(false);
  const [page, setPage] = useState(0);
  const { attempts } = recordOf(progress, test.id);
  const { score, startedAt, finishedAt = startedAt } = attempt;

  // Next.js keeps the page after leaving it: come back to the first questions
  useEffect(
    () => () => {
      setOnlyWrong(false);
      setPage(0);
    },
    [],
  );

  const items = useMemo(() => {
    const answers = answersOf(id, progress, test, attempt) ?? {};
    return questionsOf(test, attempt).map((question, index) => {
      const answer = answers[question.id] ?? [];
      return { question, number: index + 1, answer, right: isCorrect(question, answer) };
    });
  }, [id, progress, test, attempt]);

  if (!score) return null;
  const testName = test.topic ? `${test.title} test` : "Final exam";
  const wrong = items.filter(({ right }) => !right);
  const list = onlyWrong ? wrong : items;
  const filters = [
    { label: "All", count: items.length, value: false },
    { label: "Wrong", count: wrong.length, value: true },
  ];

  return (
    <>
      <header className={cardLook}>
        <div className="flex items-start gap-4">
          <IconTile icon={test.topic ? GraduationCap : Award} size={48} />
          <div className="flex flex-1 flex-col gap-1">
            <p className="text-caption text-text-muted">{test.course ? `${test.course.title} · topic test` : TRAINING_TITLE}</p>
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="text-title-1">{test.title}</h1>
              {isPass(score) ? <StatusChip level="done">Passed</StatusChip> : <NotPassed />}
            </div>
            <p className="text-body-sm text-text-muted">
              {`${name} · ${testName}, ${number > test.attempts ? "extra attempt" : `attempt ${number} of ${test.attempts}`}`}
            </p>
          </div>
          {attempts.length > 1 && (
            <nav aria-label="Attempts" className="flex gap-2">
              {attempts.map((item, index) => {
                const current = index + 1 === number;
                return (
                  item.score && (
                    <Link key={index} href={studentAnswersHref(id, test.id, index + 1)} replace aria-current={current ? "page" : undefined} className={pillLook(current)}>
                      {index < test.attempts ? `Attempt ${index + 1}` : "Extra attempt"}
                    </Link>
                  )
                );
              })}
            </nav>
          )}
        </div>
        <dl className="mt-5 grid grid-cols-4 gap-4 border-t border-border pt-5">
          <BigFact label="Score" value={`${percent(score)}%`} text={`Pass mark ${score.passMark ?? PASS_MARK}%`} />
          <BigFact label="Correct answers" value={`${score.correct} of ${score.total}`} text={wrong.length === 0 ? "No mistakes" : `${wrong.length} wrong`} />
          <BigFact
            label={`${testName} attempts`}
            value={`${Math.min(attempts.length, test.attempts)} of ${test.attempts}`}
            text={attempts.length > test.attempts ? "And 1 extra" : `Used ${attempts.length} of its own ${test.attempts}`}
          />
          <BigFact label="Taken" value={formatDay(finishedAt)} text={`${Math.max(1, Math.round((finishedAt - startedAt) / MINUTE))} min`} />
        </dl>
      </header>

      <section aria-labelledby="answers" className="overflow-hidden rounded-card-lg border border-border bg-surface">
        <div className="flex items-start justify-between gap-4 px-6 pt-5 pb-2">
          <div className="flex flex-col gap-0.5">
            <h2 id="answers" className="text-heading">
              Questions and answers
            </h2>
            <p className="text-caption text-text-muted">In the order {firstName} saw them.</p>
          </div>
          <div role="group" aria-label="Filter questions" className="flex gap-2">
            {filters.map(({ label, count, value }) => (
              <button
                key={label}
                type="button"
                aria-pressed={onlyWrong === value}
                onClick={() => {
                  setOnlyWrong(value);
                  setPage(0);
                }}
                className={pillLook(onlyWrong === value)}
              >
                {label} {count}
              </button>
            ))}
          </div>
        </div>
        {list.length === 0 ? (
          <p className="px-6 py-10 text-center text-body text-text-secondary">No wrong answers in this attempt.</p>
        ) : (
          <ol className="px-6 pb-2">
            {list.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE).map((item) => (
              <AnswerRow key={item.question.id} {...item} firstName={firstName} topic={test.topic ? undefined : examTopicOf(item.question.id)?.title} />
            ))}
          </ol>
        )}
        <Pages page={page} total={list.length} onPage={setPage} />
      </section>
    </>
  );
}

function AnswerRow({ question, number, answer, right, firstName, topic }: { question: Question; number: number; answer: string[]; right: boolean; firstName: string; topic?: string }) {
  const Icon = right ? CircleCheck : CircleX;
  const given = `${firstName}’s answer`;
  return (
    <li className="flex items-start gap-3.5 border-t border-border py-3.5 first:border-t-0">
      <Icon aria-hidden size={20} strokeWidth={1.5} className="mt-0.5 shrink-0" />
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <h3 className="text-body font-medium">
          <span className="text-text-subtle">{number}.</span> {questionText(question)}
        </h3>
        {topic && <p className="text-micro font-normal text-text-subtle">{topic}</p>}
        {right ? (
          <p className="text-body-sm text-text-muted">{`${given}: ${answerLines(question, answer).join(" · ")}`}</p>
        ) : (
          <div className="mt-1 flex flex-col gap-1.5 rounded-option bg-track px-4 py-3 text-body-sm text-text-secondary">
            <p>
              <strong className="font-semibold text-text">{given}:</strong> {answerLines(question, answer).join(" · ")}
            </p>
            <p>
              <strong className="font-semibold text-text">Correct answer:</strong> {answerLines(question, question.correct).join(" · ")}
            </p>
            <p>{question.why}</p>
          </div>
        )}
      </div>
      <StatusChip level={right ? "done" : "blocking"} icon={right ? undefined : CircleX}>
        {right ? "Correct" : "Wrong"}
      </StatusChip>
    </li>
  );
}
