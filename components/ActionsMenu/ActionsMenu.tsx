"use client";

import { Ellipsis, EllipsisVertical, type LucideIcon } from "lucide-react";
import { useMenu } from "./useMenu";

const WIDTH = 220;
const GAP = 4;
const ROW_HEIGHT = 44;

export type MenuAction = {
  icon: LucideIcon;
  label: string;
  /** Removes something: shown last, below a line. */
  danger?: boolean;
  onSelect: () => void;
};

/** Three dots that open a small menu, in a line across for a section of an editor. It opens upwards when there is no room below. */
export function ActionsMenu({ label, actions, across = false }: { label: string; actions: MenuAction[]; across?: boolean }) {
  const Dots = across ? Ellipsis : EllipsisVertical;
  const { buttonProps, menuProps, close } = useMenu((style, { top, bottom, right }) => {
    const height = (actions.length + 1) * ROW_HEIGHT;
    const below = bottom + GAP + height < window.innerHeight;
    style.left = `${right - WIDTH}px`;
    style.top = below ? `${bottom + GAP}px` : "auto";
    style.bottom = below ? "auto" : `${window.innerHeight - top + GAP}px`;
  });

  return (
    <>
      <button {...buttonProps} aria-label={label} className="flex size-11 shrink-0 items-center justify-center rounded-nav text-text-muted hover:bg-surface-muted">
        <Dots aria-hidden size={18} strokeWidth={2} />
      </button>
      <div {...menuProps} aria-label={label} className="fixed inset-auto m-0 w-[220px] rounded-option border border-border bg-surface p-1.5 text-text shadow-menu">
        {actions.map(({ icon: Icon, label: text, danger, onSelect }) => (
          <div key={text} role="none" className={danger ? "mt-1 border-t border-border pt-1" : ""}>
            <button
              type="button"
              role="menuitem"
              tabIndex={-1}
              onClick={() => {
                close();
                onSelect();
              }}
              className={`flex h-11 w-full items-center gap-2.5 rounded-tile px-3 text-left text-body-sm font-medium hover:bg-surface-muted focus-visible:-outline-offset-2 ${danger ? "text-answer-wrong-text" : ""}`}
            >
              <Icon aria-hidden size={18} strokeWidth={1.5} />
              {text}
            </button>
          </div>
        ))}
      </div>
    </>
  );
}
