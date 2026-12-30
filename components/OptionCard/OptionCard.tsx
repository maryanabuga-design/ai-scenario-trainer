import { Check, X } from "lucide-react";

const results = {
  right: { card: "before:border-answer-right bg-answer-right-bg", note: "Correct answer", noteLook: "text-answer-right" },
  wrong: { card: "before:border-answer-wrong bg-answer-wrong-bg", note: "Your answer", noteLook: "text-answer-wrong-text" },
  missed: {
    card: "before:border-dashed before:border-answer-right bg-surface",
    note: "Correct answer · you missed it",
    noteLook: "text-answer-right",
  },
  other: { card: "before:border-border bg-surface text-text-subtle", note: null, noteLook: "" },
};

export type OptionResult = keyof typeof results;

/** The border is a layer over the card: a thicker one does not move what is inside. */
export const optionBorder = "relative rounded-option before:pointer-events-none before:absolute before:inset-0 before:rounded-option";
export const thin = "before:border";
export const thick = "before:border-[1.5px]";

// everything starts at the top, so nothing moves when a label makes the card higher
const layout = `${optionBorder} flex items-start gap-3.5 px-4.25 py-3.75 text-body`;
/** The first line stands level with the middle of the 28px marker. */
export const firstLine = "py-[calc((1.75rem-1lh)/2)]";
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
      className={`${layout} cursor-pointer bg-surface outline-offset-2 has-focus-visible:outline-2 has-focus-visible:outline-focus-ring ${checked ? `${thick} before:border-text` : `${thin} before:border-border`}`}
    >
      <input type={type} name={name} checked={checked} onChange={(event) => onChange(event.target.checked)} className="sr-only" />
      {(letter || type === "checkbox") && (
        <span aria-hidden className={`${markLayout} ${checked ? "bg-text text-text-on-dark" : type === "checkbox" ? "border-[1.5px] border-border-control" : "bg-surface-muted"}`}>
          {type === "checkbox" ? checked && <Check size={16} strokeWidth={2} /> : letter}
        </span>
      )}
      <span className={firstLine}>{text}</span>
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
    <div className={`${layout} ${result === "other" ? thin : thick} ${card}`}>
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
      <span className={`flex flex-col gap-0.5 ${firstLine}`}>
        {text}
        {note && <span className={`text-micro ${noteLook}`}>{note}</span>}
      </span>
    </div>
  );
}
