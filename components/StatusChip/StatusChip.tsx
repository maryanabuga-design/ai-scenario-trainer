import { Check, CircleAlert, Clock, type LucideIcon } from "lucide-react";

const levels = {
  blocking: { look: "border-status-blocking-border bg-status-blocking-bg text-status-blocking-text", Icon: CircleAlert },
  warning: { look: "border-status-warning-border bg-status-warning-bg text-status-warning-text", Icon: CircleAlert },
  neutral: { look: "border-status-neutral-border bg-status-neutral-bg text-status-neutral-text", Icon: Clock },
  done: { look: "border-status-done-border bg-status-done-bg text-status-done-text", Icon: Check },
  "on-track": { look: "border-status-on-track-border bg-status-on-track-bg text-status-on-track-text", Icon: Check },
  permission: { look: "border-status-permission-border bg-status-permission-bg text-status-permission-text", Icon: Clock },
};

export type StatusLevel = keyof typeof levels;

/** `icon` takes the place of the usual icon of the level. */
export function StatusChip({ level, icon, children }: { level: StatusLevel; icon?: LucideIcon; children: string }) {
  const { look, Icon: LevelIcon } = levels[level];
  const Icon = icon ?? LevelIcon;
  return (
    <span className={`inline-flex items-center gap-1 rounded-chip border px-2 py-0.5 text-micro whitespace-nowrap ${look}`}>
      <Icon aria-hidden size={12} strokeWidth={2} />
      {children}
    </span>
  );
}
