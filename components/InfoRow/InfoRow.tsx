import type { LucideIcon } from "lucide-react";
import { IconTile } from "@/components/IconTile/IconTile";

type Info = { icon: LucideIcon; title: string; text: string };

/** An icon, a title and one line, inside a card. */
export function InfoRow({ icon, title, text }: Info) {
  return (
    <div className="flex items-center gap-3">
      <IconTile icon={icon} />
      <div className="flex flex-col gap-0.5">
        <p className="text-body font-semibold">{title}</p>
        <p className="text-caption text-text-subtle">{text}</p>
      </div>
    </div>
  );
}

/** The same on a grey background: something good to know. */
export function Note({ icon: Icon, title, text }: Info) {
  return (
    <div className="flex items-center gap-3 rounded-card bg-track px-3.5 py-3">
      <span aria-hidden className="flex size-10 shrink-0 items-center justify-center rounded-control bg-surface">
        <Icon size={20} strokeWidth={1.5} />
      </span>
      <div className="flex min-h-10 flex-col justify-center gap-0.5">
        <p className="text-body font-semibold">{title}</p>
        <p className="text-caption text-text-secondary">{text}</p>
      </div>
    </div>
  );
}
