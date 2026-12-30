"use client";

import { ArrowRight, Check, CircleAlert, FileText, MapPin, Trash2, Upload, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Button, ButtonLink } from "@/components/Button/Button";
import { ActionBar, ProblemBox } from "@/components/ContentEditor/parts";
import { PlaceFields } from "@/components/ContentEditor/PlaceFields";
import { QuestionFields } from "@/components/ContentEditor/QuestionFields";
import { IconTile } from "@/components/IconTile/IconTile";
import { PanelButton, SidePanel } from "@/components/SidePanel/SidePanel";
import { StatusChip } from "@/components/StatusChip/StatusChip";
import { cell, SmallTable } from "@/components/StudentProfile/parts";
import { TileRow } from "@/components/TileRow/TileRow";
import { findLesson } from "@/lib/content";
import { exampleFile, newDraftId, placeName, problemOf, type Draft } from "@/lib/content-drafts";
import { addDrafts, publishQuestions } from "@/lib/content-editing";
import { demoNow } from "@/lib/demo-date";
import { addQuestionsHref, contentHref, contentPageHref } from "@/lib/instructor-routes";
import { formOptions, questionErrors } from "@/lib/question-form";
import { useTrainingChanges } from "@/lib/training-changes";
import { AddHeader } from "./usePlace";

const SHOWN_FIRST = 6;

const inForm = (draft: Draft): Draft => ({ ...draft, question: { ...draft.question, options: formOptions(draft.question) } });
const answerText = ({ question: { type, options, correct } }: Draft) =>
  correct.length === 0 ? "Not marked" : type === "order" ? "The order in your file" : options.filter(({ id }) => correct.includes(id)).map(({ text }) => text).join(" · ");

