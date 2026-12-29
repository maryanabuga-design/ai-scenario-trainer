import { Check } from "lucide-react";
import { Fragment } from "react";
import type { StepState } from "@/lib/topic-step";

const names = { done: "Done: ", now: "Now: ", next: "Next: " };

/** Lessons, scenario, topic test. */
export function TopicPath({ steps }: { steps: { label: string; state: StepState }[] }) {
  return (
    <ol className="flex items-start px-3 pt-4 pb-3">
      {steps.map(({ label, state }, index) => (
        <Fragment key={label}>
          {index > 0 && (
            <li
              aria-hidden
              className={`mt-[13px] h-0.5 flex-1 rounded-chip ${steps[index - 1].state === "done" ? "bg-text" : "bg-border-input"}`}
            />
          )}
          <li className="flex w-19 flex-col items-center gap-1.5">
            <span
              aria-hidden
              className={`flex size-7 items-center justify-center rounded-full ${
                {
                  done: "bg-text text-text-on-dark",
                  now: "border-2 border-text bg-surface",
                  next: "border-2 border-border-input bg-surface",
                }[state]
              }`}
            >
              {state === "done" && <Check size={14} strokeWidth={2.5} />}
              {state === "now" && <span className="size-2.5 rounded-full bg-text" />}
            </span>
            <span
              className={`text-micro whitespace-nowrap ${{ done: "text-text", now: "font-semibold text-text", next: "text-text-subtle" }[state]}`}
            >
              <span className="sr-only">{names[state]}</span>
              {label}
            </span>
          </li>
        </Fragment>
      ))}
    </ol>
  );
}
