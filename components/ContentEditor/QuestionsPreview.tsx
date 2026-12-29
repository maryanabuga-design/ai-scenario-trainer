import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/Button/Button";
import { firstAnswer, QuestionHint, QuestionInput, QuestionResult, questionText } from "@/components/Question/Question";
import { PanelButton, SidePanel } from "@/components/SidePanel/SidePanel";
import type { Question } from "@/lib/content";

export type PreviewItem = { question: Question; situation?: string | null };

/** Questions one by one as the student sees them. Nothing is saved. */
export function QuestionsPreview({ items, name = "Question", onClose }: { items: PreviewItem[] | null; name?: string; onClose: () => void }) {
  return (
    <SidePanel open={items !== null} onClose={onClose} labelledBy="questions-preview">
      <div className="flex items-center justify-between gap-3">
        <h2 id="questions-preview" className="text-heading">
          As a student sees it
        </h2>
        <PanelButton icon={X} label="Close" onClick={onClose} />
      </div>
      {items && items.length > 0 && <Pager items={items} name={name} />}
    </SidePanel>
  );
}

function Pager({ items, name }: { items: PreviewItem[]; name: string }) {
  const [index, setIndex] = useState(0);
  const { question } = items[index];
  return (
    <>
      {items.length > 1 && (
        <div className="flex items-center gap-2">
          <p aria-live="polite" className="mr-auto text-body-sm text-text-muted">{`${name} ${index + 1} of ${items.length}`}</p>
          {index > 0 && <PanelButton icon={ChevronLeft} label={`Previous ${name.toLowerCase()}`} onClick={() => setIndex(index - 1)} />}
          {index < items.length - 1 && <PanelButton icon={ChevronRight} label={`Next ${name.toLowerCase()}`} onClick={() => setIndex(index + 1)} />}
        </div>
      )}
      <OneQuestion key={question.id} {...items[index]} />
    </>
  );
}

function OneQuestion({ question, situation }: PreviewItem) {
  const [answer, setAnswer] = useState(() => firstAnswer(question));
  const [checked, setChecked] = useState(false);
  const why = (question.type === "single" && question.options.find(({ id }) => id === answer[0])?.feedback) || question.why;
  return (
    <div className="flex flex-col gap-4 rounded-card-lg border border-border bg-page p-4">
      {situation && <p className="text-body text-text-secondary">{situation}</p>}
      <div>
        <h3 id="preview-question" className="text-title-3">
          {questionText(question)}
        </h3>
        <QuestionHint question={question} id="preview-hint" />
      </div>
      {checked ? (
        <>
          <QuestionResult question={question} answer={answer} />
          <p role="status" className="text-body text-text-secondary">
            {why}
          </p>
        </>
      ) : (
        <QuestionInput question={question} answer={answer} onChange={setAnswer} labelledBy="preview-question" describedBy="preview-hint" />
      )}
      <Button variant={checked ? "secondary" : "primary"} disabled={!checked && answer.length === 0} onClick={() => setChecked(!checked)}>
        {checked ? "Try again" : "Check answer"}
      </Button>
    </div>
  );
}
