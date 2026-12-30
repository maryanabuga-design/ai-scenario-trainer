import { ChevronRight, Eye, Plus } from "lucide-react";
import Link from "next/link";
import { useState, type FormEvent } from "react";
import { Button, ButtonLink } from "@/components/Button/Button";
import { CoverField } from "@/components/ContentEditor/CoverField";
import { SaveNote } from "@/components/ContentEditor/parts";
import { SectionsEditor } from "@/components/ContentEditor/SectionsEditor";
import { emptyLesson, useLessonForm } from "@/components/ContentEditor/useLessonForm";
import { Field } from "@/components/InstructorTraining/Field";
import { LessonPreview } from "@/components/InstructorTraining/LessonPreview";
import { counted, percentText } from "@/components/InstructorTraining/parts";
import { cardLook } from "@/components/StudentProfile/parts";
import type { ToastMessage } from "@/components/Toast/Toast";
import type { Lesson, Topic } from "@/lib/content";
import { saveLesson } from "@/lib/content-editing";
import { demoNow } from "@/lib/demo-date";
import type { GroupStudent } from "@/lib/group-students";
import { addQuestionsHref, contentPageHref, type ContentParams } from "@/lib/instructor-routes";
import { lessonStats } from "@/lib/training-stats";
import { DetailHead } from "./parts";

/** Without `lesson` it writes a new one. */
export function LessonEditor({ lesson, topic, group, base, onSaved }: { lesson?: Lesson; topic: Topic; group: GroupStudent[]; base: ContentParams; onSaved: (params: ContentParams, message: ToastMessage) => void }) {
  const { form, edit, changed, check, ...fields } = useLessonForm(lesson ?? emptyLesson);
  const [preview, setPreview] = useState(false);
  const index = lesson ? topic.lessons.indexOf(lesson) : -1;
  // most correct first, as in the design of the editor
  const questions = lesson ? lessonStats(group, lesson).questions.toSorted((a, b) => (b.percent ?? -1) - (a.percent ?? -1)) : [];

  function save(event: FormEvent) {
    event.preventDefault();
    if (!check()) return;
    const id = lesson && !changed ? lesson.id : saveLesson(edit, topic.id, demoNow(), lesson?.id);
    if (!id) onSaved({ new: "lesson", topic: topic.id }, { title: "Not saved", detail: "This demo has room for 10 new lessons." });
    else if (lesson) onSaved({ lesson: id }, { title: "Changes saved", detail: "Students see the new version." });
    else onSaved({ lesson: id }, { title: "Lesson saved", detail: "Add a quiz question: then students can see it." });
  }

  return (
    <section aria-label={lesson ? "Edit lesson" : "New lesson"} className={cardLook}>
      <form ref={form} noValidate onSubmit={save} className="flex flex-col gap-5">
        <DetailHead
          eyebrow={index < 0 ? `${topic.title} · New lesson` : `${topic.title} · Lesson ${index + 1} of ${topic.lessons.length}`}
          title={lesson ? "Edit lesson" : "New lesson"}
          actions={
            <Button variant="secondary" size="desktop" onClick={() => setPreview(true)}>
              <Eye aria-hidden size={18} strokeWidth={1.75} />
              Preview
            </Button>
          }
        />
        <Field label="Title" maxLength={80} {...fields.title} />
        <CoverField lessonId={lesson?.id ?? ""} cover={fields.cover.value} minutes={edit.minutes} onChange={fields.cover.onChange} />
        <Field label="Introduction" rows={2} maxLength={400} {...fields.intro} />
        <div className="flex flex-col gap-2">
          <h3 className="text-body-sm font-semibold">{`Sections · ${fields.sections.rows.length}`}</h3>
          <SectionsEditor sections={fields.sections} />
        </div>
        <Field label="Remember (key points, one per line)" rows={4} maxLength={600} {...fields.points} />
        {lesson && (
          <div>
            <div className="flex items-center justify-between gap-4 pb-2">
              <h3 className="text-body-sm font-semibold">{`Quiz · ${counted(questions.length, "question")}`}</h3>
              {questions.length > 0 && <p className="text-caption text-text-muted">Correct on first try · most correct first</p>}
            </div>
            {questions.length > 0 && (
              <ul className="rounded-option border border-border px-3.5">
                {questions.map(({ question, percent }) => (
                  <li key={question.id} className="border-t border-border first:border-t-0">
                    <Link href={contentPageHref({ ...base, question: question.id })} scroll={false} className="group flex min-h-14 items-center gap-3 py-2 text-body-sm">
                      <span className="flex-1 font-medium group-hover:underline">{question.text}</span>
                      <span className="font-semibold">{percentText(percent)}</span>
                      <ChevronRight aria-hidden size={16} strokeWidth={1.75} className="shrink-0 text-text-subtle" />
                    </Link>
                  </li>
                ))}
              </ul>
            )}
            <Link href={addQuestionsHref("write", { kind: "quiz", id: lesson.id })} className="mt-1 inline-flex min-h-11 items-center gap-2 text-body-sm font-medium underline underline-offset-4">
              <Plus aria-hidden size={16} strokeWidth={1.75} />
              Add a question
            </Link>
          </div>
        )}
        <SaveNote>
          {lesson ? "Changes go live as soon as you save. Students who already read the lesson keep their progress." : "Students see a new lesson as soon as its quiz has a question. It doesn’t close a topic test that is already open."}
        </SaveNote>
        <div className="flex justify-end gap-2 border-t border-border pt-5">
          <ButtonLink href={contentPageHref({ ...base, ...(lesson && { lesson: lesson.id }) })} scroll={false} variant="secondary" size="desktop">
            Cancel
          </ButtonLink>
          <Button type="submit" size="desktop">
            {lesson ? "Save changes" : "Save lesson"}
          </Button>
        </div>
      </form>
      <LessonPreview lesson={preview ? { id: "", summary: "", quizLength: 0, quiz: [], ...lesson, ...edit } : null} onClose={() => setPreview(false)} />
    </section>
  );
}
