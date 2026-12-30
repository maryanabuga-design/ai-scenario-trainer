"use client";

import { CircleAlert, X } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "@/components/Button/Button";
import { IconTile } from "@/components/IconTile/IconTile";

const APPEARS_AFTER_MS = 3000;

/** Something new while the instructor is working. Stays on the page while empty, so screen readers announce it. */
export function UpdateCard({
  update,
  onGive,
  onOpen,
  onClose,
}: {
  update: { title: string; text: string } | null;
  onGive: () => void;
  onOpen: () => void;
  onClose: () => void;
}) {
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setShown(true), APPEARS_AFTER_MS);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div role="status" className="fixed top-6 right-6 z-30 w-[480px]">
      {shown && update && (
        <div className="flex items-start gap-3 rounded-card border border-border bg-surface p-4 shadow-dialog">
          <IconTile icon={CircleAlert} tone="blocking" />
          <div className="flex min-w-0 flex-1 flex-col gap-0.5">
            <p className="text-micro font-normal text-text-muted">Students · New update</p>
            <p className="text-body font-semibold">{update.title}</p>
            <p className="mb-3 text-caption text-text-secondary">{update.text}</p>
            <div className="flex items-center gap-2">
              <Button variant="secondary" size="desktop" onClick={onGive}>
                Give one more attempt
              </Button>
              <button type="button" onClick={onOpen} className="min-h-11 px-2.5 text-body-sm font-medium underline underline-offset-4">
                Open student
              </button>
            </div>
          </div>
          <button
            type="button"
            aria-label="Dismiss"
            onClick={onClose}
            className="-mt-2 -mr-2 flex size-11 shrink-0 items-center justify-center rounded-control hover:bg-surface-muted"
          >
            <X aria-hidden size={18} strokeWidth={1.75} />
          </button>
        </div>
      )}
    </div>
  );
}
