import type { ReactNode } from "react";

/** A list that scrolls. The end of a long one fades, so it is clear that there is more. */
export function FadedList({ label, long, className, children }: { label: string; long: boolean; className: string; children: ReactNode }) {
  return (
    <div className="relative">
      <ul aria-label={label} className={`overflow-y-auto ${long ? "pb-10" : ""} ${className}`}>
        {children}
      </ul>
      {long && (
        <span aria-hidden className="pointer-events-none absolute inset-x-px bottom-px h-12 rounded-control bg-linear-to-t from-surface to-transparent" />
      )}
    </div>
  );
}
