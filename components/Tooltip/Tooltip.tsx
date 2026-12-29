import type { ReactNode } from "react";

/** A short extra explanation on hover. The page has to make sense without it: a keyboard or a screen reader does not get it. */
export function Tooltip({ text, children }: { text: string; children: ReactNode }) {
  return (
    <span className="group/tip relative inline-flex">
      {children}
      <span
        aria-hidden
        className="pointer-events-none invisible absolute right-0 bottom-full z-10 mb-2 w-max max-w-[260px] rounded-nav bg-text px-2.5 py-1.5 text-left text-micro font-normal whitespace-normal text-text-on-dark shadow-toast group-hover/tip:visible"
      >
        {text}
      </span>
    </span>
  );
}
