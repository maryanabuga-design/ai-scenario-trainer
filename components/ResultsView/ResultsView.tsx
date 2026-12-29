"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { GiveAttemptDialog } from "@/components/GiveAttempt/GiveAttemptDialog";
import { StudentPanelHost, usePanel } from "@/components/GroupOverview/StudentPanelHost";
import { useGroupStudents } from "@/components/GroupOverview/useGroupStudents";
import { useCourseChoice } from "@/components/InstructorGate/CourseChoice";
import { MessageStudentsDialog } from "@/components/MessageStudents/MessageStudentsDialog";
import { sendMessage } from "@/components/MessageStudents/sendMessage";
import { PageHeader } from "@/components/PageHeader/PageHeader";
import { FINAL_ID, findAssessment, type Assessment } from "@/lib/assessment";
import { courses } from "@/lib/content";
import type { GroupStudent } from "@/lib/group-students";
import { resultsHref } from "@/lib/instructor-routes";
import { sendReminder } from "@/lib/reminders";
import { questionResults, readyForExam, testResults } from "@/lib/results";
import { reminderFor, statusOf } from "@/lib/student-status";
import { ExamCards, ExamNumbers } from "./ExamCards";
import { NotTaken } from "./NotTaken";
import { ClosePanel, QuestionPanel, ReadyPanel } from "./Panels";
import { QuestionsTable } from "./QuestionsTable";
import { ScoresCard } from "./ScoresCard";
import { TestNumbers } from "./TestNumbers";

const count = (value: number) => `${value} ${value === 1 ? "student" : "students"}`;

/** How the group does in a topic test or the final exam. The test is in the address. */
export function ResultsView() {
  const { course: chosenCourse } = useCourseChoice();
  const asked = useSearchParams().get("test") ?? "";
  const found = findAssessment(asked);
  // a topic that was taken out of the training has no tab
  const isShown = found && (!found.topic || courses.some(({ topics }) => topics.some(({ id }) => id === found.id)));
  const test = isShown ? found : findAssessment((chosenCourse ?? courses[0]).topics[0].id)!;
  return (
    <>
      <PageHeader title="Results" description="How your group does on topic tests and the final exam." />
      <TestChoice test={test} />
      <Results key={test.id} test={test} />
    </>
  );
}

function TestChoice({ test }: { test: Assessment }) {
  const shown = [...courses.map(({ topics, title, id }) => ({ id: id as string, title, testId: topics[0].id })), { id: FINAL_ID, title: "Final exam · all courses", testId: FINAL_ID }];
  const current = courses.find(({ topics }) => topics.some(({ id }) => id === test.id));
  return (
    <div className="flex flex-col gap-6">
      <div className="-my-1 flex flex-wrap items-center gap-3">
        <span aria-hidden className="text-caption font-medium text-text-subtle">
          Showing
        </span>
        <nav aria-label="Choose a course or the final exam" className="inline-flex gap-0.5 rounded-control bg-track p-1">
          {shown.map(({ id, title, testId }) => {
            const chosen = id === (current?.id ?? FINAL_ID);
            return (
              // 36px high in the design; the touch area is 44px
              <Link
                key={id}
                href={resultsHref(testId)}
                replace
                scroll={false}
                aria-current={chosen ? "true" : undefined}
                className={`relative flex h-9 items-center rounded-nav px-3.5 text-body-sm whitespace-nowrap after:absolute after:-inset-y-1 after:inset-x-0 ${chosen ? "bg-surface font-semibold text-switch-text shadow-switch" : "font-medium text-text-hover hover:text-text"}`}
              >
                {title}
              </Link>
            );
          })}
        </nav>
      </div>
      {current && (
        <nav aria-label="Choose a test" className="flex flex-wrap gap-1 border-b border-border">
          {current.topics.map(({ id, title }) => (
            <Link
              key={id}
              href={resultsHref(id)}
              replace
              scroll={false}
              aria-current={id === test.id ? "page" : undefined}
              className={`-mb-px flex h-11 items-center border-b-2 px-3.5 text-body-sm ${id === test.id ? "border-text font-semibold" : "border-transparent font-medium text-text-subtle hover:text-text"}`}
            >
              {`${title} test`}
            </Link>
          ))}
        </nav>
      )}
    </div>
  );
}

/** The open panel: a question by its id, or a list of students. */
type Open = { kind: "question"; id: string } | { kind: "close" | "ready" } | null;

