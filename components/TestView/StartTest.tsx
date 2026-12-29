"use client";

import { Clock } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Button } from "@/components/Button/Button";
import { Dialog } from "@/components/Dialog/Dialog";
import { useStudent } from "@/components/StudentGate/StudentGate";
import { startAttempt, type Assessment } from "@/lib/assessment";
import { demoNow } from "@/lib/demo-date";
import { updateProgress } from "@/lib/progress-store";
import { testRunHref } from "@/lib/routes";
import { ATTEMPTS } from "@/lib/training-rules";

/** The timer starts only after the student confirms. `used`: how many attempts there were before. */
export function StartTest({ test, used }: { test: Assessment; used: number }) {
  const { id } = useStudent();
  const router = useRouter();
  const [asking, setAsking] = useState(false);
  const extra = used >= ATTEMPTS;

  useEffect(() => () => setAsking(false), []);

  function start() {
    updateProgress(id, (progress) => startAttempt(progress, test, demoNow()));
    router.push(testRunHref(test.id));
  }

  return (
    <>
      <Button wide onClick={() => setAsking(true)}>
        Start {test.name}
      </Button>
      <Dialog
        open={asking}
        onClose={() => setAsking(false)}
        icon={Clock}
        title={extra ? "Start your extra attempt?" : `Start attempt ${used + 1} of ${ATTEMPTS}?`}
        actions={
          <>
            <Button wide onClick={start}>
              Start {test.name}
            </Button>
            <Button variant="secondary" wide onClick={() => setAsking(false)}>
              Not now
            </Button>
          </>
        }
      >
        <p>
          {extra && "It’s your only one. "}The {test.minutes}-minute timer starts now and can’t be paused.{" "}
          <strong className="font-semibold text-text">If you leave, the attempt ends.</strong>
        </p>
      </Dialog>
    </>
  );
}