/** The check of the example file: prepared, see `content/example-import.json`. */
export function UploadCheckView() {
  const { drafts: saved } = useTrainingChanges();
  const router = useRouter();
  const [list, setList] = useState(exampleFile.drafts);
  const [all, setAll] = useState(false);
  const [fixing, setFixing] = useState<Draft | null>(null);
  const [checked, setChecked] = useState(false);
  const panel = useRef<HTMLDivElement>(null);

  useEffect(
    () => () => {
      setList(exampleFile.drafts);
      setAll(false);
      setFixing(null);
      setChecked(false);
    },
    [],
  );

  const toFix = list.filter((draft) => problemOf(draft));
  const ready = list.filter((draft) => !problemOf(draft));
  const isLive = ({ place, question }: Draft) => findLesson(place.id)?.quiz.some(({ text }) => text === question.text) ?? false;
  const fresh = ready.filter((draft) => !isLive(draft));
  const rows = [...toFix, ...ready];
  const shown = all ? rows : rows.slice(0, SHOWN_FIRST);
  const uploadHref = addQuestionsHref("upload", exampleFile.place);
  const problem = fixing && problemOf(fixing);
  const errors = fixing ? questionErrors(fixing.question) : {};

  function add() {
    // the same question is not kept twice: neither as a draft nor after it was published
    const same = (draft: Draft) => saved.filter(({ question }) => question.text === draft.question.text).map(({ id }) => id);
    publishQuestions(fresh, demoNow(), fresh.flatMap(same));
    addDrafts(toFix.filter((draft) => same(draft).length === 0).map((draft) => ({ ...draft, id: `${newDraftId()}-${draft.id}`, checkedAt: demoNow() })));
    router.push(contentPageHref({ lesson: exampleFile.place.id, done: `${fresh.length}` }));
  }

  function save() {
    if (!fixing) return;
    if (problem || Object.keys(errors).length > 0) {
      setChecked(true);
      requestAnimationFrame(() => panel.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus());
      return;
    }
    setList(list.map((draft) => (draft.id === fixing.id ? fixing : draft)));
    setFixing(null);
  }

  return (
    <>
      <AddHeader place={exampleFile.place} title="Check your file" text="We checked every question. Add the ready ones now and fix the rest here or in your file." />
      <section aria-labelledby="files" className="flex flex-col gap-3 rounded-card-lg border border-border bg-surface p-6">
        <div className="flex items-center justify-between gap-4">
          <h2 id="files" className="text-body font-semibold">
            Files
          </h2>
          <p className="flex items-center gap-2 text-caption text-text-secondary">
            <MapPin aria-hidden size={16} strokeWidth={1.5} />
            {`Adding to ${placeName(exampleFile.place)}`}
          </p>
        </div>
        <div className="flex items-start gap-3 rounded-option bg-page p-4">
          <IconTile icon={FileText} tone="white" />
          <p className="flex min-h-10 min-w-0 flex-1 flex-col justify-center gap-0.5">
            <span className="text-body font-semibold">{exampleFile.name}</span>
            <span className="text-caption text-text-muted">{`${list.length} questions`}</span>
          </p>
          <button type="button" aria-label="Remove the file" title="Remove the file" onClick={() => router.push(uploadHref)} className="-my-0.5 flex size-11 shrink-0 items-center justify-center rounded-control hover:bg-surface-muted">
            <Trash2 aria-hidden size={18} strokeWidth={1.75} />
          </button>
        </div>
        <div className="flex items-center justify-between gap-4">
          <ButtonLink href={uploadHref} variant="secondary" size="desktop">
            <Upload aria-hidden size={18} strokeWidth={1.75} />
            Choose another file
          </ButtonLink>
          <p className="text-caption text-text-muted">Demo: this is the check of an example file. Your own file is not read.</p>
        </div>
      </section>
      <ul className="grid grid-cols-2 gap-4">
        {[
          { icon: Check, tone: "done" as const, title: `${ready.length} ready`, text: fresh.length === ready.length ? "Will be added now" : fresh.length === 0 ? "Already in the quiz" : `${ready.length - fresh.length} already in the quiz` },
          { icon: CircleAlert, tone: "blocking" as const, title: `${toFix.length} ${toFix.length === 1 ? "needs" : "need"} fixing`, text: toFix.length ? "Won’t be added now. They stay as drafts." : "Everything is fixed" },
        ].map(({ icon, tone, title, text }) => (
          <li key={tone} className="flex items-start gap-4 rounded-card-lg border border-border bg-surface p-5">
            <TileRow tile={<IconTile icon={icon} tone={tone} size={48} />} height={48} gap="" as="div">
              <span className="text-title-2">{title}</span>
              <span className="text-caption text-text-muted">{text}</span>
            </TileRow>
          </li>
        ))}
      </ul>
      <section aria-labelledby="questions" className="rounded-card-lg border border-border bg-surface px-6 pt-6 pb-2">
        <div className="flex items-center justify-between gap-4 pb-1">
          <h2 id="questions" className="text-title-3">
            Questions
          </h2>
          <p className="text-caption text-text-muted">{`${toFix.length ? "Questions to fix first · " : ""}${shown.length} of ${rows.length}`}</p>
        </div>
        <SmallTable label="Questions in the file" heads={["Question", "Correct answer", "Result of our check", "Fix"]} widths={["", "w-[24%]", "w-[30%]", "w-[8%]"]} quiet={[3]}>
          {shown.map((draft) => {
            const found = problemOf(draft);
            return (
              <tr key={draft.id}>
                <th scope="row" className={`${cell} py-3 text-left align-top font-medium`}>
                  {draft.question.text}
                  <span className="block text-micro font-normal text-text-muted">{`Row ${draft.row} in your file`}</span>
                </th>
                <td className={`${cell} py-3 align-top`}>{answerText(draft)}</td>
                <td className={`${cell} py-3 align-top`}>
                  <span className="flex flex-col items-start gap-1">
                    {found ? <StatusChip level="blocking">Needs fixing</StatusChip> : <StatusChip level="done">{isLive(draft) ? "Already in the quiz" : "Ready to add"}</StatusChip>}
                    {found && <span className="text-caption text-text-secondary">{`${found.title}.`}</span>}
                  </span>
                </td>
                <td className={`${cell} py-3 pr-0 text-right align-top`}>
                  {found && (
                    <Button
                      variant="outline"
                      size="desktop"
                      aria-label={`Fix: ${draft.question.text}`}
                      onClick={() => {
                        setFixing(inForm(draft));
                        setChecked(false);
                      }}
                    >
                      Fix
                    </Button>
                  )}
                </td>
              </tr>
            );
          })}
        </SmallTable>
        <div className="border-t border-border py-2">
          <button type="button" aria-expanded={all} onClick={() => setAll(!all)} className="flex min-h-11 items-center gap-2 text-body-sm font-medium hover:underline">
            {all ? "Show fewer" : `Show all ${rows.length}`}
            {!all && <ArrowRight aria-hidden size={16} strokeWidth={1.75} />}
          </button>
        </div>
      </section>
      <ActionBar note={toFix.length ? "Questions you don’t fix stay as drafts in Content." : "Goes live as soon as you add them."}>
        <ButtonLink href={contentHref} variant="secondary" size="desktop">
          Cancel
        </ButtonLink>
        <Button size="desktop" disabled={fresh.length === 0} onClick={add}>
          {fresh.length ? `Add ${fresh.length} ${fresh.length === 1 ? "question" : "questions"}` : "Nothing new to add"}
        </Button>
      </ActionBar>
      <SidePanel open={fixing !== null} onClose={() => setFixing(null)} labelledBy="fix-question">
        {fixing && (
          <>
            <div className="flex items-start justify-between gap-4">
              <div className="flex flex-col gap-1">
                <p className="text-caption text-text-subtle">{`Row ${fixing.row} in your file`}</p>
                <h2 id="fix-question" className="text-title-2">
                  Fix this question
                </h2>
              </div>
              <PanelButton icon={X} label="Close" onClick={() => setFixing(null)} />
            </div>
            {problem ? (
              <ProblemBox level="blocking" title={problem.title}>
                {problem.text}
              </ProblemBox>
            ) : (
              <p role="status" className="flex items-center gap-2 text-body-sm font-medium text-answer-right">
                <Check aria-hidden size={16} strokeWidth={2} />
                Fixed. Save it to add it with the others.
              </p>
            )}
            <div ref={panel} className="flex flex-col gap-5">
              <QuestionFields question={fixing.question} onChange={(question) => setFixing({ ...fixing, question })} errors={checked || problem?.kind === "noAnswer" ? errors : undefined} />
              <PlaceFields place={fixing.place} onChange={(place) => setFixing({ ...fixing, place })} />
            </div>
            <div className="sticky bottom-0 -mx-7 mt-auto -mb-7 flex justify-end gap-2 border-t border-border bg-surface px-7 py-4">
              <Button variant="secondary" size="desktop" onClick={() => setFixing(null)}>
                Cancel
              </Button>
              <Button size="desktop" onClick={save}>
                Save
              </Button>
            </div>
          </>
        )}
      </SidePanel>
    </>
  );
}
