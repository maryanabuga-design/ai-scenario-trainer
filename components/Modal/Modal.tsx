"use client";

import { useEffect, useRef, type ReactNode } from "react";

/**
 * The native dialog that BottomSheet and Dialog share: it keeps the focus inside, gives it back when it
 * closes and makes the page behind it inert. Without `onClose` it can only be left with its own buttons.
 */
export function Modal({
  open,
  onClose,
  labelledBy,
  className,
  children,
}: {
  open: boolean;
  onClose?: () => void;
  labelledBy: string;
  className: string;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog || !open) return;
    dialog.showModal();
    return () => dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      aria-labelledby={labelledBy}
      onCancel={(event) => {
        event.preventDefault();
        onClose?.();
      }}
      onKeyDown={(event) => {
        // the browser would close it on a second Escape without asking
        if (event.key === "Escape" && !onClose) event.preventDefault();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose?.();
      }}
      className={className}
    >
      {open && children}
    </dialog>
  );
}
