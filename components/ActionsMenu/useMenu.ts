import { useEffect, useId, useRef, useState, type KeyboardEvent, type ToggleEvent } from "react";

/**
 * A menu that a button opens. It is a native popover, so a scrolling list does not cut it off, and a click
 * outside or Escape closes it. `place` puts it next to the button.
 */
export function useMenu(place: (menu: CSSStyleDeclaration, button: DOMRect) => void) {
  const id = useId();
  const button = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const close = () => menu.current?.hidePopover();

  useEffect(() => {
    if (!open) return;
    // the button moves away from the menu
    const hide = () => menu.current?.hidePopover();
    window.addEventListener("scroll", hide, true);
    window.addEventListener("resize", hide);
    return () => {
      window.removeEventListener("scroll", hide, true);
      window.removeEventListener("resize", hide);
    };
  }, [open]);

  const items = () => [...(menu.current?.querySelectorAll<HTMLElement>("[role^=menuitem]") ?? [])];

  function onKeyDown(event: KeyboardEvent) {
    const all = items();
    const current = all.indexOf(document.activeElement as HTMLElement);
    const next = { ArrowDown: current + 1, ArrowUp: current - 1, Home: 0, End: all.length - 1 }[event.key];
    if (event.key === "Tab") close();
    if (next === undefined) return;
    event.preventDefault();
    all.at(next % all.length)?.focus();
  }

  return {
    close,
    buttonProps: { ref: button, type: "button", "aria-haspopup": "menu", "aria-expanded": open, popoverTarget: id } as const,
    menuProps: {
      ref: menu,
      id,
      popover: "auto",
      role: "menu",
      onBeforeToggle: ({ newState, currentTarget }: ToggleEvent<HTMLDivElement>) => {
        if (newState === "open" && button.current) place(currentTarget.style, button.current.getBoundingClientRect());
      },
      onToggle: ({ newState }: ToggleEvent<HTMLDivElement>) => {
        setOpen(newState === "open");
        if (newState === "open") items()[0]?.focus({ preventScroll: true });
      },
      onKeyDown,
    } as const,
  };
}
