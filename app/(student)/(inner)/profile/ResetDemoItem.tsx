"use client";

import { RotateCcw } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "@/components/Button/Button";
import { Dialog } from "@/components/Dialog/Dialog";
import { IconTile } from "@/components/IconTile/IconTile";
import { useStudent } from "@/components/StudentGate/StudentGate";
import { resetDemoProgress } from "@/lib/demo-reset";

export function ResetDemoItem() {
  const { id } = useStudent();
  const [asking, setAsking] = useState(false);
  const [done, setDone] = useState(false);

  // Next.js keeps the page and its state after leaving it
  useEffect(
    () => () => {
      setAsking(false);
      setDone(false);
    },
    [],
  );

  function reset() {
    resetDemoProgress(id);
    setAsking(false);
    setDone(true);
  }

  return (
    <>
      <button
        type="button"
        aria-haspopup="dialog"
        onClick={() => setAsking(true)}
        className="flex min-h-16 items-center gap-3 rounded-card border border-border bg-surface px-4 py-3 text-left hover:bg-surface-muted"
      >
        <IconTile icon={RotateCcw} />
        <span className="flex flex-col gap-0.5">
          <span className="text-body font-medium">Reset demo progress</span>
          <span className="text-caption text-text-subtle">Only changes data in this browser</span>
        </span>
      </button>
      <p role="status" className="text-center text-caption text-text-muted">
        {done && "Done. Your progress is back to the start of the demo."}
      </p>
      <Dialog
        open={asking}
        onClose={() => setAsking(false)}
        icon={RotateCcw}
        title="Reset demo progress?"
        actions={
          <>
            <Button wide onClick={reset}>
              Reset progress
            </Button>
            <Button variant="secondary" wide onClick={() => setAsking(false)}>
              Cancel
            </Button>
          </>
        }
      >
        <p>
          Your lessons, scenarios, tests and certificate go back to the start of the demo. This only changes data in this browser and
          can’t be undone.
        </p>
      </Dialog>
    </>
  );
}
