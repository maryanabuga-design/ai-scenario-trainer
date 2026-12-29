import { Check, X } from "lucide-react";

const results = {
  right: { card: "border-[1.5px] border-answer-right bg-answer-right-bg", note: "Correct answer", noteLook: "text-answer-right" },
  wrong: { card: "border-[1.5px] border-answer-wrong bg-answer-wrong-bg", note: "Your answer", noteLook: "text-answer-wrong-text" },
  missed: {
    card: "border-[1.5px] border-dashed border-answer-right bg-surface",
    note: "Correct answer · you missed it",
    noteLook: "text-answer-right",
  },
  other: { card: "border border-border bg-surface text-text-subtle", note: null, noteLook: "" },
};

export type OptionResult = keyof typeof results;

const layout = "flex items-center gap-3.5 rounded-option px-4 py-3.5 text-body";
const markLayout = "flex size-7 shrink-0 items-center justify-center rounded-tile text-caption font-semibold";

/** One answer option before Check. Put the options of a question in a fieldset. */
export function OptionCard({
  type = "radio",
  name,
  letter,
  text,
  checked,
  onChange,
}: {
  /** "checkbox" for "Choose all that apply". */
  type?: "radio" | "checkbox";
  name: string;
  letter?: string;
  text: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <label
      className={`${layout} cursor-pointer bg-surface outline-offset-2 has-focus-visible:outline-2 has-focus-visible:outline-focus-ring ${checked ? "border-[1.5px] border-text" : "border border-border"}`}
    >
      <input type={type} name={name} checked={checked} onChange={(event) => onChange(event.target.checked)} className="sr-only" />
      {(letter || type === "checkbox") && (
        <span aria-hidden className={`${markLayout} ${checked ? "bg-text text-text-on-dark" : type === "checkbox" ? "border-[1.5px] border-border-control" : "bg-surface-muted"}`}>
          {type === "checkbox" ? checked && <Check size={16} strokeWidth={2} /> : letter}
        </span>
      )}
      {text}
    </label>
  );
}

/** The same option after Check: an icon and a label say what it was, not only the colour. */
export function OptionResultCard({
  result,
  letter,
  text,
  note = results[result].note,
}: {
  result: OptionResult;
  letter?: string;
  text: string;
  /** Instead of the usual label. */
  note?: string | null;
}) {
  const { card, noteLook } = results[result];
  return (
    <div className={`${layout} ${card}`}>
      <span
        aria-hidden
        className={`${markLayout} ${
          {
            right: "bg-answer-right text-text-on-dark",
            wrong: "bg-answer-wrong text-text-on-dark",
            missed: "border-[1.5px] border-answer-right text-answer-right",
            other: letter ? "bg-surface-muted" : "border-[1.5px] border-border-input",
          }[result]
        }`}
      >
        {result === "wrong" ? <X size={16} strokeWidth={2} /> : result === "other" ? letter : <Check size={16} strokeWidth={2} />}
      </span>
      <span className="flex flex-col gap-0.5">
        {text}
        {note && <span className={`text-micro ${noteLook}`}>{note}</span>}
      </span>
    </div>
  );
}
