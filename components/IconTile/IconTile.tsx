import type { LucideIcon } from "lucide-react";

const tones = {
  neutral: "bg-surface-muted text-text",
  /** On the page background. */
  white: "bg-surface text-text",
  black: "bg-text text-text-on-dark",
  lesson: "bg-type-lesson-bg text-type-lesson-icon",
  scenario: "bg-type-scenario-bg text-type-scenario-icon",
  blocking: "bg-status-blocking-bg text-status-blocking-text",
  warning: "bg-status-warning-bg text-status-warning-text",
  done: "bg-status-done-bg text-status-done-text",
  "on-track": "bg-status-on-track-bg text-status-on-track-text",
  permission: "bg-status-permission-bg text-status-permission-text",
};

const sizes = {
  32: { tile: "size-8 rounded-nav", icon: 18 },
  36: { tile: "size-9 rounded-nav", icon: 18 },
  40: { tile: "size-10 rounded-control", icon: 20 },
  44: { tile: "size-11 rounded-control", icon: 20 },
  48: { tile: "size-12 rounded-control", icon: 20 },
  64: { tile: "size-16 rounded-card", icon: 28 },
};

/** Decorative: the text next to it carries the meaning. Colour only for a status or a content type. */
export function IconTile({
  icon: Icon,
  tone = "neutral",
  size = 40,
}: {
  icon: LucideIcon;
  tone?: keyof typeof tones;
  size?: keyof typeof sizes;
}) {
  return (
    <span aria-hidden className={`flex shrink-0 items-center justify-center ${sizes[size].tile} ${tones[tone]}`}>
      <Icon size={sizes[size].icon} strokeWidth={1.5} />
    </span>
  );
}
