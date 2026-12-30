"use client";

import { X } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import { Button } from "@/components/Button/Button";
import { DesktopDialog } from "@/components/Dialog/DesktopDialog";
import { Select } from "@/components/Select/Select";
import groups from "@/content/groups.json";
import type { Course } from "@/lib/content";
import type { GroupStudent } from "@/lib/group-students";
import { mostUrgentFirst, type StudentStatus } from "@/lib/student-status";
import { ChooseStudents } from "./ChooseStudents";
import { firstTexts, type Audience } from "./texts";

const SUBJECT_LENGTH = 80;
const MESSAGE_LENGTH = 1000;

const field = "w-full rounded-control border border-border-input bg-surface px-3 text-body focus-visible:-outline-offset-1 focus-visible:outline-[1.5px]";
const students = (count: number) => `${count} ${count === 1 ? "student" : "students"}`;

/** One message to the whole group, a part of it or chosen students. Closing it keeps what was written, Cancel does not. */
export function MessageStudentsDialog({
  open,
  onClose,
  statuses,
  course,
  chosenAtFirst,
  onSend,
}: {
  open: boolean;
  onClose: () => void;
  statuses: StudentStatus[];
  /** Only the problems in this course count as "Need attention". */
  course?: Course;
  /** Starts with these students instead of everyone. */
  chosenAtFirst?: string[];
  onSend: (to: GroupStudent[], subject: string, message: string, wholeGroup: boolean) => void;
}) {
  const id = useId();
  const select = useRef<HTMLButtonElement>(null);
  const change = useRef<HTMLButtonElement>(null);
  const [audience, setAudience] = useState<Audience | null>(chosenAtFirst ? "chosen" : "all");
  const [chosen, setChosen] = useState<string[]>(chosenAtFirst ?? []);
  /** The ticks while the instructor is choosing, or null in the message. */
  const [ticked, setTicked] = useState<string[] | null>(null);
  // null until the instructor changes the text: it then follows who gets it
  const [ownSubject, setSubject] = useState<string | null>(null);
  const [ownMessage, setMessage] = useState<string | null>(null);

  const urgent = mostUrgentFirst(statuses);
  const lists: Record<Audience, StudentStatus[]> = {
    all: statuses,
    notJoined: statuses.filter(({ standing }) => standing === "notJoined"),
    attention: urgent,
    chosen: statuses.filter(({ student }) => chosen.includes(student.id)),
  };
  const to = audience ? lists[audience] : [];
  const first = firstTexts()[audience ?? "all"];
  const subject = ownSubject ?? first.subject;
  const message = ownMessage ?? first.message;
  const choosing = ticked !== null;

  // the focus comes back from the list of students to where it was opened
  const wasChoosing = useRef(false);
  useEffect(() => {
    if (open && wasChoosing.current && !choosing) (change.current ?? select.current)?.focus();
    wasChoosing.current = choosing;
  }, [open, choosing]);

  function clear() {
    setAudience(chosenAtFirst ? "chosen" : "all");
    setChosen(chosenAtFirst ?? []);
    setSubject(null);
    setMessage(null);
  }

  function close() {
    setTicked(null);
    onClose();
  }

  function remove(studentId: string) {
    const rest = chosen.filter((other) => other !== studentId);
    setChosen(rest);
    if (rest.length === 0) setAudience(null);
    // the button that was pressed is gone
    requestAnimationFrame(() => (change.current ?? select.current)?.focus());
  }

  if (ticked) {
    return (
      <DesktopDialog
        open={open}
        onClose={close}
        width="large"
        closeButton
        back={{ label: "Back to the message", onClick: () => setTicked(null) }}
        title="Choose students"
        text="Only the people you tick get this message."
        actions={
          <>
            <Button variant="secondary" onClick={() => setTicked(null)}>
              Back
            </Button>
            <Button
              disabled={ticked.length === 0}
              onClick={() => {
                setChosen(ticked);
                setAudience("chosen");
                setTicked(null);
              }}
            >
              {ticked.length ? `Add ${students(ticked.length)}` : "Add students"}
            </Button>
          </>
        }
      >
        <ChooseStudents students={[...urgent, ...statuses.filter((status) => !urgent.includes(status))]} ticked={ticked} onChange={setTicked} />
      </DesktopDialog>
    );
  }

  return (
    <DesktopDialog
      open={open}
      onClose={close}
      width="large"
      closeButton
      title="Message students"
      text="Your students get it as a notification in the app and by email."
      actions={
        <>
          <Button
            variant="secondary"
            onClick={() => {
              clear();
              close();
            }}
          >
            Cancel
          </Button>
          <Button
            disabled={to.length === 0 || !subject.trim() || !message.trim()}
            onClick={() => {
              onSend(
                to.map(({ student }) => student),
                subject.trim(),
                message.trim(),
                audience === "all",
              );
              clear();
            }}
          >
            {to.length ? `Send to ${students(to.length)}` : "Send"}
          </Button>
        </>
      }
    >
      {audience === "chosen" ? (
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between">
            <p id={`${id}-to`} aria-live="polite" className="text-body-sm font-semibold">
              To · {students(to.length)}
            </p>
            <button
              ref={change}
              type="button"
              onClick={() => setTicked(chosen)}
              className="-my-2.5 min-h-11 text-body-sm font-medium underline underline-offset-2"
            >
              Change students
            </button>
          </div>
          <ul
            aria-labelledby={`${id}-to`}
            className="flex max-h-32 min-h-12 flex-wrap gap-1.5 overflow-y-auto rounded-control border border-border-input p-[5px]"
          >
            {to.map(({ student }) => (
              <li key={student.id} className="flex h-9 items-center gap-0.5 rounded-nav border border-border-strong bg-surface-muted pl-3 text-body-sm font-medium">
                {student.name}
                <button
                  type="button"
                  aria-label={`Remove ${student.name}`}
                  onClick={() => remove(student.id)}
                  className="flex size-9 items-center justify-center rounded-nav text-text-secondary hover:bg-fill-secondary focus-visible:-outline-offset-2"
                >
                  <X aria-hidden size={14} strokeWidth={2} />
                </button>
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <Select
          ref={select}
          label="To"
          placeholder="Choose who gets it"
          value={audience}
          options={[
            { value: "all", label: "All students", text: `Everyone in ${groups.current.name}`, count: lists.all.length },
            { value: "notJoined", label: "Haven’t joined", text: "Invited but not in the app yet", count: lists.notJoined.length },
            {
              value: "attention",
              label: "Need attention",
              text: course ? `Only problems in ${course.title}` : "Falling behind, low scores or no attempts left",
              count: lists.attention.length,
            },
            { value: "chosen", label: "Choose students…", text: "Pick one or more people" },
          ]}
          onChoose={(value) => (value === "chosen" ? setTicked([]) : setAudience(value))}
        />
      )}
      <div className="flex flex-col gap-1.5">
        <label htmlFor={`${id}-subject`} className="text-body-sm font-semibold">
          Subject
        </label>
        <input
          id={`${id}-subject`}
          type="text"
          autoComplete="off"
          maxLength={SUBJECT_LENGTH}
          value={subject}
          onChange={(event) => setSubject(event.target.value)}
          className={`h-12 ${field}`}
        />
      </div>
      <div className="flex flex-col gap-1.5">
        <label htmlFor={`${id}-message`} className="text-body-sm font-semibold">
          Message
        </label>
        <textarea
          id={`${id}-message`}
          rows={5}
          maxLength={MESSAGE_LENGTH}
          value={message}
          onChange={(event) => setMessage(event.target.value)}
          className={`resize-y py-3 ${field}`}
        />
      </div>
    </DesktopDialog>
  );
}
