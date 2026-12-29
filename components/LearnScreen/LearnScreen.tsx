import type { ReactNode } from "react";
import { BackButton } from "@/components/BackButton/BackButton";

/** A lesson, quiz, scenario or test: no bottom navigation, the main buttons stay at the bottom. */
export function LearnScreen({
  back,
  title,
  aside,
  footer,
  children,
}: {
  back: { href: string; label: string };
  /** In the middle of the top line. */
  title?: string;
  /** On the right of the top line. */
  aside?: ReactNode;
  footer?: ReactNode;
  children: ReactNode;
}) {
  return (
    <>
      <main className="flex flex-1 flex-col px-4 pt-[max(1.25rem,env(safe-area-inset-top))] pb-7">
        <div className="grid min-h-11 grid-cols-[2.75rem_1fr_2.75rem] items-center gap-2">
          <BackButton {...back} />
          {title && <p className="truncate text-center text-body font-semibold">{title}</p>}
          {aside && <div className="col-span-2 justify-self-end text-caption text-text-subtle">{aside}</div>}
        </div>
        {children}
      </main>
      {footer && (
        <div className="sticky bottom-0 z-10 flex flex-col gap-2.5 border-t border-border bg-surface px-4 pt-3 pb-[max(1.75rem,env(safe-area-inset-bottom))]">
          {footer}
        </div>
      )}
    </>
  );
}
