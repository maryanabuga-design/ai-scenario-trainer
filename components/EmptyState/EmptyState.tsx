import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { IconTile } from "@/components/IconTile/IconTile";

/** A grey icon, one sentence and at most one action. */
export function EmptyState({ icon, children, action }: { icon: LucideIcon; children: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-4 rounded-card border border-border bg-surface px-4 py-10 text-center">
      <IconTile icon={icon} size={44} />
      <p className="max-w-[320px] text-body text-text-secondary">{children}</p>
      {action}
    </div>
  );
}
