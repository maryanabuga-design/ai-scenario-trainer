import { ChevronRight, type LucideIcon } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { IconTile } from "@/components/IconTile/IconTile";

/** A white card with rows that open other screens. */
export function LinkList({ children }: { children: ReactNode }) {
  return <ul className="divide-y divide-border rounded-card-lg border border-border bg-surface px-4">{children}</ul>;
}

type Row = { icon: LucideIcon; title: string; text?: string };

function RowContent({ icon, title, text }: Row) {
  return (
    <>
      <IconTile icon={icon} size={36} />
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="text-body font-medium">{title}</span>
        {text && <span className="text-caption text-text-subtle">{text}</span>}
      </span>
      <ChevronRight aria-hidden size={18} strokeWidth={1.5} className="shrink-0 text-text-subtle" />
    </>
  );
}

const look = "flex min-h-19 w-full items-center gap-3 py-2.5 text-left";

export function LinkRow({ href, ...row }: Row & { href: string }) {
  return (
    <li>
      <Link href={href} className={look}>
        <RowContent {...row} />
      </Link>
    </li>
  );
}

/** A row that opens a dialog. */
export function ButtonRow({ onClick, ...row }: Row & { onClick: () => void }) {
  return (
    <li>
      <button type="button" aria-haspopup="dialog" onClick={onClick} className={look}>
        <RowContent {...row} />
      </button>
    </li>
  );
}
