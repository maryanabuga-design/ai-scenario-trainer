"use client";

import { BookOpen, ChevronDown, CircleAlert, Pencil, Plus, Target } from "lucide-react";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { Button, ButtonLink } from "@/components/Button/Button";
import { useGroupStudents } from "@/components/GroupOverview/useGroupStudents";
import { IconTile } from "@/components/IconTile/IconTile";
import { PageHeader } from "@/components/PageHeader/PageHeader";
import { ProfileCard } from "@/components/StudentProfile/parts";
import { Toast, type ToastMessage } from "@/components/Toast/Toast";
import { findLesson, topicOfLesson, type Lesson, type LessonEdit, type Topic } from "@/lib/content";
import { trainingCourseHref, trainingLessonHref, trainingTopicHref } from "@/lib/instructor-routes";
import { minutesToRead } from "@/lib/lesson-text";
import { changeTraining, readTrainingChanges, useTrainingChanges } from "@/lib/training-changes";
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

type Section = Lesson["sections"][number] & { key: number };

const textButton = "flex min-h-11 items-center px-1.5 text-body-sm font-medium underline underline-offset-4";

function LessonForm({ lesson, topic, onSaved }: { lesson: Lesson; topic: Topic; onSaved: () => void }) {
  const { group } = useGroupStudents();
  const [title, setTitle] = useState(lesson.title);
  const [intro, setIntro] = useState(lesson.intro);
  const [points, setPoints] = useState(lesson.remember.join("\n"));
  const [sections, setSections] = useState<Section[]>(() => lesson.sections.map((section, key) => ({ ...section, key })));
  const [openKey, setOpenKey] = useState<number | null>(0);
  const [preview, setPreview] = useState(false);
  const [checked, setChecked] = useState(false);
  const form = useRef<HTMLFormElement>(null);
  const nextKey = useRef(lesson.sections.length);

  const course = courseOf(topic.id);
  const index = topic.lessons.indexOf(lesson);
  const stats = lessonStats(group, lesson);
  const texts = { title: title.trim(), intro: intro.trim(), remember: points.split("\n").map((line) => line.trim()).filter(Boolean) };
  const cleanSections = sections.map(({ heading, text }) => ({ heading: heading.trim(), text: text.trim() }));
  const changed =
    JSON.stringify([texts, cleanSections]) !==
    JSON.stringify([{ title: lesson.title, intro: lesson.intro, remember: lesson.remember }, lesson.sections.map(({ heading, text }) => ({ heading, text }))]);
  const edit: LessonEdit = { ...texts, sections: cleanSections, minutes: changed ? minutesToRead({ ...texts, sections: cleanSections }) : lesson.minutes };
  const isEmpty = ({ heading, text }: Section) => !heading.trim() || !text.trim();

  /** After a move or a delete the focus goes to a section that is there. */
  function open(key: number | null) {
    setOpenKey(key);
    requestAnimationFrame(() => form.current?.querySelector<HTMLElement>(`[data-section="${key ?? "add"}"]`)?.focus());
  }

  function move(position: number, step: number) {
    const next = [...sections];
    [next[position], next[position + step]] = [next[position + step], next[position]];
    setSections(next);
    open(sections[position].key);
  }

  const change = (key: number, part: Partial<Section>) => setSections(sections.map((section) => (section.key === key ? { ...section, ...part } : section)));

  function save(event: FormEvent) {
    event.preventDefault();
    const empty = sections.find(isEmpty);
    if (!texts.title || !texts.intro || texts.remember.length === 0 || empty) {
      setChecked(true);
      if (empty) setOpenKey(empty.key);
      requestAnimationFrame(() => form.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus());
      return;
    }
    if (changed) changeTraining({ lessons: { ...readTrainingChanges().lessons, [lesson.id]: edit } });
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
              <Field
                label="Title"
                maxLength={80}
                value={title}
                onChange={setTitle}
                error={checked && !texts.title && "Write a title."}
                hint={`About ${edit.minutes} min to read. We count it from the text.`}
              />
              <Field label="Introduction" rows={2} maxLength={400} value={intro} onChange={setIntro} error={checked && !texts.intro && "Write one or two sentences."} />
              <Field
                label="Key points"
                rows={4}
                maxLength={600}
                value={points}
                onChange={setPoints}
                error={checked && texts.remember.length === 0 && "Write at least one key point."}
                hint="One per line. Students see them at the end of the lesson."
              />
            </ProfileCard>
            <ProfileCard icon={BookOpen} title="Sections" text="Students read them in this order. Keep each one short: a heading and 2–3 sentences.">
              <ol className="flex flex-col gap-2">
                {sections.map((section, position) => {
                  const { key, heading, text } = section;
                  const name = `Section ${position + 1}`;
                  if (key !== openKey) {
                    return (
                      <li key={key}>
                        <button
                          type="button"
                          aria-expanded={false}
                          onClick={() => open(key)}
                          className="flex min-h-14 w-full items-center gap-5 rounded-option border border-border px-4 text-left hover:bg-page"
                        >
                          <span className="shrink-0 text-caption font-medium text-text-subtle">{name}</span>
                          <span className="min-w-0 flex-1 text-body font-medium wrap-anywhere">{heading || "No heading yet"}</span>
                          <ChevronDown aria-hidden size={18} strokeWidth={1.75} className="shrink-0 text-text-subtle" />
                        </button>
                      </li>
                    );
                  }
                  return (
                    <li key={key} className="flex flex-col gap-3.5 rounded-option border border-text px-4 pt-1.5 pb-4">
                      <div className="flex items-center gap-1">
                        <h3 data-section={key} tabIndex={-1} className="mr-auto text-caption font-medium text-text-subtle">
                          {name}
                        </h3>
                        {position > 0 && (
                          <button type="button" onClick={() => move(position, -1)} className={textButton}>
                            Move up
                          </button>
                        )}
                        {position < sections.length - 1 && (
                          <button type="button" onClick={() => move(position, 1)} className={textButton}>
                            Move down
                          </button>
                        )}
                        {sections.length > 1 && (
                          <button
                            type="button"
                            onClick={() => {
                              setSections(sections.filter((other) => other.key !== key));
                              open((sections[position + 1] ?? sections[position - 1]).key);
                            }}
                            className={`${textButton} text-text-muted`}
                          >
                            Delete
                          </button>
                        )}
                      </div>
                      <Field
                        label="Heading"
                        maxLength={80}
                        value={heading}
                        onChange={(value) => change(key, { heading: value })}
                        error={checked && !heading.trim() && "Write a heading."}
                      />
                      <Field
                        label="Text"
                        rows={4}
                        maxLength={1000}
                        value={text}
                        onChange={(value) => change(key, { text: value })}
                        error={checked && !text.trim() && "Write the text of the section."}
                      />
                    </li>
                  );
                })}
              </ol>
              <button
                type="button"
                data-section="add"
                onClick={() => {
                  const key = nextKey.current++;
                  setSections([...sections, { key, heading: "", text: "" }]);
                  setChecked(false);
                  open(key);
                }}
                className="-mb-2 flex min-h-11 items-center gap-2 self-start text-body-sm font-medium underline underline-offset-4"
              >
                <Plus aria-hidden size={16} strokeWidth={1.75} />
                Add a section
              </button>
            </ProfileCard>
          </div>
          <div className="flex flex-col gap-5">
            <ProfileCard icon={Target} title="Quiz" text={`${counted(lesson.quiz.length, "question")} at the end of the lesson. Right on the first try, hardest first.`}>
              <ul>
                {stats.questions.map(({ question, percent }) => (
                  <li key={question.id} className="flex items-center gap-3 border-t border-border py-2.5 text-body-sm first:border-t-0">
                    <span className="flex-1">{question.text}</span>
                    <span className="text-caption font-semibold">{percentText(percent)}</span>
                  </li>
                ))}
              </ul>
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
