import type { ReactNode } from "react";
import { StatusChip } from "@/components/StatusChip/StatusChip";

/** The top of the card on the right. */
export function DetailHead({ eyebrow, title, chip, note, actions }: { eyebrow: string; title: string; chip?: ReactNode; note?: string; actions?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-4">
      <div className="flex min-w-0 flex-col items-start gap-1.5">
        <p className="text-caption text-text-subtle">{eyebrow}</p>
        <h2 data-detail tabIndex={-1} className="text-title-2 wrap-anywhere">
          {title}
        </h2>
        {chip}
        {note && <p className="text-caption text-text-muted">{note}</p>}
      </div>
      {actions && <div className="flex gap-2">{actions}</div>}
    </div>
  );
}

export const Published = () => <StatusChip level="done">Published</StatusChip>;

export function Facts({ label, children }: { label: string; children: ReactNode }) {
  return (
    <dl aria-label={label} className="grid grid-cols-3 gap-4 rounded-option bg-page p-4">
      {children}
    </dl>
  );
}

export function Fact({ label, value, text, children }: { label: string; value: string; text: string; children?: ReactNode }) {
  return (
    <div className="flex flex-col gap-1">
      <dt className="text-micro font-normal text-text-subtle">{label}</dt>
      <dd className="flex flex-col gap-1">
        <span className="text-title-3">{value}</span>
        {children}
        <span className="text-micro font-normal text-text-muted">{text}</span>
      </dd>
    </div>
  );
}

/** 44px, with the name only for screen readers. */
export const squareLook = "flex size-11 shrink-0 items-center justify-center rounded-control";

export const filterLook = (active: boolean) =>
  `flex h-11 items-center gap-1.5 rounded-control border px-3 text-body-sm font-medium ${active ? "border-text bg-text text-text-on-dark" : "border-border bg-surface hover:bg-surface-muted"}`;
export const filterCountLook = (active: boolean) => (active ? "text-text-on-dark-muted" : "text-text-subtle");
