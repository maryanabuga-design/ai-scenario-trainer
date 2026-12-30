"use client";

import { BookOpen, CircleAlert, Pencil, Plus, Target } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import { Button, ButtonLink } from "@/components/Button/Button";
import { SectionsEditor } from "@/components/ContentEditor/SectionsEditor";
import { useLessonForm } from "@/components/ContentEditor/useLessonForm";
import { useGroupStudents } from "@/components/GroupOverview/useGroupStudents";
import { IconTile } from "@/components/IconTile/IconTile";
import { PageHeader } from "@/components/PageHeader/PageHeader";
import { ProfileCard } from "@/components/StudentProfile/parts";
import { Toast, type ToastMessage } from "@/components/Toast/Toast";
import { findLesson, topicOfLesson, type Lesson, type Topic } from "@/lib/content";
import { saveLesson } from "@/lib/content-editing";
import { demoNow } from "@/lib/demo-date";
import { addQuestionsHref, contentPageHref, trainingCourseHref, trainingLessonHref, trainingTopicHref } from "@/lib/instructor-routes";
import { useTrainingChanges } from "@/lib/training-changes";
import { courseOf, lessonStats } from "@/lib/training-stats";
import { Field } from "./Field";
import { LessonPreview } from "./LessonPreview";
import { Breadcrumb, counted, percentText } from "./parts";

export function EditLessonView({ lessonId }: { lessonId: string }) {
  const { lessons } = useTrainingChanges();
  const router = useRouter();
  const [visit, setVisit] = useState(0);
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const hideToast = useCallback(() => setToast(null), []);
  const lesson = findLesson(lessonId);
  const topic = topicOfLesson(lessonId);

  // Next.js keeps the page after leaving it: come back to the saved text
  useEffect(
    () => () => {
      setVisit((count) => count + 1);
      setToast(null);
    },
    [],
  );

  if (!lesson || !topic) return null;
  return (
    <>
      <LessonForm
        key={`${visit}-${JSON.stringify(lessons[lessonId])}`}
        lesson={lesson}
        topic={topic}
        onSaved={() =>
          setToast({
            title: "Lesson saved",
            detail: "Students see the new version.",
            action: { label: "See the lesson", onSelect: () => router.push(trainingLessonHref(lessonId)) },
          })
        }
      />
      <Toast side="instructor" message={toast} onClose={hideToast} />
    </>
  );
}

function LessonForm({ lesson, topic, onSaved }: { lesson: Lesson; topic: Topic; onSaved: () => void }) {
  const { group } = useGroupStudents();
  const { form, edit, changed, check, ...fields } = useLessonForm(lesson);
  const [preview, setPreview] = useState(false);

  const course = courseOf(topic.id);
  const index = topic.lessons.indexOf(lesson);
  const stats = lessonStats(group, lesson);

  function save(event: FormEvent) {
    event.preventDefault();
    if (!check()) return;
    if (changed) saveLesson(edit, topic.id, demoNow(), lesson.id);
    onSaved();
  }

  return (
    <>
      <Breadcrumb
        path={[
          { href: trainingCourseHref(course.id), label: course.title },
          { href: trainingTopicHref(topic.id), label: topic.title },
          { href: trainingLessonHref(lesson.id), label: `Lesson ${index + 1}` },
        ]}
        current="Edit"
      />
      <PageHeader
        eyebrow={`${topic.title} · Lesson ${index + 1} of ${topic.lessons.length}`}
        title="Edit lesson"
        actions={
          <Button variant="secondary" size="desktop" onClick={() => setPreview(true)}>
            Preview as a student
          </Button>
        }
      />
      <form ref={form} noValidate onSubmit={save} className="flex flex-col gap-5">
        <div className="grid grid-cols-[minmax(0,2fr)_minmax(0,1fr)] items-start gap-5">
          <div className="flex flex-col gap-5">
            <ProfileCard icon={Pencil} title="Lesson">
              <Field label="Title" maxLength={80} {...fields.title} hint={`About ${edit.minutes} min to read. We count it from the text.`} />
              <Field label="Introduction" rows={2} maxLength={400} {...fields.intro} />
              <Field label="Key points" rows={4} maxLength={600} {...fields.points} hint="One per line. Students see them at the end of the lesson." />
            </ProfileCard>
            <ProfileCard icon={BookOpen} title="Sections" text="Students read them in this order. Keep each one short: a heading and 2–3 sentences.">
              <SectionsEditor sections={fields.sections} />
            </ProfileCard>
          </div>
          <div className="flex flex-col gap-5">
            <ProfileCard icon={Target} title="Quiz" text={`${counted(lesson.quiz.length, "question")} at the end of the lesson. Right on the first try, hardest first.`}>
              <ul>
                {stats.questions.map(({ question, percent }) => (
                  <li key={question.id} className="flex items-center gap-3 border-t border-border py-2.5 text-body-sm first:border-t-0">
                    <Link href={contentPageHref({ question: question.id })} className="flex min-h-11 flex-1 items-center hover:underline">
                      {question.text}
                    </Link>
                    <span className="text-caption font-semibold">{percentText(percent)}</span>
                  </li>
                ))}
              </ul>
              <Link href={addQuestionsHref("write", { kind: "quiz", id: lesson.id })} className="-mb-2 flex min-h-11 items-center gap-2 self-start text-body-sm font-medium underline underline-offset-4">
                <Plus aria-hidden size={16} strokeWidth={1.75} />
                Add a question
              </Link>
            </ProfileCard>
            <div className="flex items-start gap-3 rounded-card-lg border border-status-on-track-card-border bg-status-on-track-card p-5">
              <IconTile icon={CircleAlert} tone="on-track" size={36} />
              <p className="flex flex-col gap-1">
                <span className="text-body font-semibold">What happens when you save</span>
                <span className="text-body-sm text-text-secondary">
                  Students see the new version the next time they open the lesson. Their progress and quiz results stay as they are.
                </span>
              </p>
            </div>
          </div>
        </div>
        <div className="flex justify-end gap-2 border-t border-border pt-5">
          <ButtonLink href={trainingLessonHref(lesson.id)} variant="secondary" size="desktop">
            {changed ? "Cancel" : "Back to the lesson"}
          </ButtonLink>
          <Button type="submit" size="desktop">
            Save changes
          </Button>
        </div>
      </form>
      <LessonPreview lesson={preview ? { ...lesson, ...edit } : null} onClose={() => setPreview(false)} />
    </>
  );
}
