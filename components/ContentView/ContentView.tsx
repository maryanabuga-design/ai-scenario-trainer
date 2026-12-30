"use client";

import { CircleQuestionMark, Plus } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AddContentDialog } from "@/components/AddContent/AddContentDialog";
import { Button } from "@/components/Button/Button";
import { useGroupStudents } from "@/components/GroupOverview/useGroupStudents";
import { IconTile } from "@/components/IconTile/IconTile";
import { useCourseChoice } from "@/components/InstructorGate/CourseChoice";
import { PageHeader } from "@/components/PageHeader/PageHeader";
import { TabLinks } from "@/components/TabLinks/TabLinks";
import { Toast, type ToastMessage } from "@/components/Toast/Toast";
import { FINAL_ID, findAssessment } from "@/lib/assessment";
import { courses, findLesson, findQuestion, findScenario, findTopic, topicOfLesson, topicOfScenario } from "@/lib/content";
import { problemOf, topicOfPlace } from "@/lib/content-drafts";
import { courseOfTopic, examContent, topicContent, type LibraryFilter, type LibraryItem } from "@/lib/content-library";
import { addQuestionsHref, contentPageHref, type ContentParams } from "@/lib/instructor-routes";
import { useTrainingChanges } from "@/lib/training-changes";
import { LessonDetail, ScenarioDetail, TestDetail } from "./Details";
import { LessonEditor } from "./LessonEditor";
import { Library } from "./Library";
import { DraftDetail, QuestionDetail } from "./QuestionDetail";
import { ScenarioEditor } from "./ScenarioEditor";

const filters: LibraryFilter[] = ["fix", "low", "drafts"];

function doneMessage(done: string | undefined): ToastMessage | null {
  if (!done) return null;
  if (done === "drafts") return { title: "Saved as a draft", detail: "You find it in Content, under Drafts." };
  return { title: done === "1" ? "Question published" : "Questions published", detail: "Students see them from their next quiz or test." };
}

