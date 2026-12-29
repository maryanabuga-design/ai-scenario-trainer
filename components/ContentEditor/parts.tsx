import { CircleAlert, Shield } from "lucide-react";
import type { ReactNode } from "react";
import { IconTile } from "@/components/IconTile/IconTile";
import type { StatusLevel } from "@/components/StatusChip/StatusChip";

/** What happens with a change, at the bottom of an editor. */
export function SaveNote({ children }: { children: string }) {
  return (
    <p className="flex items-center gap-3 rounded-option border border-status-on-track-card-border bg-status-on-track-card p-4 text-body-sm">
      <IconTile icon={Shield} tone="on-track" />
      {children}
    </p>
  );
}

/** The white bar with the buttons under a page that adds questions. */
export function ActionBar({ note, children }: { note: string; children: ReactNode }) {
  return (
    <div className="flex items-center gap-3 rounded-card-lg border border-border bg-surface px-5 py-4">
      <IconTile icon={Shield} />
      <p className="flex-1 text-body-sm text-text-secondary">{note}</p>
      <div className="flex gap-2">{children}</div>
    </div>
  );
}

const boxes: Partial<Record<StatusLevel, string>> = {
  blocking: "border-status-blocking-card-border bg-status-blocking-card",
  warning: "border-status-warning-card-border bg-status-warning-card",
};

/** What is wrong with a question. */
export function ProblemBox({ level, title, children }: { level: "blocking" | "warning"; title: string; children: ReactNode }) {
  return (
    <div className={`flex items-start gap-3 rounded-option border p-4 ${boxes[level]}`}>
      <IconTile icon={CircleAlert} tone={level} />
      <div className="flex flex-col gap-0.5">
        <h3 className="text-body font-semibold">{title}</h3>
        <p className="text-caption text-text-secondary">{children}</p>
      </div>
    </div>
  );
}
