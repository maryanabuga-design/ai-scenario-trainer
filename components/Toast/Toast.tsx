"use client";

import { Check, X } from "lucide-react";
import { useEffect, type ReactNode } from "react";

const SHOWN_FOR_MS = 6000;
/** There is time to reach its button. */
const WITH_ACTION_MS = 10_000;

const places = {
  /** Above the bottom navigation, inside the phone column. */
  student: "inset-x-4 bottom-[calc(6.25rem+env(safe-area-inset-bottom))] mx-auto max-w-[398px]",
  /** Bottom left of the content area, next to the sidebar. */
  instructor: "bottom-8 left-[280px] max-w-[520px] min-w-[360px]",
};

/** `picture` takes the place of the check mark. The message closes after its action. */
export type ToastMessage = {
  title: string;
  detail?: string;
  picture?: ReactNode;
  action?: { label: string; onSelect: () => void };
};

/** Stays on the page while empty, so screen readers announce the message when it appears. */
export function Toast({
  message,
  onClose,
  side = "student",
}: {
  message: ToastMessage | null;
  onClose: () => void;
  side?: keyof typeof places;
}) {
  useEffect(() => {
    if (!message) return;
    const timer = setTimeout(onClose, message.action ? WITH_ACTION_MS : SHOWN_FOR_MS);
    return () => clearTimeout(timer);
  }, [message, onClose]);

  return (
    <div role="status" className={`fixed z-30 ${places[side]}`}>
      {message && (
        <div
          className={`flex items-center gap-3 bg-text py-1.5 pr-1.5 pl-4 text-text-on-dark shadow-toast ${side === "student" ? "rounded-option" : "rounded-card"}`}
        >
          {message.picture ?? <Check aria-hidden size={20} strokeWidth={2.25} className="shrink-0 text-toast-check" />}
          <p className="flex flex-1 flex-col text-body-sm">
            <span className="font-semibold">{message.title}</span>
            {message.detail && <span className="text-caption text-text-on-dark-muted">{message.detail}</span>}
          </p>
          {message.action && (
            <button
              type="button"
              onClick={() => {
                message.action?.onSelect();
                onClose();
              }}
              className="relative h-10 shrink-0 rounded-nav bg-chip-on-dark px-3.5 text-body-sm font-medium after:absolute after:-inset-y-0.5 after:inset-x-0 focus-visible:outline-text-on-dark"
            >
              {message.action.label}
            </button>
          )}
          <button
            type="button"
            aria-label="Dismiss"
            onClick={onClose}
            className="flex size-11 shrink-0 items-center justify-center rounded-control focus-visible:-outline-offset-4 focus-visible:outline-text-on-dark"
          >
            <X aria-hidden size={18} strokeWidth={1.75} />
          </button>
        </div>
      )}
    </div>
  );
}
