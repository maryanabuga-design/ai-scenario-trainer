import { CircleCheck, CircleX, X, type LucideIcon } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import type { Score } from "@/lib/scoring";

/** The end of a quiz, a scenario, a topic test or the final exam. */
export function ResultScreen({
  good,
  title,
  subtitle,
  meta,
  close,
  children,
  actions,
}: {
  /** Which badge is shown. */
  good: boolean;
  title: string;
  subtitle: string;
  meta?: { icon: LucideIcon; text: string };
  close: { href: string; label: string };
  children: ReactNode;
  actions: ReactNode;
}) {
  return (
    <>
      <div className="flex justify-end px-4 pt-[max(1.25rem,env(safe-area-inset-top))]">
        <Link
          href={close.href}
          aria-label={close.label}
          className="flex size-11 items-center justify-center rounded-control border border-border bg-surface hover:bg-surface-muted"
        >
          <X aria-hidden size={20} strokeWidth={1.5} />
        </Link>
      </div>
      <main className="flex flex-1 flex-col items-center justify-center px-4 pt-2 pb-4 text-center">
        <Image src={`/images/badge-${good ? "" : "not-"}passed.png`} alt="" width={180} height={180} loading="eager" />
        <h1 className="mt-5 text-title-1">{title}</h1>
        <p className="mt-2 text-body text-text-subtle">{subtitle}</p>
        {meta && (
          <p className="mt-2.5 flex items-center gap-1.5 text-caption font-medium text-text-subtle">
            <meta.icon aria-hidden size={16} strokeWidth={1.5} />
            {meta.text}
          </p>
        )}
        <div className="mt-6 flex w-full flex-col gap-4">{children}</div>
      </main>
      <div className="flex flex-col gap-2 px-4 pt-3 pb-[max(1.75rem,env(safe-area-inset-bottom))]">{actions}</div>
    </>
  );
}

export function ScoreCard({ value, label, score }: { value: string; label: string; score: Score }) {
  const wrong = score.total - score.correct;
  return (
    <div className="flex flex-col items-center gap-1.5 rounded-card-lg border border-border bg-surface px-4 py-5.5">
      <p className="text-score">{value}</p>
      <p className="text-body text-text-secondary">{label}</p>
      <p className="mt-2.5 flex gap-4 text-body-sm">
        <span className="flex items-center gap-1.5">
          <CircleCheck aria-hidden size={18} strokeWidth={1.75} className="text-answer-right" />
          {score.correct} correct
        </span>
        {wrong > 0 && (
          <span className="flex items-center gap-1.5">
            <CircleX aria-hidden size={18} strokeWidth={1.75} className="text-answer-wrong" />
            {wrong} to review
          </span>
        )}
      </p>
    </div>
  );
}
