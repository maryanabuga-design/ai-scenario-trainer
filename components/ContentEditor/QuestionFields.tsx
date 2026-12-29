import { Plus } from "lucide-react";
import { useId } from "react";
import { Field, fieldLook } from "@/components/InstructorTraining/Field";
import { Select } from "@/components/Select/Select";
import { FieldError } from "@/components/TextField/TextField";
import type { Question } from "@/lib/content";
import { changeType, optionLetter, typeNames, type QuestionErrors } from "@/lib/question-form";

const MOST_ANSWERS = 6;

const legends: Record<Question["type"], string> = {
  single: "Answers · choose the correct one",
  multiple: "Answers · choose all the correct ones",
  order: "Steps · write them in the right order",
  trueFalse: "Answer · is it true or false?",
};

/** The mark in front of an answer: the native control, so it works with the keyboard. */
export function RightMark({ type, name, label, checked, onChange }: { type: "radio" | "checkbox"; name: string; label: string; checked: boolean; onChange: (checked: boolean) => void }) {
  return (
    <span className="flex size-11 shrink-0 items-center justify-center">
      <input type={type} name={name} aria-label={label} checked={checked} onChange={(event) => onChange(event.target.checked)} className="size-5 accent-answer-right" />
    </span>
  );
}

/** Writes a question of any type. `chose` is what the students answered, by option. */
export function QuestionFields({
  question,
  onChange,
  errors = {},
  chose,
  canChangeType = false,
  changedFrom,
}: {
  question: Question;
  onChange: (question: Question) => void;
  errors?: QuestionErrors;
  chose?: Record<string, number>;
  canChangeType?: boolean;
  changedFrom?: string;
}) {
  const id = useId();
  const { type, options, correct } = question;
  const isOrder = type === "order";

  function mark(optionId: string, checked: boolean) {
    onChange({ ...question, correct: type !== "multiple" ? [optionId] : checked ? [...correct, optionId] : correct.filter((item) => item !== optionId) });
  }

  function addAnswer() {
    const next = [...options, { id: `o${Date.now()}`, text: "" }];
    onChange({ ...question, options: next, ...(isOrder && { correct: next.map((option) => option.id) }) });
  }

  return (
    <>
      {canChangeType && (
        <div className="w-80">
          <Select
            label="Type"
            placeholder="Choose a type"
            value={type}
            options={(Object.keys(typeNames) as Question["type"][]).map((value) => ({ value, label: typeNames[value] }))}
            onChoose={(value) => value !== type && onChange(changeType(question, value))}
          />
        </div>
      )}
      <Field
        label={type === "trueFalse" ? "Statement" : "Question"}
        rows={2}
        maxLength={300}
        value={question.text}
        onChange={(text) => onChange({ ...question, text })}
        error={errors.text}
        hint={changedFrom && `Changed from: “${changedFrom}”`}
      />
      <fieldset aria-describedby={errors.answers && `${id}-error`} className={`flex flex-col gap-2 ${errors.answers ? "rounded-option border border-answer-wrong p-4" : ""}`}>
        <legend className={`text-body-sm font-semibold ${errors.answers ? "px-1" : "mb-2"}`}>{legends[type]}</legend>
        {options.map((option, index) => {
          const right = !isOrder && correct.includes(option.id);
          const letter = isOrder ? `Step ${index + 1}` : type === "trueFalse" ? option.text : `Answer ${optionLetter(index)}`;
          return (
            <div key={option.id} className="flex items-center gap-1">
              {isOrder ? (
                <span aria-hidden className="flex size-11 shrink-0 items-center justify-center text-body-sm font-semibold text-text-subtle">
                  {index + 1}
                </span>
              ) : (
                <RightMark type={type === "multiple" ? "checkbox" : "radio"} name={`${id}-right`} label={`${letter} is correct`} checked={right} onChange={(checked) => mark(option.id, checked)} />
              )}
              {type === "trueFalse" ? (
                <span className="flex-1 text-body">{option.text}</span>
              ) : (
                <input
                  aria-label={letter}
                  aria-invalid={errors.answers ? true : undefined}
                  placeholder={letter}
                  autoComplete="off"
                  maxLength={200}
                  value={option.text}
                  onChange={(event) => onChange({ ...question, options: options.map((other) => (other.id === option.id ? { ...other, text: event.target.value } : other)) })}
                  className={`h-11 min-w-0 flex-1 ${fieldLook} placeholder:text-text-subtle ${right ? "border-answer-right" : "border-border-input"}`}
                />
              )}
              {chose && !isOrder ? (
                <span className="w-22 shrink-0 text-right text-caption text-text-muted">{`${chose[option.id] ?? 0}% chose`}</span>
              ) : (
                right && <span className="w-16 shrink-0 text-right text-body-sm">Correct</span>
              )}
            </div>
          );
        })}
        {type !== "trueFalse" && options.length < MOST_ANSWERS && (
          <button type="button" onClick={addAnswer} className="-my-1 ml-12 flex min-h-11 items-center gap-2 self-start text-body-sm font-medium underline underline-offset-4">
            <Plus aria-hidden size={16} strokeWidth={1.75} />
            {isOrder ? "Add a step" : "Add an answer"}
          </button>
        )}
        {errors.answers && <FieldError id={`${id}-error`}>{errors.answers}</FieldError>}
      </fieldset>
      <Field
        label="Explanation"
        rows={2}
        maxLength={400}
        value={question.why}
        onChange={(why) => onChange({ ...question, why })}
        error={errors.why}
        hint="Students see this after they answer."
      />
    </>
  );
}
