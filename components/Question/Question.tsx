import { Check, X } from "lucide-react";
import { OptionCard, optionBorder, OptionResultCard, thick, thin, type OptionResult } from "@/components/OptionCard/OptionCard";
import type { Question } from "@/lib/content";
import { OrderInput } from "./OrderInput";

/** The word of a true/false option: level with the middle of the 72px card, and it stays there when a label comes below it. */
const trueFalseText = "mt-[calc((4.5rem-1lh)/2)] text-heading";

const letter = (index: number) => String.fromCharCode(65 + index);

/** The answer before the student changes anything. Steps already have an order, so it can be checked as it is. */
export const firstAnswer = ({ type, options }: Question) => (type === "order" ? options.map(({ id }) => id) : []);

export const questionText = ({ type, text }: Question) => (type === "trueFalse" ? `“${text}”` : text);

const hints: Partial<Record<Question["type"], string>> = {
  multiple: "Choose all that apply.",
  order: "Drag the steps into order, or tap one and then its new place.",
};

export function QuestionHint({ question, id }: { question: Question; id: string }) {
  const hint = hints[question.type];
  return hint ? (
    <p id={id} className="mt-2 text-body-sm text-text-muted">
      {hint}
    </p>
  ) : null;
}

/** The options of a question. `labelledBy` is the id of its text, `describedBy` of its hint. */
export function QuestionInput({
  question,
  answer,
  onChange,
  labelledBy,
  describedBy,
}: {
  question: Question;
  answer: string[];
  onChange: (answer: string[]) => void;
  labelledBy: string;
  describedBy: string;
}) {
  const { id: name, type, options } = question;
  if (type === "order") {
    return <OrderInput question={question} order={answer} onChange={onChange} labelledBy={labelledBy} describedBy={describedBy} />;
  }
  if (type === "trueFalse") {
    return (
      <fieldset aria-labelledby={labelledBy} className="grid grid-cols-2 gap-2.5">
        {options.map(({ id, text }) => (
          <label
            key={id}
            className={`${optionBorder} flex min-h-18 cursor-pointer items-start justify-center bg-surface outline-offset-2 has-focus-visible:outline-2 has-focus-visible:outline-focus-ring ${answer.includes(id) ? `${thick} before:border-text` : `${thin} before:border-border`}`}
          >
            <input type="radio" name={name} checked={answer.includes(id)} onChange={() => onChange([id])} className="sr-only" />
            <span className={trueFalseText}>{text}</span>
          </label>
        ))}
      </fieldset>
    );
  }
  return (
    <fieldset
      aria-labelledby={labelledBy}
      aria-describedby={type === "multiple" ? describedBy : undefined}
      className="flex flex-col gap-2.5"
    >
      {options.map(({ id, text }, index) => (
        <OptionCard
          key={id}
          name={name}
          type={type === "multiple" ? "checkbox" : "radio"}
          letter={letter(index)}
          text={text}
          checked={answer.includes(id)}
          onChange={(checked) =>
            onChange(type === "single" ? [id] : checked ? [...answer, id] : answer.filter((item) => item !== id))
          }
        />
      ))}
    </fieldset>
  );
}

function resultOf({ correct }: Question, answer: string[], id: string): OptionResult {
  if (correct.includes(id)) return answer.includes(id) ? "right" : "missed";
  return answer.includes(id) ? "wrong" : "other";
}

/** The same options after "Check answer": what was right and what the student chose. */
export function QuestionResult({ question, answer }: { question: Question; answer: string[] }) {
  const { type, options, correct } = question;
  if (type === "order") {
    return (
      <ol className="flex flex-col gap-2">
        {answer.map((id, index) => {
          const place = correct.indexOf(id);
          return (
            <li key={id}>
              <OptionResultCard
                result={place === index ? "right" : "wrong"}
                text={`${index + 1}. ${options.find((option) => option.id === id)?.text}`}
                note={place === index ? "Right place" : `Should be step ${place + 1}`}
              />
            </li>
          );
        })}
      </ol>
    );
  }
  if (type === "trueFalse") {
    return (
      <ul className="grid grid-cols-2 gap-2.5">
        {options.map(({ id, text }) => {
          const right = correct.includes(id);
          const chosen = answer.includes(id);
          const Icon = right ? Check : X;
          return (
            <li
              key={id}
              className={`${optionBorder} flex min-h-18 flex-col items-center gap-1 pb-3 ${right ? `${thick} before:border-answer-right bg-answer-right-bg` : chosen ? `${thick} before:border-answer-wrong bg-answer-wrong-bg` : `${thin} before:border-border bg-surface text-text-subtle`}`}
            >
              <span className={`relative ${trueFalseText}`}>
                {(right || chosen) && (
                  <Icon aria-hidden size={18} strokeWidth={2} className={`absolute top-1/2 right-full mr-2 -translate-y-1/2 ${right ? "text-answer-right" : "text-answer-wrong"}`} />
                )}
                {text}
              </span>
              {(right || chosen) && (
                <span className={`text-micro ${right ? "text-answer-right" : "text-answer-wrong-text"}`}>
                  {right ? "Correct answer" : "Your answer"}
                </span>
              )}
            </li>
          );
        })}
      </ul>
    );
  }
  return (
    <ul className="flex flex-col gap-2.5">
      {options.map(({ id, text }, index) => {
        const result = resultOf(question, answer, id);
        const single = type === "single";
        return (
          <li key={id}>
            <OptionResultCard
              // with one right answer the student sees it as the correct one, not as one they missed
              result={single && result === "missed" ? "right" : result}
              letter={single ? letter(index) : undefined}
              text={text}
              note={!single && result === "other" ? "Not needed" : undefined}
            />
          </li>
        );
      })}
    </ul>
  );
}
