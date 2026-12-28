"use client";

import type { LucideIcon } from "lucide-react";
import { useId, type ReactNode } from "react";
import { IconTile } from "@/components/IconTile/IconTile";
import { Modal } from "@/components/Modal/Modal";

/** For leaving or finishing a test or exam. The text says what happens to the attempt. */
export function Dialog({
  open,
  onClose,
  icon,
  title,
  children,
  actions,
}: {
  open: boolean;
  onClose: () => void;
  icon?: LucideIcon;
  title: string;
  children: ReactNode;
  actions: ReactNode;
}) {
  const id = useId();
  return (
    <Modal
      open={open}
      onClose={onClose}
      labelledBy={id}
      className="m-auto w-[calc(100%-2.5rem)] max-w-[390px] rounded-sheet bg-surface text-text shadow-dialog backdrop:bg-scrim-dialog"
    >
      <div className="flex flex-col gap-3 px-5 pt-6 pb-5">
        {icon && <IconTile icon={icon} size={44} />}
        <h2 id={id} className="mt-1 text-title-3">
          {title}
        </h2>
        <div className="text-body text-text-secondary">{children}</div>
        <div className="mt-2 flex flex-col gap-2">{actions}</div>
      </div>
    </Modal>
  );
}