/** Everything students read and answer. What is open is in the address. */
export function ContentView() {
  const { group, now } = useGroupStudents();
  const { drafts, questions } = useTrainingChanges();
  const { course: chosenCourse } = useCourseChoice();
  const router = useRouter();
  const search = useSearchParams();
  const address = search.toString();
  const params = Object.fromEntries(search) as ContentParams;
  const [adding, setAdding] = useState({ open: false, key: 0, exam: false });
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const [visit, setVisit] = useState(0);
  const box = useRef<HTMLDivElement>(null);

  // Next.js keeps the page after leaving it: come back to it with nothing open and the saved texts
  useEffect(
    () => () => {
      setAdding(({ key }) => ({ open: false, key, exam: false }));
      setToast(null);
      setVisit((count) => count + 1);
    },
    [],
  );

  // after a save or a link that is gone the focus goes to what is open now
  useEffect(() => {
    if (address && document.activeElement === document.body) box.current?.querySelector<HTMLElement>("[data-detail]")?.focus({ preventScroll: true });
  }, [address]);

  const lesson = findLesson(params.lesson ?? "");
  const scenario = findScenario(params.scenario ?? "");
  const question = findQuestion(params.question ?? "");
  const draft = drafts.find(({ id }) => id === params.draft);
  const test = findAssessment(params.test ?? "");
  const place = question?.place ?? draft?.place;
  const topic =
    (lesson && topicOfLesson(lesson.id)) ??
    (scenario && topicOfScenario(scenario.id)) ??
    (place && topicOfPlace(place)) ??
    test?.topic ??
    findTopic(params.topic ?? "");
  const isExam = params.course === FINAL_ID || test?.id === FINAL_ID || place?.kind === "exam";
  const course = courseOfTopic(courses, topic?.id) ?? courses.find(({ id }) => id === params.course) ?? chosenCourse ?? courses[0];
  const filter = filters.find((item) => item === params.show) ?? "all";
  const base: ContentParams = { course: isExam ? FINAL_ID : course.id, ...(filter !== "all" && { show: filter }) };
  const exam = findAssessment(FINAL_ID)!;
  // the final exam is one thing: it is open at once
  const shownTest = test ?? (isExam && !place ? exam : undefined);

  const library = useMemo(
    () => (isExam ? [examContent(group, exam, drafts, now)] : course.topics.map((item) => topicContent(group, item, findAssessment(item.id)!, drafts, now))),
    [isExam, group, exam, drafts, now, course],
  );

  const toFix = drafts.filter((item) => problemOf(item));
  const kinds = new Set(toFix.map((item) => problemOf(item)?.kind));
  const firstToFix = toFix[0];
  const fixCourse = firstToFix && (firstToFix.place.kind === "exam" ? FINAL_ID : courseOfTopic(courses, topicOfPlace(firstToFix.place)?.id)?.id);

  const from = params.done;
  const fromAddress = useMemo(() => doneMessage(from), [from]);
  const closeToast = useCallback(() => {
    setToast(null);
    if (!from) return;
    const rest = new URLSearchParams(address);
    rest.delete("done");
    router.replace(`/instructor/content?${rest}`, { scroll: false });
  }, [from, address, router, setToast]);

  function go(next: ContentParams, message: ToastMessage) {
    setToast(message);
    setVisit((count) => count + 1);
    router.push(contentPageHref({ ...base, ...next }), { scroll: false });
  }

  const key = `${visit}-${address}`;
  const isNew = params.new && topic;
  const chosen: { kind: LibraryItem["kind"]; id: string } | undefined = lesson
    ? { kind: "lesson", id: lesson.id }
    : scenario
      ? { kind: "scenario", id: scenario.id }
      : shownTest
        ? { kind: "test", id: shownTest.id }
        : draft
          ? { kind: "draft", id: draft.id }
          : question
            ? question.place.kind === "quiz"
              ? { kind: "lesson", id: question.place.id }
              : { kind: "test", id: question.place.kind === "exam" ? FINAL_ID : question.place.id }
            : undefined;

  const detail =
    isNew && params.new === "lesson" ? (
      <LessonEditor key={key} topic={topic} group={group} base={base} onSaved={go} />
    ) : isNew ? (
      <ScenarioEditor key={key} topic={topic} base={base} onSaved={go} />
    ) : lesson && topic ? (
      params.edit ? <LessonEditor key={key} lesson={lesson} topic={topic} group={group} base={base} onSaved={go} /> : <LessonDetail key={key} lesson={lesson} topic={topic} group={group} base={base} />
    ) : scenario && topic ? (
      params.edit ? <ScenarioEditor key={key} scenario={scenario} topic={topic} base={base} onSaved={go} /> : <ScenarioDetail key={key} scenario={scenario} topic={topic} group={group} base={base} now={now} />
    ) : question ? (
      <QuestionDetail key={`${key}-${questions[question.question.id]?.length}`} id={question.question.id} group={group} now={now} base={base} onSaved={setToast} />
    ) : draft ? (
      <DraftDetail key={key} draft={draft} onDone={go} />
    ) : shownTest ? (
      <TestDetail
        key={key}
        test={shownTest}
        group={group}
        base={base}
        now={now}
        onAdd={() => (shownTest.topic ? router.push(addQuestionsHref("write", { kind: "test", id: shownTest.id })) : setAdding(({ key: count }) => ({ open: true, key: count + 1, exam: true })))}
      />
    ) : null;

  return (
    <div ref={box} className="flex flex-col gap-6">
      <PageHeader
        title="Content"
        description="The lessons, practice and exam questions your students get."
        actions={
          <Button size="desktop" onClick={() => setAdding(({ key: count }) => ({ open: true, key: count + 1, exam: false }))}>
            <Plus aria-hidden size={18} strokeWidth={1.75} />
            Add content
          </Button>
        }
      />
      <CourseChoice current={isExam ? FINAL_ID : course.id} />
      {toFix.length > 0 && !detail && (
        <section aria-label="Questions to fix" className="flex items-start gap-4 rounded-card-lg border border-status-on-track-border bg-status-on-track-card p-5">
          <IconTile icon={CircleQuestionMark} tone="on-track" />
          <div className="flex min-h-10 flex-1 flex-col justify-center gap-0.5">
            <h2 className="text-body font-semibold">{toFix.length === 1 ? "1 question needs a fix" : `${toFix.length} questions need a fix`}</h2>
            <p className="text-caption text-text-secondary">
              {`Our check found ${[kinds.has("noAnswer") && "a missing answer", kinds.has("mismatch") && "a mismatch with the lesson"].filter(Boolean).join(" and ")}. Students don’t see ${toFix.length === 1 ? "it until you fix it" : "them until you fix them"}.`}
            </p>
          </div>
          <Link href={contentPageHref({ course: fixCourse, show: "fix", draft: firstToFix.id })} scroll={false} className="flex min-h-11 items-center self-center px-3 text-body-sm font-semibold hover:underline">
            See what to fix
          </Link>
        </section>
      )}
      <div className={`grid items-start gap-6 ${detail ? "grid-cols-[minmax(0,5fr)_minmax(0,7fr)]" : ""}`}>
        <Library key={`${visit}-${isExam ? FINAL_ID : course.id}`} topics={library} filter={filter} base={base} chosen={chosen} openTopicId={isExam ? FINAL_ID : topic?.id} />
        {detail}
      </div>
      <AddContentDialog
        key={adding.key}
        open={adding.open}
        exam={adding.exam}
        first={topic ?? course.topics[0]}
        lessonId={lesson?.id}
        onClose={() => setAdding({ ...adding, open: false })}
      />
      <Toast side="instructor" message={toast ?? fromAddress} onClose={closeToast} />
    </div>
  );
}

function CourseChoice({ current }: { current: string }) {
  const shown = [...courses.map(({ id, title }) => ({ id: id as string, title })), { id: FINAL_ID, title: "Final exam · all courses" }];
  return (
    <div className="-my-1 flex flex-wrap items-center gap-3">
      <span aria-hidden className="text-caption font-medium text-text-subtle">
        Showing
      </span>
      <TabLinks label="Choose a course or the final exam" links={shown.map(({ id, title }) => ({ id, title, href: contentPageHref({ course: id }) }))} current={current} />
    </div>
  );
}
