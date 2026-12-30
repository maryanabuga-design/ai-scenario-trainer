"use client";

import { Bell, CircleAlert, Plus, X } from "lucide-react";
import { useId, useMemo, useRef, useState } from "react";
import { Button } from "@/components/Button/Button";
import { Checkbox } from "@/components/Checkbox/Checkbox";
import { DesktopDialog } from "@/components/Dialog/DesktopDialog";
import { IconTile } from "@/components/IconTile/IconTile";
import { FieldError } from "@/components/TextField/TextField";
import type { ToastMessage } from "@/components/Toast/Toast";
import { bestScore, FINAL_ID, findAssessment, recordOf } from "@/lib/assessment";
import { courses } from "@/lib/content";
import { daysBetween, deadlineDay, formatDay } from "@/lib/dates";
import { giveExtraAttempt } from "@/lib/extra-attempts";
import type { GroupStudent } from "@/lib/group-students";
import type { RevisionTask } from "@/lib/progress";
import { suggestedTasks, taskKey, taskTitle, topicOfTask, topicResults } from "@/lib/revision-tasks";
import { percent } from "@/lib/scoring";
import { MAX_EXTENSION_DAYS, trainingDeadline } from "@/lib/training-rules";
import { AddTask } from "./AddTask";

const field = "w-full rounded-control border border-border-input bg-surface px-3 text-body focus-visible:-outline-offset-1 focus-visible:outline-[1.5px]";
const SUGGESTED_EXTENSION_DAYS = 7;

const pad = (value: number) => String(value).padStart(2, "0");
/** The value of a date field. */
const toField = (time: number) => {
  const date = new Date(time);
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
};
/** The same time of day as the deadline of the training. */
function deadlinePlus(days: number) {
  const date = new Date(trainingDeadline());
  date.setDate(date.getDate() + days);
  return date.getTime();
}

function Fact({ label, value, text }: { label: string; value: string; text: string }) {
  return (
    <div className="flex flex-col gap-px">
      <dt className="text-micro font-normal text-text-secondary">{label}</dt>
      <dd className="flex flex-col gap-px">
        <span className="text-heading">{value}</span>
        <span className="text-micro font-normal text-text-secondary">{text}</span>
      </dd>
    </div>
  );
}

