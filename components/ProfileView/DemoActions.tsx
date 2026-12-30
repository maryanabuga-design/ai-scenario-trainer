"use client";

import { FastForward, RotateCcw } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "@/components/Button/Button";
import { Dialog } from "@/components/Dialog/Dialog";
import { ButtonRow, LinkList } from "@/components/LinkList/LinkList";
import { useStudent } from "@/components/StudentGate/StudentGate";
import { Toast, type ToastMessage } from "@/components/Toast/Toast";
import { isWaiting, skipAllWaits } from "@/lib/assessment";
import { demoNow } from "@/lib/demo-date";
import { resetDemoProgress } from "@/lib/demo-reset";
import { updateProgress } from "@/lib/progress-store";

/** For the demo only. Both change data in this browser. */
export function DemoActions() {
  const { id, progress } = useStudent();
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

  // the demo date never changes, so without this the next attempt would never open
  function skip() {
    const waiting = isWaiting(progress, demoNow());
    if (waiting) updateProgress(id, (current) => skipAllWaits(current, demoNow()));
    setDone(waiting ? { title: "Wait skipped", detail: "Your next attempt is open in Exams." } : { title: "Nothing to skip", detail: "No test is waiting for its next attempt." });
  }

  return (
    <>
      <LinkList>
        <ButtonRow instant icon={FastForward} title="Skip the 24-hour wait for tests" text="Opens the next attempt now" onClick={skip} />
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