function Results({ test }: { test: Assessment }) {
  const { group, now } = useGroupStudents();
  const panel = usePanel();
  const { setOpenId, setToast } = panel;
  const [open, setOpen] = useState<Open>(null);
  const [giving, setGiving] = useState<GroupStudent | null>(null);
  /** Who gets a message, or null when it is closed. */
  const [writingTo, setWritingTo] = useState<string[] | null>(null);

  // Next.js keeps the page after leaving it: come back to it with nothing open
  useEffect(
    () => () => {
      setOpen(null);
      setGiving(null);
      setWritingTo(null);
    },
    [],
  );

  const statuses = useMemo(() => group.map((student) => statusOf(student, now)), [group, now]);
  const results = useMemo(() => testResults(group, test, now), [group, test, now]);
  const questions = useMemo(() => questionResults(test, results.taken), [test, results]);
  const ready = useMemo(() => (test.topic ? [] : readyForExam(group, test, now)), [group, test, now]);
  const question = open?.kind === "question" ? questions.find((item) => item.question.id === open.id) : undefined;
  // a student, the extra attempt or a message comes in front; closing it leads back to the panel
  const free = panel.openId === null && !giving && writingTo === null;

  function remind(students: GroupStudent[], textFor: (student: GroupStudent) => { title: string; text: string }) {
    for (const student of students) sendReminder(student.id, textFor(student));
    setOpen(null);
    setToast({ title: `Reminder sent to ${count(students.length)}`, detail: "It arrives in the app and by email." });
  }
  const remindReady = () => remind(ready.map(({ student }) => student), (student) => reminderFor(student, now));
  const openStudents = open?.kind === "close" ? results.close : open?.kind === "ready" ? ready : (question?.wrong ?? []);
  const list = openStudents.flatMap(({ student }) => statuses.find((status) => status.student.id === student.id) ?? []);
  const label = open?.kind === "close" ? "Close to passing" : open?.kind === "ready" ? "Ready, not started" : "Got it wrong";

  return (
    <>
      {!test.topic && <ExamNumbers results={results} ready={ready.length} />}
      {results.taken.length === 0 ? (
        <NotTaken test={test} results={results} />
      ) : (
        <>
          {test.topic && <TestNumbers test={test} results={results} />}
          <ScoresCard test={test} results={results} onSeeClose={() => setOpen({ kind: "close" })} />
        </>
      )}
      {!test.topic && <ExamCards questions={questions} ready={ready} onSeeAll={() => setOpen({ kind: "ready" })} onRemind={remindReady} />}
      {questions.length > 0 && <QuestionsTable test={test} questions={questions} onOpen={(id) => setOpen({ kind: "question", id })} />}

      <QuestionPanel
        test={test}
        result={free ? question : undefined}
        onClose={() => setOpen(null)}
        onStudent={setOpenId}
        onRemind={(topicTitle) =>
          question &&
          remind(question.wrong.map(({ student }) => student), () => ({
            title: `${topicTitle}: one thing to repeat`,
            text: `Look again at the question “${question.question.text}” Read the lessons of ${topicTitle} once more.`,
          }))
        }
      />
      <ClosePanel
        test={test}
        list={free && open?.kind === "close" ? results.close : null}
        now={now}
        onClose={() => setOpen(null)}
        onStudent={setOpenId}
        onGive={setGiving}
        onMessage={() => setWritingTo(results.close.map(({ student }) => student.id))}
      />
      <ReadyPanel list={free && open?.kind === "ready" ? ready : null} now={now} onClose={() => setOpen(null)} onStudent={setOpenId} onRemind={remindReady} />
      {giving && (
        <GiveAttemptDialog
          student={giving}
          testId={test.id}
          now={now}
          onClose={() => setGiving(null)}
          onGiven={(message) => {
            setGiving(null);
            setOpen(null);
            setToast(message);
          }}
        />
      )}
      {writingTo && (
        <MessageStudentsDialog
          open
          onClose={() => setWritingTo(null)}
          statuses={statuses}
          chosenAtFirst={writingTo}
          onSend={(to, subject, message) => {
            setToast(sendMessage(to, subject, message));
            setWritingTo(null);
            setOpen(null);
          }}
        />
      )}
      <StudentPanelHost panel={panel} list={list} statuses={statuses} label={label} now={now} />
    </>
  );
}
