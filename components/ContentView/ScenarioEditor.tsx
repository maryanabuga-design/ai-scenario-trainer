import { Eye, Plus } from "lucide-react";
import { useId, useRef, useState, type FormEvent } from "react";
import { Button, ButtonLink } from "@/components/Button/Button";
import { SaveNote } from "@/components/ContentEditor/parts";
import { RightMark } from "@/components/ContentEditor/QuestionFields";
import { QuestionsPreview } from "@/components/ContentEditor/QuestionsPreview";
import { RowsEditor } from "@/components/ContentEditor/RowsEditor";
import { Field, fieldLook } from "@/components/InstructorTraining/Field";
import { ScenarioPicture } from "@/components/ScenarioPicture/ScenarioPicture";
import { cardLook } from "@/components/StudentProfile/parts";
import { FieldError } from "@/components/TextField/TextField";
import type { ToastMessage } from "@/components/Toast/Toast";
import type { CourseId, Question, Scenario, ScenarioEdit, Topic } from "@/lib/content";
import { saveScenario } from "@/lib/content-editing";
import { demoNow } from "@/lib/demo-date";
import { contentPageHref, type ContentParams } from "@/lib/instructor-routes";
import { emptyStep, scenarioSteps, stepErrors, stepRows, type StepRow } from "@/lib/scenario-form";
import { courseOf } from "@/lib/training-stats";
import { optionLetter } from "@/lib/question-form";
import { DetailHead } from "./parts";

/** Without `scenario` it writes a new one. */
export function ScenarioEditor({ scenario, topic, base, onSaved }: { scenario?: Scenario; topic: Topic; base: ContentParams; onSaved: (params: ContentParams, message: ToastMessage) => void }) {
  const [texts, setTexts] = useState({ title: scenario?.title ?? "", briefing: scenario?.briefing ?? "", role: scenario?.role ?? "", goal: scenario?.goal ?? "" });
  const [rows, setRows] = useState<StepRow[]>(() => (scenario ? stepRows(scenario.steps) : [emptyStep(0)]));
  const [openKey, setOpenKey] = useState<number | null>(0);
  const [checked, setChecked] = useState(false);
  const [preview, setPreview] = useState(false);
  const form = useRef<HTMLFormElement>(null);
  const nextKey = useRef(rows.length);
  const course = courseOf(topic.id);
  const text = (name: keyof typeof texts, message: string) => ({
    value: texts[name],
    onChange: (value: string) => setTexts({ ...texts, [name]: value }),
    error: checked && !texts[name].trim() && message,
  });

  function save(event: FormEvent) {
    event.preventDefault();
    const wrong = rows.find((row, index) => Object.keys(stepErrors(row, index)).length > 0);
    if (Object.values(texts).some((value) => !value.trim()) || wrong) {
      setChecked(true);
      if (wrong) setOpenKey(wrong.key);
      requestAnimationFrame(() => form.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus());
      return;
    }
    const edit: ScenarioEdit = { title: texts.title.trim(), briefing: texts.briefing.trim(), role: texts.role.trim(), goal: texts.goal.trim(), steps: scenarioSteps(rows) };
    const id = saveScenario(edit, topic.id, demoNow(), scenario?.id);
    if (!id) onSaved({ new: "scenario", topic: topic.id }, { title: "Not saved", detail: "This demo has room for 10 new scenarios." });
    else onSaved({ scenario: id }, scenario ? { title: "Changes saved", detail: "Students see the new version." } : { title: "Scenario published", detail: `Students see it in ${topic.title}.` });
  }

  return (
    <section aria-label={scenario ? "Edit scenario" : "New scenario"} className={cardLook}>
      <form ref={form} noValidate onSubmit={save} className="flex flex-col gap-5">
        <DetailHead
          eyebrow={scenario ? `${topic.title} · Scenario ${topic.scenarios.indexOf(scenario) + 1} of ${topic.scenarios.length}` : `${topic.title} · New scenario`}
          title={scenario ? "Edit scenario" : "New scenario"}
          actions={
            <Button variant="secondary" size="desktop" onClick={() => setPreview(true)}>
              <Eye aria-hidden size={18} strokeWidth={1.75} />
              Preview
            </Button>
          }
        />
        <Field label="Title" maxLength={80} {...text("title", "Write a title.")} />
        <Field label="Briefing" rows={2} maxLength={400} {...text("briefing", "Write where the student is and what happens.")} />
        <div className="grid grid-cols-2 gap-3">
          <Field label="Role of the student" maxLength={80} {...text("role", "Write who the student is.")} />
          <Field label="Goal" maxLength={120} {...text("goal", "Write what the student has to reach.")} />
        </div>
        <div className="flex flex-col gap-2">
          <h3 className="text-body-sm font-semibold">{`Steps · ${rows.length}`}</h3>
          <RowsEditor
            name="Step"
            rows={rows}
            titleOf={({ situation, question }) => situation.trim() || question.text || "Nothing written yet"}
            deleteText={() => "Its situation, question and answers will be removed from this scenario."}
            openKey={openKey}
            onOpen={setOpenKey}
            onChange={setRows}
            onAdd={() => {
              const key = nextKey.current++;
              setRows([...rows, emptyStep(key)]);
              setChecked(false);
              return key;
            }}
          >
            {(row, index) => (
              <StepFields
                row={row}
                errors={checked ? stepErrors(row, index) : {}}
                picture={scenario && { scenarioId: scenario.id, course: course.id, stepId: row.question.id }}
                goesOn={index > 0}
                onChange={(next) => setRows(rows.map((other) => (other.key === row.key ? next : other)))}
              />
            )}
          </RowsEditor>
        </div>
        <SaveNote>{scenario ? "Changes go live as soon as you save. Students who already finished it keep their result." : "The scenario goes live as soon as you publish it."}</SaveNote>
        <div className="flex justify-end gap-2 border-t border-border pt-5">
          <ButtonLink href={contentPageHref({ ...base, ...(scenario && { scenario: scenario.id }) })} scroll={false} variant="secondary" size="desktop">
            Cancel
          </ButtonLink>
          <Button type="submit" size="desktop">
            {scenario ? "Save changes" : "Publish scenario"}
          </Button>
        </div>
      </form>
      <QuestionsPreview items={preview ? scenarioSteps(rows) : null} name="Step" onClose={() => setPreview(false)} />
    </section>
  );
}

