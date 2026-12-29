"use client";

import { X, type LucideIcon } from "lucide-react";
import { useId, type ReactNode } from "react";
import { IconTile } from "@/components/IconTile/IconTile";
import { Modal } from "@/components/Modal/Modal";

const widths = { small: "max-w-[480px]", large: "max-w-[620px]" };

/** The dialog of the instructor side. The buttons are at the bottom right. */
export function DesktopDialog({
  open,
  onClose,
  width = "small",
  icon,
  eyebrow,
  title,
  text,
  closeButton = false,
  children,
  actions,
}: {
  open: boolean;
  onClose: () => void;
  width?: keyof typeof widths;
  icon?: LucideIcon;
  /** A small line above the title. */
  eyebrow?: ReactNode;
  title: string;
  text: ReactNode;
  closeButton?: boolean;
  children?: ReactNode;
  actions: ReactNode;
}) {
  const id = useId();
  return (
    <Modal
      open={open}
      onClose={onClose}
      labelledBy={id}
      className={`m-auto w-[calc(100%-3rem)] rounded-sheet bg-surface text-text shadow-dialog-desktop backdrop:bg-scrim-desktop ${widths[width]}`}
    >
      <div className="flex flex-col gap-6 p-8">
        <div className="flex items-start gap-4">
          <div className="flex min-w-0 flex-1 flex-col gap-1.5">
            {icon && (
              <span className="mb-2">
                <IconTile icon={icon} size={48} />
              </span>
            )}
            {eyebrow}
            <h2 id={id} className="text-title-2 wrap-anywhere">
              {title}
            </h2>
            <div className="text-body text-text-muted wrap-anywhere">{text}</div>
          </div>
          {closeButton && (
            <button
              type="button"
              aria-label="Close"
              onClick={onClose}
              className="flex size-11 shrink-0 items-center justify-center rounded-control border border-border hover:bg-surface-muted"
            >
              <X aria-hidden size={18} strokeWidth={1.75} />
            </button>
          )}
        </div>
        {children}
        <div className="flex justify-end gap-2 border-t border-border pt-5">{actions}</div>
      </div>
    </Modal>
  );
}
