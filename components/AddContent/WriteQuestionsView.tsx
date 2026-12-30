"use client";

import { Eye, Plus, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/Button/Button";
import { ActionBar } from "@/components/ContentEditor/parts";
import { QuestionFields } from "@/components/ContentEditor/QuestionFields";
import { QuestionsPreview } from "@/components/ContentEditor/QuestionsPreview";
import { counted } from "@/components/InstructorTraining/parts";
import { cardLook } from "@/components/StudentProfile/parts";
import { TileRow } from "@/components/TileRow/TileRow";
import { FINAL_ID } from "@/lib/assessment";
import type { Place } from "@/lib/content";
import { newDraftId, placeName, type Draft } from "@/lib/content-drafts";
import { addDrafts, publishQuestions, removeDraft, saveDraft } from "@/lib/content-editing";
import { demoNow } from "@/lib/demo-date";
import { contentPageHref } from "@/lib/instructor-routes";
import { emptyQuestion, isBlank, isReady, questionErrors } from "@/lib/question-form";
import { useTrainingChanges } from "@/lib/training-changes";
import { AddHeader, NoPlace, placeKind, usePlace } from "./usePlace";

const emptyDraft = (place: Place, id: string): Draft => ({ id, place, question: emptyQuestion(id) });

export function WriteQuestionsView() {
  const place = usePlace();
  return place ? <WriteQuestions key={`${place.kind}-${place.id}`} place={place} /> : <NoPlace />;
}

/** Writes several questions for one place. Every letter is saved as a draft. */
function WriteQuestions({ place }: { place: Place }) {
  const { drafts } = useTrainingChanges();
  const router = useRouter();
  const [openId, setOpenId] = useState<string | null>(null);
  const [checked, setChecked] = useState(false);
  const [preview, setPreview] = useState(false);
  const card = useRef<HTMLElement>(null);

  useEffect(
    () => () => {
      setOpenId(null);
      setChecked(false);
      setPreview(false);
    },
    [],
  );

  // questions from a file are fixed in Content
  const saved = drafts.filter((draft) => draft.row === undefined && draft.place.kind === place.kind && draft.place.id === place.id);
  const list = saved.length ? saved : [emptyDraft(place, `draft-${place.kind}-${place.id}`)];
  const open = list.find(({ id }) => id === openId) ?? list[list.length - 1];
  const number = list.indexOf(open) + 1;
  const written = list.filter(({ question }) => !isBlank(question));
  const home = contentPageHref({ ...(place.kind === "quiz" ? { lesson: place.id } : { test: place.kind === "exam" ? FINAL_ID : place.id }) });

  function show(id: string) {
    setOpenId(id);
    setChecked(false);
    requestAnimationFrame(() => card.current?.querySelector<HTMLElement>("textarea")?.focus());
  }

  function add() {
    const draft = emptyDraft(place, newDraftId());
    // the first one is only on the screen until something is written
    addDrafts(saved.length ? [draft] : [...list, draft]);
    show(draft.id);
  }

  function remove() {
    const next = list[number] ?? list[number - 2];
    removeDraft(open.id);
    setChecked(false);
    if (next) show(next.id);
    else setOpenId(null);
  }

  const dropBlank = () => list.filter(({ question }) => isBlank(question)).forEach(({ id }) => removeDraft(id));

  function publish() {
    const wrong = written.find(({ question }) => !isReady(question)) ?? (written.length ? undefined : open);
    if (wrong) {
      setOpenId(wrong.id);
      setChecked(true);
      requestAnimationFrame(() => card.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus());
      return;
    }
    publishQuestions(written, demoNow(), list.map(({ id }) => id));
    router.push(`${home}&done=${written.length}`);
  }

  function keep() {
    dropBlank();
    router.push(written.length ? `${home}&done=drafts` : home);
  }

  return (
    <>
      <AddHeader place={place} title="Write questions" text={`For the ${placeKind(place)}: ${placeName(place)}. Drafts save as you type.`} />
      <div className="grid grid-cols-[320px_minmax(0,1fr)] items-start gap-6">
        <section aria-label="Questions" className="flex flex-col gap-2 rounded-card-lg border border-border bg-surface p-4">
          <h2 className="px-4 pb-1 text-caption font-semibold text-text-muted">{counted(list.length, "question")}</h2>
          <ol className="flex flex-col gap-1">
            {list.map(({ id, question }, index) => {
              const chosen = id === open.id;
              return (
                <li key={id}>
                  <button type="button" aria-current={chosen ? "true" : undefined} onClick={() => show(id)} className={`flex min-h-16 w-full items-start gap-3 rounded-control px-4 py-3.25 text-left ${chosen ? "bg-surface-muted" : "hover:bg-page"}`}>
                    <TileRow
                      tile={
                        <span aria-hidden className={`flex size-7 shrink-0 items-center justify-center rounded-tile text-caption font-semibold ${chosen ? "bg-text text-text-on-dark" : "bg-surface-muted"}`}>
                          {index + 1}
                        </span>
                      }
                      height={38}
                      gap="gap-px"
                    >
                      <span className="line-clamp-1 text-body-sm font-medium wrap-anywhere">{question.text || "New question"}</span>
                      <span className="text-micro font-normal text-text-muted">{isReady(question) ? "Ready" : chosen ? "Editing" : "Not finished"}</span>
                    </TileRow>
                  </button>
                </li>
              );
            })}
          </ol>
          <Button variant="secondary" size="desktop" wide onClick={add}>
            <Plus aria-hidden size={16} strokeWidth={1.75} />
            Add a question
          </Button>
        </section>
        <section ref={card} aria-labelledby="question-title" className={`${cardLook} flex flex-col gap-5`}>
          <h2 id="question-title" className="text-title-3">{`Question ${number}`}</h2>
          <QuestionFields key={open.id} question={open.question} onChange={(question) => saveDraft({ ...open, question })} errors={checked ? questionErrors(open.question) : undefined} canChangeType />
          <div className="flex gap-2">
            <Button variant="secondary" size="desktop" onClick={() => setPreview(true)}>
              <Eye aria-hidden size={18} strokeWidth={1.75} />
              Preview as student
            </Button>
            <Button variant="secondary" size="desktop" disabled={list.length === 1 && isBlank(open.question)} onClick={remove}>
              <Trash2 aria-hidden size={18} strokeWidth={1.75} />
              Delete question
            </Button>
          </div>
        </section>
      </div>
      <ActionBar note={place.kind === "quiz" ? "Goes live as soon as you publish. Results students already have stay as they are." : "Goes live as soon as you publish, for new attempts only."}>
        <Button variant="secondary" size="desktop" onClick={keep}>
          Save as draft
        </Button>
        <Button size="desktop" onClick={publish}>
          {`Publish ${counted(Math.max(1, written.length), "question")}`}
        </Button>
      </ActionBar>
      <QuestionsPreview items={preview ? [{ question: open.question }] : null} onClose={() => setPreview(false)} />
    </>
  );
}
