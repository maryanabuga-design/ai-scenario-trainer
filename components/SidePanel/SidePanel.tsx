"use client";

import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { Modal } from "@/components/Modal/Modal";

/** The panel on the right of the instructor app. */
export function SidePanel({ open, onClose, labelledBy, children }: { open: boolean; onClose: () => void; labelledBy: string; children: ReactNode }) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      labelledBy={labelledBy}
      className="mt-0 mr-0 mb-0 ml-auto h-dvh max-h-none w-[460px] border-l border-border bg-surface text-text shadow-panel backdrop:bg-scrim"
    >
      <div className="flex min-h-full flex-col gap-5 p-7">{children}</div>
    </Modal>
  );
}

export function PanelButton({ icon: Icon, label, onClick }: { icon: LucideIcon; label: string; onClick: () => void }) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className="flex size-11 shrink-0 items-center justify-center rounded-control border border-border hover:bg-surface-muted"
    >
      <Icon aria-hidden size={18} strokeWidth={1.75} />
    </button>
  );
}
