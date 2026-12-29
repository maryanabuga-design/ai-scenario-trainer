import { Clock } from "lucide-react";
import type { Metadata } from "next";
import { HowItWorks } from "@/components/HowItWorks/HowItWorks";

export const metadata: Metadata = { title: "How scenarios work" };

const steps = ["Read the situation", "Choose what you would do", "See the right action and why"];

export default function HowScenariosWorkPage() {
  return (
    <HowItWorks
      picture="/images/scenarios-how-it-works.webp"
      title="Practise real situations"
      text="Each scenario takes you through a real situation, one step at a time."
      back={{ href: "/scenarios", label: "Close and go to Scenarios" }}
    >
      <ol className="flex flex-col gap-3.5">
        {steps.map((step, index) => (
          <li key={step} className="flex items-center gap-3.5 text-body">
            <span
              aria-hidden
              className="flex size-8 shrink-0 items-center justify-center rounded-full border-[1.5px] border-text text-caption font-semibold"
            >
              {index + 1}
            </span>
            {step}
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
