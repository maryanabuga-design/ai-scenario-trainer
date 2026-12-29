import { ChevronLeft, ChevronRight, Clock, Eye, Trash2 } from "lucide-react";
import Link from "next/link";
import { useRef, useState, type FormEvent } from "react";
import { Button, ButtonLink } from "@/components/Button/Button";
import { ProblemBox, SaveNote } from "@/components/ContentEditor/parts";
import { PlaceFields } from "@/components/ContentEditor/PlaceFields";
import { QuestionFields } from "@/components/ContentEditor/QuestionFields";
import { QuestionsPreview } from "@/components/ContentEditor/QuestionsPreview";
import { StatusChip } from "@/components/StatusChip/StatusChip";
import { cardLook } from "@/components/StudentProfile/parts";
import type { ToastMessage } from "@/components/Toast/Toast";
import { findAssessment, FINAL_ID } from "@/lib/assessment";
import { findLesson, findQuestion, type Level, type Question } from "@/lib/content";
import { placeName, problemOf, type Draft } from "@/lib/content-drafts";
import { publishQuestions, removeDraft, saveDraft, saveQuestion } from "@/lib/content-editing";
import { testQuestions } from "@/lib/content-library";
import { dayName } from "@/lib/dates";
import { demoNow } from "@/lib/demo-date";
import type { GroupStudent } from "@/lib/group-students";
import { contentPageHref, type ContentParams } from "@/lib/instructor-routes";
import { formOptions, isReady, questionErrors } from "@/lib/question-form";
import { DetailHead, filterLook, Published, squareLook } from "./parts";

const levels: Record<Level, string> = { basic: "Basic", medium: "Medium", hard: "Hard" };

/** Answers of "Put in order" stand in the right order in a form. */
const inForm = (question: Question): Question => ({ ...question, options: formOptions(question) });

/** The focus goes to the first mistake of a form. */
const focusMistake = (form: HTMLFormElement | null) => requestAnimationFrame(() => form?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus());

export function QuestionDetail({ id, group, now, base, onSaved }: { id: string; group: GroupStudent[]; now: number; base: ContentParams; onSaved: (message: ToastMessage) => void }) {
  const { question: saved, place, first } = findQuestion(id)!;
  const [start] = useState(() => inForm(saved));
  const [question, setQuestion] = useState(start);
  const [checked, setChecked] = useState(false);
  const [preview, setPreview] = useState(false);
  const form = useRef<HTMLFormElement>(null);

  const inQuiz = place.kind === "quiz";
  const test = inQuiz ? undefined : findAssessment(place.kind === "exam" ? FINAL_ID : place.id);
  const results = test ? testQuestions(group, test, now) : [];
  const list = test ? test.questions : (findLesson(place.id)?.quiz ?? []);
  const index = list.findIndex((item) => item.id === id);
  const result = results[index]?.result;
  const back: ContentParams = { ...base, ...(inQuiz ? { lesson: place.id } : { test: test!.id }) };
  const changed = JSON.stringify(question) !== JSON.stringify(start);
  const usual = result?.options.filter(({ correct }) => !correct).sort((a, b) => b.percent - a.percent)[0];
  const [before, after] = [list[index - 1], list[index + 1]];

  function save(event: FormEvent) {
    event.preventDefault();
    if (!isReady(question)) {
      setChecked(true);
      focusMistake(form.current);
      return;
    }
    if (changed) saveQuestion(question, demoNow());
    onSaved({ title: "Changes saved", detail: "New attempts get the new version." });
  }

  const step = (target: Question | undefined, label: string, Icon: typeof ChevronLeft) =>
    target ? (
      <Link href={contentPageHref({ ...base, question: target.id })} scroll={false} aria-label={label} className={`${squareLook} border border-border hover:bg-surface-muted`}>
        <Icon aria-hidden size={18} strokeWidth={1.75} />
      </Link>
    ) : (
      <span aria-hidden className={`${squareLook} border border-border text-text-subtle opacity-50`}>
        <Icon size={18} strokeWidth={1.75} />
      </span>
    );

  return (
    <section aria-label="Edit question" className={`${cardLook} flex flex-col gap-5`}>
      <div className="-mt-2 flex items-center gap-2 border-b border-border pb-3">
        <Link href={contentPageHref(back)} scroll={false} className="mr-auto flex min-h-11 items-center gap-2 text-body-sm font-medium hover:underline">
          <ChevronLeft aria-hidden size={16} strokeWidth={1.75} />
          {`All ${list.length} questions`}
        </Link>
        {index >= 0 && <span className="text-body-sm text-text-muted">{`Question ${index + 1} of ${list.length}`}</span>}
        {step(before, "Previous question", ChevronLeft)}
        {step(after, "Next question", ChevronRight)}
      </div>
      <DetailHead
        eyebrow={`${placeName(place)} · ${inQuiz ? "Quiz question" : place.kind === "exam" ? "Exam question" : "Test question"}`}
        title="Edit question"
        chip={index < 0 ? <StatusChip level="neutral">Not asked now</StatusChip> : <Published />}
        actions={
          <Button variant="secondary" size="desktop" onClick={() => setPreview(true)}>
            <Eye aria-hidden size={18} strokeWidth={1.75} />
            Preview
          </Button>
        }
      />
      {(saved.editedAt ?? saved.addedAt) && (
        <p className="-mt-3 flex items-center gap-2 text-caption text-text-muted">
          <Clock aria-hidden size={16} strokeWidth={1.5} />
          {`${saved.editedAt ? "Changed" : "Published"} by you · ${dayName((saved.editedAt ?? saved.addedAt)!, now)}`}
        </p>
      )}
      {result?.hint === "wording" && usual && (
        <ProblemBox level="warning" title={`Check wording · ${result.percent}% correct`}>
          {`${usual.percent}% chose “${usual.text.replace(/[“”]/g, "")}”. Most mistakes are the same answer: students may read the question in another way than you mean it.`}
        </ProblemBox>
      )}
      <form ref={form} noValidate onSubmit={save} className="flex flex-col gap-5">
        <QuestionFields
          question={question}
          onChange={setQuestion}
          errors={checked ? questionErrors(question) : undefined}
          chose={result && Object.fromEntries(result.options.map((option) => [option.id, option.percent]))}
          changedFrom={first.text !== question.text ? first.text : undefined}
        />
        <div role="group" aria-label="Difficulty" className="flex items-center gap-2">
          <span aria-hidden className="mr-2 text-body-sm font-semibold">
            Difficulty
          </span>
          {(Object.keys(levels) as Level[]).map((level) => {
            const active = level === (question.level ?? "medium");
            return (
              <button key={level} type="button" aria-pressed={active} onClick={() => setQuestion({ ...question, level })} className={filterLook(active)}>
                {levels[level]}
              </button>
            );
          })}
        </div>
        <SaveNote>{inQuiz ? "Goes live as soon as you save. Results students already have stay as they are." : "Goes live as soon as you save, for new attempts only."}</SaveNote>
        <div className="flex justify-end gap-2 border-t border-border pt-5">
          <ButtonLink href={contentPageHref(back)} scroll={false} variant="secondary" size="desktop">
            {changed ? "Cancel" : "Back"}
          </ButtonLink>
          <Button type="submit" size="desktop">
            Save changes
          </Button>
        </div>
      </form>
      <QuestionsPreview items={preview ? [{ question }] : null} onClose={() => setPreview(false)} />
    </section>
  );
}