function StepFields({
  row,
  errors,
  picture,
  goesOn,
  onChange,
}: {
  row: StepRow;
  errors: ReturnType<typeof stepErrors>;
  picture?: { scenarioId: string; course: CourseId; stepId: string };
  goesOn: boolean;
  onChange: (row: StepRow) => void;
}) {
  const id = useId();
  const { situation, question } = row;
  const change = (part: Partial<Question>) => onChange({ ...row, question: { ...question, ...part } });
  const changeOption = (optionId: string, part: { text?: string; feedback?: string }) => change({ options: question.options.map((option) => (option.id === optionId ? { ...option, ...part } : option)) });
  return (
    <>
      {picture && (
        <div className="flex w-40 flex-col">
          <ScenarioPicture {...picture} size="thumb" />
        </div>
      )}
      <Field
        label="What happens"
        rows={3}
        maxLength={400}
        value={situation}
        onChange={(value) => onChange({ ...row, situation: value })}
        error={errors.situation}
        hint={goesOn ? "Leave it empty when the step goes on from the one before." : undefined}
      />
      <Field label="Question" maxLength={200} value={question.text} onChange={(value) => change({ text: value })} error={errors.text} />
      <fieldset aria-describedby={errors.choices && `${id}-error`} className="flex flex-col">
        <legend className="text-body-sm font-semibold">Choices and feedback</legend>
        <p className="pb-2 text-caption text-text-muted">Mark the right choice. Each choice can have its own feedback; without it students read the one of the right choice.</p>
        {question.options.map((option, index) => {
          const right = question.correct.includes(option.id);
          const letter = optionLetter(index);
          return (
            <div key={option.id} className="flex items-start gap-1 border-t border-border py-3">
              <RightMark type="radio" name={`${id}-right`} label={`Choice ${letter} is right`} checked={right} onChange={() => change({ correct: [option.id] })} />
              <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                <div className="flex items-center gap-3">
                  <input
                    aria-label={`Choice ${letter}`}
                    aria-invalid={errors.choices ? true : undefined}
                    placeholder={`Choice ${letter}`}
                    autoComplete="off"
                    maxLength={200}
                    value={option.text}
                    onChange={(event) => changeOption(option.id, { text: event.target.value })}
                    className={`h-11 min-w-0 flex-1 ${fieldLook} placeholder:text-text-subtle ${right ? "border-answer-right" : "border-border-input"}`}
                  />
                  {right && <span className="shrink-0 text-body-sm">Right choice</span>}
                </div>
                <label className="flex flex-col gap-1 text-micro text-text-muted">
                  Feedback the student sees after this choice
                  <input
                    autoComplete="off"
                    maxLength={300}
                    value={option.feedback ?? ""}
                    onChange={(event) => changeOption(option.id, { feedback: event.target.value })}
                    className={`h-11 ${fieldLook} border-border-input font-normal text-text`}
                  />
                </label>
              </div>
            </div>
          );
        })}
        {errors.choices && <FieldError id={`${id}-error`}>{errors.choices}</FieldError>}
        {question.options.length < 4 && (
          <button
            type="button"
            onClick={() => change({ options: [...question.options, { id: `o${Date.now()}`, text: "" }] })}
            className="flex min-h-11 items-center gap-2 self-start text-body-sm font-medium underline underline-offset-4"
          >
            <Plus aria-hidden size={16} strokeWidth={1.75} />
            Add a choice
          </button>
        )}
      </fieldset>
    </>
  );
}
