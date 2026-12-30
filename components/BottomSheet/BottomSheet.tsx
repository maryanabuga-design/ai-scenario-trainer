"use client";

import { useId, type ReactNode } from "react";
import { Modal } from "@/components/Modal/Modal";

/** Answer feedback, hints and "Continue or start over". A sheet never opens another sheet. */
export function BottomSheet({
  open,
  onClose,
  title,
  picture,
  children,
}: {
  open: boolean;
  /** Tap outside or Escape. Leave it out when the student has to choose a button. */
  onClose?: () => void;
  title: string;
  /** Next to the title, for the feedback after an answer. */
  picture?: ReactNode;
  children: ReactNode;
}) {
  const id = useId();
  return (
    <Modal
      open={open}
      onClose={onClose}
      labelledBy={id}
      className="mx-auto mt-auto mb-0 max-h-[90dvh] w-full max-w-phone rounded-t-sheet bg-surface text-text shadow-sheet backdrop:bg-scrim"
    >
      <div className="flex flex-col gap-3.5 px-4 pt-3 pb-[max(1.75rem,env(safe-area-inset-bottom))]">
        {!picture && <span aria-hidden className="h-1 w-9 self-center rounded-chip bg-segment-off" />}
        <div className={`flex items-center gap-3 ${picture ? "mt-3" : "mt-1"}`}>
          {picture}
          <h2 id={id} className={picture ? "text-heading" : "text-title-3"}>
            {title}
          </h2>
        </div>
        {children}
      </div>
    </Modal>
  );
}
