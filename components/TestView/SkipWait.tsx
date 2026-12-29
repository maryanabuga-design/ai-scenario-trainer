"use client";

import { useRouter } from "next/navigation";
import { useStudent } from "@/components/StudentGate/StudentGate";
import { skipWait, type Assessment } from "@/lib/assessment";
import { demoNow } from "@/lib/demo-date";
import { updateProgress } from "@/lib/progress-store";

/** The demo date never changes, so without this link the next attempt would never open. */
export function SkipWait({ test, href, onSkipped }: { test: Assessment; href?: string; onSkipped?: () => void }) {
  const { id } = useStudent();
  const router = useRouter();

  function skip() {
    updateProgress(id, (progress) => skipWait(progress, test, demoNow()));
    onSkipped?.();
    if (href) router.push(href);
  }

  return (
    <button
      type="button"
      onClick={skip}
      className="flex min-h-11 items-center self-center px-2 text-caption text-text-muted underline underline-offset-2 hover:text-text"
    >
      Demo: skip the 24-hour wait
    </button>
  );
}
