import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { percentText } from "@/components/InstructorTraining/parts";
import { ProgressBar } from "@/components/ProgressBar/ProgressBar";
import { StatusChip } from "@/components/StatusChip/StatusChip";

export type QuestionRow = { id: string; href: string; number?: number; text: string; note?: string; percent: number | null; checkWording?: boolean };

/** Questions with how many students got them right. A row opens the question. */
export function QuestionsList({ label, rows }: { label: string; rows: QuestionRow[] }) {
  return (
    <ol aria-label={label}>
      {rows.map(({ id, href, number, text, note, percent, checkWording }) => (
        <li key={id} className="border-t border-border first:border-t-0">
          <Link href={href} scroll={false} className="group flex min-h-13 items-center gap-3 py-2.5">
            {number !== undefined && <span className="w-6 shrink-0 text-right text-caption font-semibold text-text-subtle">{number}</span>}
            <span className="flex min-w-0 flex-1 flex-col gap-px">
              <span className="line-clamp-2 text-body-sm font-medium group-hover:underline">{text}</span>
              {note && <span className="text-micro font-normal text-text-muted">{note}</span>}
            </span>
            {checkWording && <StatusChip level="warning">Check wording</StatusChip>}
            <span className="w-20 shrink-0">{percent !== null && <ProgressBar label="Correct" percent={percent} />}</span>
            <span className="w-10 shrink-0 text-right text-body-sm font-semibold">{percentText(percent)}</span>
            <ChevronRight aria-hidden size={16} strokeWidth={1.75} className="shrink-0 text-text-subtle" />
          </Link>
        </li>
      ))}
    </ol>
  );
}