/** One more attempt at a test, with revision tasks and a deadline. Shown while it is in the page. */
export function GiveAttemptDialog({
  student,
  testId,
  now,
  onClose,
  onGiven,
}: {
  student: GroupStudent;
  testId: string;
  now: number;
  onClose: () => void;
  onGiven: (message: ToastMessage) => void;
}) {
  const id = useId();
  const addButton = useRef<HTMLButtonElement>(null);
  const { firstName, name, progress } = student;
  const test = findAssessment(testId);
  const record = recordOf(progress, testId);
  const suggested = useMemo(() => (test ? suggestedTasks(student.id, progress, test) : []), [student.id, progress, test]);
  const weakest = useMemo(() => (test ? topicResults(student.id, progress, test)[0] : undefined), [student.id, progress, test]);
  const focus = weakest?.topic.title ?? test?.title ?? "";

  const [unticked, setUnticked] = useState<string[]>([]);
  const [added, setAdded] = useState<RevisionTask[]>([]);
  /** What is ticked in "Add a task", or null when it is closed. */
  const [picked, setPicked] = useState<RevisionTask[] | null>(null);
  const [due, setDue] = useState(toField(deadlinePlus(SUGGESTED_EXTENSION_DAYS)));
  const [reason, setReason] = useState(`Needs time to revise ${focus} after ${record.attempts.length} attempts`);
  const [note, setNote] = useState(`You’re close. Focus on ${focus}, then try again.`);

  if (!test) return null;

  const latest = deadlinePlus(MAX_EXTENSION_DAYS);
  const tasks: RevisionTask[] = [...suggested.filter((task) => !unticked.includes(taskKey(task))).map(({ kind, id: taskId }) => ({ kind, id: taskId })), ...added];
  const dueAt = due ? new Date(`${due}T18:00:00`).getTime() : NaN;
  const dueIsRight = dueAt >= now && dueAt <= latest;
  const extension = daysBetween(trainingDeadline(), dueAt);
  const best = bestScore(record);

  if (picked) {
    const back = () => {
      setPicked(null);
      requestAnimationFrame(() => addButton.current?.focus());
    };
    return (
      <DesktopDialog
        open
        onClose={onClose}
        width="large"
        closeButton
        back={{ label: "Back to the attempt", onClick: back }}
        title={`Add a task for ${firstName}`}
        text={`Pick lessons or scenarios from the training. ${firstName} has to finish them before the new attempt opens.`}
        actions={
          <>
            <p aria-live="polite" className="mr-auto self-center text-body-sm font-semibold">
              {picked.length} selected
            </p>
            <Button variant="secondary" onClick={back}>
              Back
            </Button>
            <Button
              disabled={picked.length === 0}
              onClick={() => {
                setAdded([...added, ...picked]);
                back();
              }}
            >
              {picked.length ? `Add ${picked.length} ${picked.length === 1 ? "task" : "tasks"}` : "Add tasks"}
            </Button>
          </>
        }
      >
        <AddTask
          progress={progress}
          firstCourse={courses.find(({ topics }) => topics.some((topic) => topic === weakest?.topic))?.id}
          tasks={tasks}
          picked={picked}
          onPick={setPicked}
        />
      </DesktopDialog>
    );
  }

  function give() {
    if (!dueIsRight || tasks.length === 0) return;
    giveExtraAttempt(student.id, testId, {
      tasks,
      givenAt: now,
      dueAt,
      ...(note.trim() && { note: note.trim() }),
      ...(extension > 0 && reason.trim() && { reason: reason.trim() }),
    });
    onGiven({ title: `${name} has one more attempt`, detail: `It opens after the revision tasks. Deadline: ${formatDay(dueAt)}.` });
  }

  return (
    <DesktopDialog
      open
      onClose={onClose}
      width="large"
      closeButton
      title={`Give ${firstName} one more attempt`}
      text={`Pick what to revise and set a deadline. ${firstName} gets these tasks as soon as you confirm.`}
      actions={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button disabled={!dueIsRight || tasks.length === 0} onClick={give}>
            Give the attempt
          </Button>
        </>
      }
    >
      <dl aria-label={`${firstName}’s results`} className="grid grid-cols-3 gap-3 rounded-card bg-status-on-track-bg p-4">
        <Fact
          label={testId === FINAL_ID ? "Final exam" : `${test.title} test`}
          value={best ? `${percent(best)}%` : "No score"}
          text={`Best of ${record.attempts.length} · pass mark ${test.passMark}%`}
        />
        <Fact label="Attempts" value={`${record.attempts.length} of ${record.attempts.length}`} text="All used" />
        {weakest && testId === FINAL_ID ? (
          <Fact label="Weakest topic" value={`${percent(weakest.score)}%`} text={weakest.topic.title} />
        ) : (
          <Fact label="Topic" value={test.title} text={test.course?.title ?? ""} />
        )}
      </dl>

      <section aria-labelledby={`${id}-tasks`} className="flex flex-col">
        <h3 id={`${id}-tasks`} className="text-body font-semibold">
          Revision tasks
        </h3>
        <p className="mt-0.5 mb-2 text-caption text-text-muted">Picked from the mistakes in tests and quizzes. Untick what {firstName} doesn’t need.</p>
        <ul>
          {suggested.map((task) => {
            const key = taskKey(task);
            const checked = !unticked.includes(key);
            return (
              <li key={key} className="border-t border-border">
                <label className="flex min-h-16 cursor-pointer items-center gap-2 py-2">
                  <Checkbox label={taskTitle(task)} checked={checked} onChange={() => setUnticked(checked ? [...unticked, key] : unticked.filter((other) => other !== key))} />
                  <span className="flex flex-col gap-px">
                    <span className="text-body-sm font-semibold">{taskTitle(task)}</span>
                    <span className="text-micro font-normal text-text-muted">{task.why}</span>
                  </span>
                </label>
              </li>
            );
          })}
          {added.map((task) => (
            <li key={taskKey(task)} className="flex min-h-16 items-center gap-2 border-t border-border py-2">
              <span className="ml-13 flex flex-1 flex-col gap-px">
                <span className="text-body-sm font-semibold">{taskTitle(task)}</span>
                <span className="text-micro font-normal text-text-muted">{topicOfTask(task)?.title} · added by you</span>
              </span>
              <button
                type="button"
                aria-label={`Remove ${taskTitle(task)}`}
                onClick={() => {
                  setAdded(added.filter((other) => other !== task));
                  addButton.current?.focus();
                }}
                className="flex size-11 items-center justify-center rounded-tile text-text-muted hover:bg-surface-muted"
              >
                <X aria-hidden size={16} strokeWidth={1.75} />
              </button>
            </li>
          ))}
        </ul>
        <button
          ref={addButton}
          type="button"
          onClick={() => setPicked([])}
          className="flex min-h-11 items-center gap-2 self-start px-1.5 text-body-sm font-semibold underline underline-offset-4"
        >
          <Plus aria-hidden size={16} strokeWidth={1.75} />
          Add a task
        </button>
        {tasks.length === 0 && <FieldError id={`${id}-tasks-error`}>Keep or add at least one task.</FieldError>}
      </section>

      <div className="flex flex-col gap-1.5">
        <label htmlFor={`${id}-due`} className="text-body-sm font-semibold">
          Deadline for this attempt
        </label>
        <input
          id={`${id}-due`}
          type="date"
          required
          min={toField(now)}
          max={toField(latest)}
          value={due}
          aria-invalid={dueIsRight ? undefined : true}
          aria-describedby={dueIsRight ? `${id}-due-hint` : `${id}-due-error ${id}-due-hint`}
          onChange={(event) => setDue(event.target.value)}
          className={`h-12 max-w-[260px] ${field}`}
        />
        {!dueIsRight && <FieldError id={`${id}-due-error`}>{`Choose a day from ${formatDay(now)} to ${formatDay(latest)}.`}</FieldError>}
        {dueIsRight && extension > 0 && (
          <p className="flex items-center gap-1.5 text-caption text-status-permission-text">
            <CircleAlert aria-hidden size={14} strokeWidth={1.75} />
            {`Later than the training deadline (${deadlineDay()}) · +${extension} ${extension === 1 ? "day" : "days"}`}
          </p>
        )}
        <p id={`${id}-due-hint`} className="text-caption text-text-muted">
          {`Training rules: one extra attempt per test, the deadline can move by up to ${MAX_EXTENSION_DAYS} days.`}
        </p>
      </div>

      {dueIsRight && extension > 0 && (
        <div className="flex flex-col gap-1.5">
          <label htmlFor={`${id}-reason`} className="text-body-sm font-semibold">
            Reason for the extension
          </label>
          <input
            id={`${id}-reason`}
            type="text"
            autoComplete="off"
            maxLength={120}
            value={reason}
            aria-describedby={`${id}-reason-hint`}
            onChange={(event) => setReason(event.target.value)}
            className={`h-12 ${field}`}
          />
          <p id={`${id}-reason-hint`} className="text-caption text-text-muted">
            Private. Saved in {firstName}’s profile, only instructors see it.
          </p>
        </div>
      )}

      <div className="flex flex-col gap-1.5">
        <label htmlFor={`${id}-note`} className="text-body-sm font-semibold">
          Note to {firstName}
        </label>
        <textarea id={`${id}-note`} rows={2} maxLength={300} value={note} onChange={(event) => setNote(event.target.value)} className={`resize-y py-3 ${field}`} />
      </div>
      <div className="flex items-start gap-3">
        <IconTile icon={Bell} />
        <p className="flex min-h-10 items-center text-body-sm text-text-secondary">{firstName} gets a notification with these tasks. The attempt opens when they are done.</p>
      </div>
    </DesktopDialog>
  );
}
