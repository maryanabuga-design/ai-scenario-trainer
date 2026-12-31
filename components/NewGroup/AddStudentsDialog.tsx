"use client";

import { Mail, Users, X } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import { Avatar } from "@/components/Avatar/Avatar";
import { Button } from "@/components/Button/Button";
import { DesktopDialog } from "@/components/Dialog/DesktopDialog";
import { FieldError } from "@/components/TextField/TextField";
import exampleStudents from "@/content/example-students.json";
import groups from "@/content/groups.json";
import { problemText, readEmails, type EmailProblem } from "@/lib/group";
import { FadedList } from "./FadedList";

const { name: groupName, training, deadline } = groups.current;
const ROWS_SHOWN = 5;

export function AddStudentsDialog({
  open,
  onClose,
  title,
  text: description,
  instructor,
  group,
  onSend,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  text: string;
  instructor: string;
  /** The emails that are in the group already. */
  group: string[];
  onSend: (emails: string[]) => void;
}) {
  const id = useId();
  const input = useRef<HTMLInputElement>(null);
  const [text, setText] = useState("");
  const [emails, setEmails] = useState<string[]>([]);
  const [problems, setProblems] = useState<EmailProblem[]>([]);

  useEffect(() => {
    if (open) input.current?.focus();
  }, [open]);

  function clear() {
    setText("");
    setEmails([]);
    setProblems([]);
  }

  /** Adds what can be invited and leaves what has a typo in the field. Returns the new list, or null when something needs a fix. */
  function add(typed: string) {
    const { emails: found, problems: wrong } = readEmails(typed, group);
    const all = [...new Set([...emails, ...found])];
    const typos = wrong.filter(({ reason }) => reason === "invalid");
    setEmails(all);
    setProblems(wrong);
    setText(typos.map(({ email }) => email).join(", "));
    input.current?.focus();
    return wrong.length ? null : all;
  }

  function send() {
    const all = text.trim() ? add(text) : emails;
    if (!all?.length) return;
    onSend(all);
    clear();
  }

  const count = emails.length;
  const describedBy = [problems.length && `${id}-error`, `${id}-hint`].filter(Boolean).join(" ");

  return (
    <DesktopDialog
      open={open}
      onClose={onClose}
      width="large"
      closeButton
      eyebrow={
        <p className="flex items-center gap-1.5 text-caption font-medium text-text-muted">
          <Users aria-hidden size={14} strokeWidth={1.75} />
          {groupName}
        </p>
      }
      title={title}
      text={description}
      actions={
        <>
          <Button
            variant="secondary"
            onClick={() => {
              clear();
              onClose();
            }}
          >
            Cancel
          </Button>
          <Button disabled={!count && !text.trim()} onClick={send}>
            {count ? `Send ${count} ${count === 1 ? "invite" : "invites"}` : "Send invites"}
          </Button>
        </>
      }
    >
      <form
        noValidate
        className="flex flex-col gap-1.5"
        onSubmit={(event) => {
          event.preventDefault();
          add(text);
        }}
      >
        <label htmlFor={id} className="text-body-sm font-semibold">
          Work emails
        </label>
        <div className="flex gap-2">
          <input
            ref={input}
            id={id}
            type="text"
            inputMode="email"
            autoComplete="off"
            autoCapitalize="none"
            spellCheck={false}
            placeholder="Paste or type work emails"
            value={text}
            aria-invalid={problems.length ? true : undefined}
            aria-describedby={describedBy}
            onChange={(event) => {
              setText(event.target.value);
              setProblems([]);
            }}
            onPaste={(event) => {
              // a one-line field would drop the new lines and join the emails
              const pasted = event.clipboardData.getData("text").trim();
              if (!/[\s,;]/.test(pasted)) return;
              event.preventDefault();
              add(`${text} ${pasted}`);
            }}
            className={`h-12 min-w-0 flex-1 rounded-control bg-surface px-3.5 text-body placeholder:text-text-subtle focus-visible:outline-[1.5px] ${problems.length ? "border-[1.5px] border-answer-wrong focus-visible:outline-offset-0" : "border border-border-input focus-visible:-outline-offset-1"}`}
          />
          <Button type="submit" variant="secondary" disabled={!text.trim()}>
            Add
          </Button>
        </div>
        <div id={`${id}-error`} role="alert" className="flex max-h-32 flex-col gap-1 overflow-y-auto empty:hidden">
          {problems.map((problem) => (
            <FieldError key={problem.email} id={`${id}-${problem.email}`}>
              {problemText(problem)}
            </FieldError>
          ))}
        </div>
        <p id={`${id}-hint`} className="text-caption text-text-muted">
          Paste a whole list at once: commas, spaces or new lines all work.
        </p>
        {!count && !group.length && (
          <button
            type="button"
            onClick={() => add(exampleStudents.join(" "))}
            className="flex min-h-11 items-center self-start text-caption text-text-muted underline underline-offset-2"
          >
            Add {exampleStudents.length} example students
          </button>
        )}
      </form>

      {count > 0 && (
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between gap-3">
            <p className="text-body-sm font-semibold" aria-live="polite">
              To invite · {count}
            </p>
            <button
              type="button"
              onClick={() => {
                setEmails([]);
                input.current?.focus();
              }}
              className="-my-3 flex min-h-11 items-center text-caption font-semibold underline underline-offset-2"
            >
              Clear all
            </button>
          </div>
          <FadedList label="Emails to invite" long={count > ROWS_SHOWN} className="max-h-60 rounded-control border border-border">
            {emails.map((email) => (
              <li key={email} className="flex h-12 items-center gap-3 border-t border-border pr-1 pl-3.5 first:border-t-0">
                <Avatar name={email} size={28} tone="muted" />
                <span className="min-w-0 flex-1 truncate text-body-sm">{email}</span>
                <button
                  type="button"
                  aria-label={`Remove ${email}`}
                  onClick={() => {
                    setEmails(emails.filter((other) => other !== email));
                    input.current?.focus();
                  }}
                  className="flex size-11 shrink-0 items-center justify-center rounded-tile text-text-muted hover:bg-surface-muted focus-visible:-outline-offset-2"
                >
                  <X aria-hidden size={16} strokeWidth={1.75} />
                </button>
              </li>
            ))}
          </FadedList>
          {count > ROWS_SHOWN && (
            <p className="text-caption text-text-muted">
              Showing {ROWS_SHOWN} of {count} · scroll to see all
            </p>
          )}
        </div>
      )}

      <div className="flex flex-col gap-1.5 rounded-card bg-page p-4">
        <p className="flex items-center gap-1.5 text-micro font-semibold text-text-muted">
          <Mail aria-hidden size={14} strokeWidth={1.75} />
          What they’ll get by email
        </p>
        <p className="text-body font-semibold">
          {instructor} invited you to {training}
        </p>
        <p className="text-body-sm text-text-secondary">
          Tap the link on your phone to join {groupName} and start your first lesson. Finish by {deadline}.
        </p>
        <p className="text-caption text-text-muted">The link is only for this email and works for 7 days.</p>
      </div>
    </DesktopDialog>
  );
}
