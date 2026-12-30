"use client";

import { RotateCcw } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "@/components/Button/Button";
import { Dialog } from "@/components/Dialog/Dialog";
import { ButtonRow, LinkList } from "@/components/LinkList/LinkList";
import { useStudent } from "@/components/StudentGate/StudentGate";
import { Toast, type ToastMessage } from "@/components/Toast/Toast";
import { resetDemoProgress } from "@/lib/demo-reset";

export function ResetDemo() {
  const { id } = useStudent();
  const [asking, setAsking] = useState(false);
  const [done, setDone] = useState<ToastMessage | null>(null);

  // Next.js keeps the page and its state after leaving it
  useEffect(
    () => () => {
      setAsking(false);
      setDone(null);
    },
    [],
  );

  function reset() {
    resetDemoProgress(id);
    setAsking(false);
    setDone({ title: "Demo progress reset", detail: "You’re back at the start of the demo." });
  }

  return (
    <>
      <LinkList>
        <ButtonRow icon={RotateCcw} title="Reset demo progress" text="Only changes data in this browser" onClick={() => setAsking(true)} />
      </LinkList>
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
      <Toast message={done} onClose={() => setDone(null)} />
    </>
  );
}
