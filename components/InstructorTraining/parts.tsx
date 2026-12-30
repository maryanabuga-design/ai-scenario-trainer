import { ArrowLeft, ChevronRight } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { Avatar } from "@/components/Avatar/Avatar";
import type { GroupStudent } from "@/lib/group-students";
import { trainingHref } from "@/lib/instructor-routes";

export const percentText = (value: number | null) => (value === null ? "–" : `${value}%`);
export const counted = (value: number, one: string, many = `${one}s`) => `${value} ${value === 1 ? one : many}`;

/** Training / Fire safety / Evacuation. The last one is the page itself. */
export function Breadcrumb({ start = { href: trainingHref, label: "Training" }, path = [], current }: { start?: { href: string; label: string }; path?: { href: string; label: string }[]; current: string }) {
  return (
    <nav aria-label="Breadcrumb" className="-my-3">
      <ol className="flex flex-wrap items-center gap-x-2 text-body-sm">
        {[start, ...path].map(({ href, label }, index) => (
          <li key={href} className="flex items-center gap-2">
            <Link href={href} className="flex min-h-11 items-center gap-2 font-medium hover:underline">
              {index === 0 && <ArrowLeft aria-hidden size={16} strokeWidth={1.75} />}
              {label}
            </Link>
            <span aria-hidden className="text-text-subtle">
              /
            </span>
          </li>
        ))}
        <li aria-current="page" className="text-text-muted">
          {current}
        </li>
      </ol>
    </nav>
  );
}

export function NumberCard({ label, value, text, children }: { label: string; value: string; text: string; children?: ReactNode }) {
  return (
    <li className="flex flex-col gap-2 rounded-card-lg border border-border bg-surface p-5">
      <p className="text-caption font-medium text-text-subtle">{label}</p>
      <p className="text-display">{value}</p>
      {children}
      <p className="text-caption text-text-muted">{text}</p>
    </li>
  );
}

/** A small label over a number, at the end of a row. */
export function RowFact({ label, value }: { label: string; value: string }) {
  return (
    <span className="flex w-28 shrink-0 flex-col gap-px">
      <span className="text-micro font-normal text-text-subtle">{label}</span>
      <span className="text-body-sm font-semibold">{value}</span>
    </span>
  );
}

export function NumberTile({ children, round = false }: { children: number; round?: boolean }) {
  return (
    <span
      aria-hidden
      className={`flex shrink-0 items-center justify-center font-semibold ${round ? "size-8 rounded-full border-[1.5px] border-text text-body-sm" : "size-7 rounded-tile bg-surface-muted text-caption"}`}
    >
      {children}
    </span>
  );
}

/** A student in a side card. It opens the student panel. */
export function StudentRow({ student, text, onOpen }: { student: GroupStudent; text: string; onOpen: () => void }) {
  return (
    <li className="border-t border-border first:border-t-0">
      <button type="button" onClick={onOpen} className="group flex min-h-14 w-full items-center gap-3 py-2 text-left">
        <Avatar name={student.name} size={36} />
        <span className="flex min-w-0 flex-1 flex-col gap-px">
          <span className="text-body-sm font-semibold group-hover:underline">{student.name}</span>
          <span className="text-micro font-normal text-text-subtle">{text}</span>
        </span>
        <ChevronRight aria-hidden size={16} strokeWidth={1.75} className="shrink-0 text-text-subtle" />
      </button>
    </li>
  );
}
