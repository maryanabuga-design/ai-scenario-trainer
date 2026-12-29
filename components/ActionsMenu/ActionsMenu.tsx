"use client";

import { EllipsisVertical, type LucideIcon } from "lucide-react";
import { useEffect, useId, useRef, useState, type KeyboardEvent, type ToggleEvent } from "react";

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

/**
 * Three dots that open a small menu. It is a native popover, so a scrolling list does not cut it off,
 * and a click outside or Escape closes it. It opens upwards when there is no room below.
 */
export function ActionsMenu({ label, actions }: { label: string; actions: MenuAction[] }) {
  const id = useId();
  const button = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    // the button moves away from the menu
    const close = () => menu.current?.hidePopover();
    window.addEventListener("scroll", close, true);
    window.addEventListener("resize", close);
    return () => {
      window.removeEventListener("scroll", close, true);
      window.removeEventListener("resize", close);
    };
  }, [open]);

  function place({ newState, currentTarget: { style } }: ToggleEvent<HTMLDivElement>) {
    if (newState !== "open" || !button.current) return;
    const { top, bottom, right } = button.current.getBoundingClientRect();
    const height = (actions.length + 1) * ROW_HEIGHT;
    const below = bottom + GAP + height < window.innerHeight;
    style.left = `${right - WIDTH}px`;
    style.top = below ? `${bottom + GAP}px` : "auto";
    style.bottom = below ? "auto" : `${window.innerHeight - top + GAP}px`;
  }

  const items = () => [...(menu.current?.querySelectorAll<HTMLElement>("[role=menuitem]") ?? [])];

  function move(event: KeyboardEvent) {
    const all = items();
    const current = all.indexOf(document.activeElement as HTMLElement);
    const next = { ArrowDown: current + 1, ArrowUp: current - 1, Home: 0, End: all.length - 1 }[event.key];
    if (event.key === "Tab") menu.current?.hidePopover();
    if (next === undefined) return;
    event.preventDefault();
    all.at(next % all.length)?.focus();
  }

  return (
    <>
      <button
        ref={button}
        type="button"
        aria-label={label}
        aria-haspopup="menu"
        aria-expanded={open}
        popoverTarget={id}
        className="flex size-11 shrink-0 items-center justify-center rounded-nav text-text-muted hover:bg-surface-muted"
      >
        <EllipsisVertical aria-hidden size={18} strokeWidth={2} />
      </button>
      <div
        ref={menu}
        id={id}
        popover="auto"
        role="menu"
        aria-label={label}
        onBeforeToggle={place}
        onToggle={({ newState }) => {
          setOpen(newState === "open");
          if (newState === "open") items()[0]?.focus();
        }}
        onKeyDown={move}
        className="fixed inset-auto m-0 w-[220px] rounded-option border border-border bg-surface p-1.5 text-text shadow-menu"
      >
        {actions.map(({ icon: Icon, label: text, danger, onSelect }) => (
          <div key={text} role="none" className={danger ? "mt-1 border-t border-border pt-1" : ""}>
            <button
              type="button"
              role="menuitem"
              tabIndex={-1}
              onClick={() => {
                menu.current?.hidePopover();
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
