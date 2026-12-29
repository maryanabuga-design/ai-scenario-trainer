import { ArrowLeft, Calendar } from "lucide-react";
import Link from "next/link";

/** The white chip with a date, on black. */
export function DateChip({ children }: { children: string }) {
  return (
    <span className="inline-flex items-center gap-1.5 self-start rounded-tile bg-surface px-2.5 py-1 text-caption font-semibold text-text">
      <Calendar aria-hidden size={15} strokeWidth={1.75} />
      {children}
    </span>
  );
}

/** The top of a test, the final exam and the training details. */
export function DarkHeader({
  back,
  date,
  label,
  title,
  text,
}: {
  back: { href: string; label: string };
  date: string;
  label?: string;
  title: string;
  text: string;
}) {
  return (
    <header className="flex flex-col bg-text px-4 pt-[max(1.25rem,env(safe-area-inset-top))] pb-6.5 text-text-on-dark">
      <Link
        href={back.href}
        aria-label={back.label}
        className="mb-5.5 flex size-11 items-center justify-center rounded-control border border-border-on-dark bg-fill-on-dark focus-visible:outline-text-on-dark"
      >
        <ArrowLeft aria-hidden size={20} strokeWidth={1.5} />
      </Link>
      <DateChip>{date}</DateChip>
      {label && <p className="mt-3.5 text-caption text-text-on-dark-muted">{label}</p>}
      <h1 className={`text-title-1 ${label ? "mt-1" : "mt-3.5"}`}>{title}</h1>
      <p className="mt-2 text-body text-text-on-dark-muted">{text}</p>
    </header>
  );
}
