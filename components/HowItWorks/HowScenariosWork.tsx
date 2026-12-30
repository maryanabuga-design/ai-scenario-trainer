import { Clock } from "lucide-react";
import { HowItWorks } from "./HowItWorks";

const steps = ["Read the situation", "Choose what you would do", "See the right action and why"];

export function HowScenariosWork({ back }: { back: { href: string; label: string } }) {
  return (
    <HowItWorks
      picture="/images/scenarios-how-it-works.webp"
      title="Practise real situations"
      text="Each scenario takes you through a real situation, one step at a time."
      back={back}
    >
      <ol className="flex flex-col gap-3.5">
        {steps.map((step, index) => (
          <li key={step} className="flex items-start gap-3.5 text-body">
            <span
              aria-hidden
              className="flex size-8 shrink-0 items-center justify-center rounded-full border-[1.5px] border-text text-caption font-semibold"
            >
              {index + 1}
            </span>
            <span className="py-[calc((2rem-1lh)/2)]">{step}</span>
          </li>
        ))}
      </ol>
      <p className="mt-3 flex min-h-11 items-center gap-3 rounded-control bg-surface px-3.5 text-body-sm">
        <Clock aria-hidden size={20} strokeWidth={1.5} className="shrink-0" />
        No time limit. Mistakes are part of learning.
      </p>
    </HowItWorks>
  );
}