/** A question that is not published: to finish, or to fix what our check found. */
export function DraftDetail({ draft: saved, onDone }: { draft: Draft; onDone: (params: ContentParams, message: ToastMessage) => void }) {
  const [draft, setDraft] = useState<Draft>(() => ({ ...saved, question: inForm(saved.question) }));
  const [checked, setChecked] = useState(false);
  const [preview, setPreview] = useState(false);
  const form = useRef<HTMLFormElement>(null);
  const { place, question } = draft;
  const problem = problemOf(draft);
  const wasProblem = problemOf(saved);
  const home: ContentParams = place.kind === "quiz" ? { lesson: place.id } : { test: place.kind === "exam" ? FINAL_ID : place.id };

  function publish(event: FormEvent) {
    event.preventDefault();
    if (!isReady(question) || problem) {
      setChecked(true);
      focusMistake(form.current);
      return;
    }
    publishQuestions([{ place, question }], demoNow(), [draft.id]);
    onDone(home, { title: "Question published", detail: "Students see it from their next quiz or test." });
  }

  return (
    <section aria-label="Draft question" className={`${cardLook} flex flex-col gap-5`}>
      <DetailHead
        eyebrow={placeName(place)}
        title={wasProblem ? "Fix this question" : "Finish this question"}
        chip={wasProblem ? <StatusChip level="blocking">Needs a fix</StatusChip> : <StatusChip level="neutral">Draft</StatusChip>}
        note={saved.row ? `Row ${saved.row} in your file. Students don’t see it yet.` : "Students don’t see it yet."}
      />
      {problem && (
        <ProblemBox level="blocking" title={problem.title}>
          {problem.text}
        </ProblemBox>
      )}
      <form ref={form} noValidate onSubmit={publish} className="flex flex-col gap-5">
        <QuestionFields question={question} onChange={(next) => setDraft({ ...draft, question: next })} errors={checked || problem?.kind === "noAnswer" ? questionErrors(question) : undefined} canChangeType />
        <PlaceFields place={place} onChange={(next) => setDraft({ ...draft, place: next })} />
        <div className="flex gap-2">
          <Button variant="secondary" size="desktop" onClick={() => setPreview(true)}>
            <Eye aria-hidden size={18} strokeWidth={1.75} />
            Preview as student
          </Button>
          <Button
            variant="secondary"
            size="desktop"
            onClick={() => {
              removeDraft(draft.id);
              onDone({}, { title: "Draft deleted", action: { label: "Undo", onSelect: () => saveDraft(saved) } });
            }}
          >
            <Trash2 aria-hidden size={18} strokeWidth={1.75} />
            Delete
          </Button>
        </div>
        <div className="flex justify-end gap-2 border-t border-border pt-5">
          <Button
            variant="secondary"
            size="desktop"
            onClick={() => {
              saveDraft(draft);
              onDone({ draft: draft.id }, { title: "Draft saved", detail: "Students don’t see it until you publish it." });
            }}
          >
            Save as draft
          </Button>
          <Button type="submit" size="desktop">
            Publish question
          </Button>
        </div>
      </form>
      <QuestionsPreview items={preview ? [{ question }] : null} onClose={() => setPreview(false)} />
    </section>
  );
}
