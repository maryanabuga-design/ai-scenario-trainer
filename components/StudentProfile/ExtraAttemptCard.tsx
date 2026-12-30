import { KeyRound, LockOpen } from "lucide-react";
import { Button } from "@/components/Button/Button";
import { IconTile } from "@/components/IconTile/IconTile";
import { RowTop } from "@/components/TileRow/TileRow";
import { formatDay } from "@/lib/dates";
import type { TestRecord } from "@/lib/progress";
import { percent } from "@/lib/scoring";
import type { OpenExtra } from "@/lib/student-status";
import { PASS_MARK } from "@/lib/training-rules";

const inText = (title: string) => title.replace(/^Final/, "final");

/** All attempts are used: the instructor decides about one more. */
export function PermissionBanner({
  firstName,
  test,
  onReview,
  onLater,
}: {
  firstName: string;
  test: { title: string; record: TestRecord };
  onReview: () => void;
  onLater: () => void;
}) {
  const scores = test.record.attempts.map(({ score }) => (score ? `${percent(score)}%` : "left before the end")).join(", ");
  return (
    <section
      aria-labelledby="permission"
      className="flex items-start gap-4 rounded-card-lg border border-status-permission-card-border bg-status-permission-card p-5"
    >
      <IconTile icon={KeyRound} tone="permission" />
      <div className="flex flex-1 flex-col gap-3">
        <div className="flex flex-col gap-1">
          <p className="text-micro font-semibold text-status-permission-text uppercase">Needs your permission</p>
          <h2 id="permission" className="text-heading">{`Give ${firstName} an extra ${inText(test.title)} attempt?`}</h2>
          <p className="text-body-sm text-text-secondary">
            {`All ${test.record.attempts.length} attempts are used: ${scores}. Pass mark is ${PASS_MARK}%. ${firstName} can’t continue until you decide.`}
          </p>
        </div>
        <div className="flex gap-2">
          <Button size="desktop" onClick={onReview}>
            Review and allow
          </Button>
          <Button variant="outline" size="desktop" onClick={onLater}>
            Not now
          </Button>
        </div>
      </div>
    </section>
  );
}

export function AllowedCard({ firstName, extra, onCancel }: { firstName: string; extra: OpenExtra; onCancel: () => void }) {
  const { title, extra: given } = extra;
  return (
    <section aria-label="Extra attempt" className="flex flex-col gap-2 rounded-card-lg border border-border bg-surface p-5">
      <div className="flex items-start gap-3.5">
        <RowTop height={44}>
          <IconTile icon={LockOpen} tone="done" size={36} />
        </RowTop>
        <p className="flex-1 py-[calc((2.75rem-1lh)/2)] text-body-sm">
          <strong className="font-semibold">{`Extra ${inText(title)} attempt allowed`}</strong>
          {` · opens after the revision tasks${given.dueAt === undefined ? "" : ` · deadline ${formatDay(given.dueAt)}`} · ${firstName} was notified`}
        </p>
        <button type="button" onClick={onCancel} className="min-h-11 px-1 text-body-sm font-semibold underline underline-offset-4">
          Cancel<span className="sr-only"> the extra attempt</span>
        </button>
      </div>
      {given.reason && <p className="ml-12.5 text-caption text-text-muted">{`Reason, only for instructors: ${given.reason}`}</p>}
    </section>
  );
}
