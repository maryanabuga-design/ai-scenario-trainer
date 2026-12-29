"use client";

import { ArrowLeft, Bell, ChevronLeft, ChevronRight, Info, KeyRound, Lock, LockOpen, MessageCircle, RotateCcw, X } from "lucide-react";
import { useState, type ReactNode } from "react";
import { Avatar } from "@/components/Avatar/Avatar";
import { Button, ButtonLink } from "@/components/Button/Button";
import { IconTile } from "@/components/IconTile/IconTile";
import { MessageBubble } from "@/components/MessagesView/MessageBubble";
import { PanelButton } from "@/components/SidePanel/SidePanel";
import { StatusChip, type StatusLevel } from "@/components/StatusChip/StatusChip";
import accounts from "@/content/accounts.json";
import { bestScore } from "@/lib/assessment";
import { topics, type Course } from "@/lib/content";
import { dayAndTime, dayAndTimeInText, dayName, daysAgo, daysBetween, deadlineDay, formatDay, timeLeft } from "@/lib/dates";
import { nameFromEmail } from "@/lib/group";
import type { GroupStudent } from "@/lib/group-students";
import { sendToStudent, useConversation } from "@/lib/messages";
import { finalExamStatus, topicTestStatus, type TestStatus } from "@/lib/progress";
import { sendReminder, useReminders } from "@/lib/reminders";
import { percent } from "@/lib/scoring";
import { canGiveExtra, currentCourse, nextStep, passedIn, reminderFor, usedAttempts, weekText, type StudentStatus } from "@/lib/student-status";
import { studentHref } from "@/lib/instructor-routes";
import { problemLook } from "./looks";

const tints: Record<StatusLevel, string> = {
  blocking: "border-status-blocking-card-border bg-status-blocking-card",
  warning: "border-status-warning-card-border bg-status-warning-card",
  neutral: "border-status-neutral-card-border bg-status-neutral-card",
  done: "border-status-done-card-border bg-status-done-card",
  "on-track": "border-status-on-track-card-border bg-status-on-track-card",
  permission: "border-status-permission-card-border bg-status-permission-card",
};

const MAX_LENGTH = 500;

type View = { name: "details" } | { name: "reminder" } | { name: "message"; fromReminder: boolean };

type PanelProps = {
  titleId: string;
  status: StudentStatus;
  course?: Course;
  now: number;
  onClose: () => void;
};

/** What the instructor can see and do about one student. Give it the student as `key`. */
export function StudentPanel({
  position,
  onMove,
  onReview,
  onResend,
  onReminded,
  ...props
}: PanelProps & {
  /** "Needs attention · 2 of 5" */
  position: string;
  /** Without it there is nobody else in the list. */
  onMove?: (step: 1 | -1) => void;
  /** Opens "Give one more attempt". */
  onReview: () => void;
  onResend: () => void;
  onReminded: () => void;
}) {
  const [view, setView] = useState<View>({ name: "details" });
  const { status, titleId, now, course, onClose } = props;
  const back = () => setView({ name: "details" });

  if (view.name === "reminder") {
    return (
      <ReminderView
        {...props}
        onBack={back}
        onSent={() => {
          back();
          onReminded();
        }}
        onWrite={() => setView({ name: "message", fromReminder: true })}
      />
    );
  }
  if (view.name === "message") return <MessageView {...props} onBack={back} fromReminder={view.fromReminder} />;

  const { student, standing, problem } = status;
  const { level, label, icon } = problemLook(status);
  const joined = student.joinedAt !== undefined;
  const certified = finalExamStatus(student.progress, now).state === "passed";
  // a reminder says what the next step is: without attempts, or with the certificate, there is none
  const canRemind = joined && problem !== "noAttempts" && !certified;
  const used = usedAttempts(student.progress, now, course);
  const canReview = used !== undefined && canGiveExtra(used.record);
  const sentToday = daysBetween(student.invitedAt ?? 0, now) <= 0;
  return (
    <>
      <div className="flex items-center gap-2">
        <p className="flex-1 text-caption text-text-subtle">{position}</p>
        {onMove && <PanelButton icon={ChevronLeft} label="Previous student" onClick={() => onMove(-1)} />}
        {onMove && <PanelButton icon={ChevronRight} label="Next student" onClick={() => onMove(1)} />}
        <PanelButton icon={X} label="Close" onClick={onClose} />
      </div>
      <div className="flex items-center gap-3.5">
        <Avatar name={nameFromEmail(student.name)} size={52} />
        <div className="flex min-w-0 flex-col gap-0.5">
          <h2 id={titleId} className="text-title-2 wrap-anywhere">
            {student.name}
          </h2>
          {student.name !== student.email && <p className="text-caption text-text-subtle wrap-anywhere">{student.email}</p>}
        </div>
      </div>
      <div className={`flex flex-col items-start gap-2 rounded-card border px-4 py-3.5 ${tints[level]}`}>
        <StatusChip level={level} icon={icon}>
          {label}
        </StatusChip>
        <p className="text-body-sm text-text-secondary">{explain(status, now, course)}</p>
      </div>
      {joined ? (
        <>
          <div className="flex gap-2 *:flex-auto">
            {canReview && (
              <Button onClick={onReview}>
                <KeyRound aria-hidden size={18} strokeWidth={1.75} />
                Review extra attempt
              </Button>
            )}
            {canRemind && (
              <Button onClick={() => setView({ name: "reminder" })}>
                <Bell aria-hidden size={18} strokeWidth={1.75} />
                Send reminder
              </Button>
            )}
            <Button variant={canRemind || canReview ? "secondary" : "primary"} onClick={() => setView({ name: "message", fromReminder: false })}>
              <MessageCircle aria-hidden size={18} strokeWidth={1.75} />
              Message
            </Button>
          </div>
          <Facts student={student} now={now} />
          <TopicTests student={student} course={course ?? currentCourse(student.progress)} now={now} />
          <div className="mt-auto border-t border-border pt-4">
            <ButtonLink href={studentHref(student.id)} variant="secondary" wide>
              Open full profile
              <ChevronRight aria-hidden size={18} strokeWidth={1.75} />
            </ButtonLink>
          </div>
        </>
      ) : (
        standing === "notJoined" &&
        (sentToday ? (
          <p className="text-body-sm text-text-muted">The invite was sent today. You can send it again tomorrow.</p>
        ) : (
          <Button onClick={onResend}>Send invite again</Button>
        ))
      )}
    </>
  );
}

function explain({ student, standing, problem, reason, summary, extra }: StudentStatus, now: number, course?: Course) {
  const { progress, invitedAt = now } = student;
  if (standing === "notJoined") return `Invited ${daysAgo(invitedAt, now)}. The link in the email works for 7 days.`;
  if (problem === "noAttempts") {
    const used = usedAttempts(progress, now, course);
    return `${reason} ${used && canGiveExtra(used.record) ? "Only you can allow one more attempt." : "The extra attempt is used too."}`;
  }
  if (problem === "behind") return course ? reason : `${reason} ${weekText(progress, now)}`;
  if (problem) return reason;
  if (extra) {
    const due = extra.extra.dueAt === undefined ? "" : ` Take it by ${formatDay(extra.extra.dueAt)}.`;
    return `One more attempt at the ${extra.title.replace(/^Final/, "final")} opens after the revision tasks.${due} ${student.firstName} was notified.`;
  }
  if (!course && standing === "onTrack") return `${summary}. Next step: ${nextStep(progress, now)}.`;
  return `${summary}.`;
}

function Fact({ label, value, text }: { label: string; value: string; text: string }) {
  return (
    <div className="flex flex-col gap-0.5">
      <dt className="text-micro font-normal text-text-subtle">{label}</dt>
      <dd className="flex flex-col gap-0.5">
        <span className="text-heading">{value}</span>
        <span className="text-micro font-normal text-text-muted">{text}</span>
      </dd>
    </div>
  );
}

export function examFact({ progress }: GroupStudent, now: number): { value: string; text: string } {
  const exam = finalExamStatus(progress, now);
  const best = bestScore(progress.exam);
  if (exam.state === "passed") return { value: `${percent(exam.score)}%`, text: "Passed" };
  if (exam.state === "locked") return { value: "Not open", text: `After all ${topics.length} tests` };
  if (best) return { value: `${percent(best)}%`, text: `Best of ${progress.exam.attempts.length} · not passed` };
  return exam.state === "inProgress" ? { value: "Started", text: "Taking it now" } : { value: "Open", text: "Not started" };
}

function Facts({ student, now }: { student: GroupStudent; now: number }) {
  const { progress, lastActiveAt, device } = student;
  return (
    <dl className="grid grid-cols-3 gap-3 border-y border-border py-4">
      <Fact label="Topic tests" value={`${passedIn(progress)} of ${topics.length}`} text="In all 4 courses" />
      <Fact label="Final exam" {...examFact(student, now)} />
      <Fact
        label="Last active"
        value={lastActiveAt === undefined ? "Never" : daysBetween(lastActiveAt, now) > 1 ? `${daysBetween(lastActiveAt, now)} days ago` : dayName(lastActiveAt, now)}
        text={lastActiveAt === undefined ? "Only joined" : device === "phone" ? "On a phone" : "On a computer"}
      />
    </dl>
  );
}

export function TestChip({ status, now }: { status: TestStatus; now: number }) {
  switch (status.state) {
    case "passed":
      return <StatusChip level="done">Passed</StatusChip>;
    case "locked":
      return (
        <StatusChip level="neutral" icon={Lock}>
          Not open yet
        </StatusChip>
      );
    case "noAttempts":
      return <StatusChip level="blocking">No attempts left</StatusChip>;
    case "revision":
      return (
        <StatusChip level="permission" icon={RotateCcw}>
          Revision tasks
        </StatusChip>
      );
    case "waiting":
      return <StatusChip level="neutral">{`Opens ${dayAndTimeInText(status.opensAt, now)}`}</StatusChip>;
    case "inProgress":
      return <StatusChip level="neutral">In progress</StatusChip>;
    case "open":
      return (
        <StatusChip level="neutral" icon={LockOpen}>
          Open
        </StatusChip>
      );
  }
}

function TopicTests({ student, course, now }: { student: GroupStudent; course: Course; now: number }) {
  return (
    <section aria-labelledby="topic-tests">
      <h3 id="topic-tests" className="text-body-lg font-semibold">
        Topic tests · {course.title}
      </h3>
      <ul>
        {course.topics.map((topic) => (
          <li key={topic.id} className="flex min-h-12 items-center justify-between gap-3 border-t border-border first:border-t-0">
            <span className="text-body-sm font-medium">{topic.title}</span>
            <TestChip status={topicTestStatus(student.progress, topic, now)} now={now} />
          </li>
        ))}
      </ul>
    </section>
  );
}

function PanelHeader({ titleId, title, text, student, onBack, onClose }: { titleId: string; title: string; text: string; student: GroupStudent; onBack?: () => void; onClose: () => void }) {
  return (
    <div className="flex items-center gap-3">
      {onBack && <PanelButton icon={ArrowLeft} label={`Back to ${student.firstName}’s details`} onClick={onBack} />}
      <Avatar name={student.name} />
      <div className="flex min-w-0 flex-1 flex-col">
        <h2 id={titleId} className="text-heading">
          {title}
        </h2>
        <p className="text-caption text-text-subtle">{text}</p>
      </div>
      <PanelButton icon={X} label="Close" onClick={onClose} />
    </div>
  );
}

function PanelNote({ children }: { children: ReactNode }) {
  return (
    <div className="flex items-start gap-2.5 rounded-option bg-track px-3.5 py-3 text-caption text-text-secondary">
      <Info aria-hidden size={18} strokeWidth={1.5} className="shrink-0 text-text" />
      <p>{children}</p>
    </div>
  );
}

export function ReminderView({ titleId, status, course, now, onClose, onBack, onSent, onWrite }: PanelProps & { onBack?: () => void; onSent: () => void; onWrite: () => void }) {
  const { student } = status;
  const reminder = reminderFor(student, now, course);
  const last = useReminders(student.id).findLast(({ toMany }) => !toMany);
  return (
    <>
      <PanelHeader titleId={titleId} title="Send a reminder" text={`To ${student.name}`} student={student} onBack={onBack} onClose={onClose} />
      <div className="flex flex-1 flex-col gap-3">
        <h3 className="text-body-sm font-semibold">{student.firstName} will get</h3>
        <div className="flex items-start gap-3 rounded-card border border-border bg-page p-4">
          <IconTile icon={Bell} tone="white" />
          <div className="flex flex-col gap-1">
            <p className="text-body font-semibold">{reminder.title}</p>
            <p className="text-body-sm text-text-secondary">{reminder.text}</p>
            <p className="text-micro font-normal text-text-subtle">From {accounts.instructor.name}, your instructor</p>
          </div>
        </div>
        <PanelNote>
          {`The text is made from ${student.firstName}’s progress. It arrives in the notifications and by email, not in Messages. ${last ? `Last reminder: ${dayAndTimeInText(last.at, now)}.` : "No reminders sent yet."}`}
        </PanelNote>
      </div>
      <div className="flex flex-col gap-2 border-t border-border pt-4">
        <Button
          onClick={() => {
            sendReminder(student.id, reminder);
            onSent();
          }}
        >
          Send reminder
        </Button>
        <Button variant="secondary" onClick={onWrite}>
          Write a message instead
        </Button>
      </div>
    </>
  );
}

export function MessageView({ titleId, status, course, now, onClose, onBack, fromReminder }: PanelProps & { onBack?: () => void; fromReminder: boolean }) {
  const { student } = status;
  const { id, firstName, name, progress } = student;
  const { messages } = useConversation(id);
  const left = timeLeft(now).toLowerCase();
  const where = (course ?? currentCourse(progress)).title;
  const ideas = {
    "Check in on progress": `Hi ${firstName}, how is ${where} going? You have ${left} – tell me if you need help.`,
    "Remind about the deadline": `Hi ${firstName}! The training closes on ${deadlineDay}. You’ve passed ${passedIn(progress)} of ${topics.length} topic tests so far. Next step: ${nextStep(progress, now, course)}. If something is hard, write to me and we’ll sort it out.`,
    "Offer help": `Hi ${firstName}, is anything in the training unclear? Write to me and we’ll go through it together.`,
  };
  const [text, setText] = useState(fromReminder ? ideas["Remind about the deadline"] : "");
  const [sent, setSent] = useState(false);
  const ready = text.trim() !== "";

  return (
    <>
      <PanelHeader titleId={titleId} title={`Message ${name}`} text="Private conversation" student={student} onBack={onBack} onClose={onClose} />
      {fromReminder && !sent && (
        <PanelNote>{`We started your message with the reminder text. Change it as you like. It goes to ${firstName}’s Messages, where ${firstName} can reply.`}</PanelNote>
      )}
      <div className="flex flex-1 flex-col justify-end gap-3.5">
        {messages.length === 0 && !fromReminder && (
          <div className="my-auto flex flex-col items-center gap-2 px-4 text-center">
            <IconTile icon={MessageCircle} size={48} />
            <h3 className="mt-1 text-body-lg font-semibold">No messages with {firstName} yet</h3>
            <p className="text-body-sm text-text-muted">{firstName} gets your message in the app. Replies show up here and in Messages.</p>
          </div>
        )}
        <div role="log" aria-label={`Messages with ${name}`}>
          <ol className="flex flex-col gap-3.5">
            {messages.map(({ from, text: message, at }, index) => (
              <MessageBubble key={index} text={message} time={dayAndTime(at, now)} from={firstName} mine={from === "instructor"} />
            ))}
          </ol>
        </div>
        {sent && <PanelNote>{`Sent. ${firstName}’s reply will show up here and in Messages.`}</PanelNote>}
        {!text && !sent && (
          <ul aria-label="Ideas for a message" className="flex flex-wrap justify-center gap-2">
            {Object.entries(ideas).map(([label, idea]) => (
              <li key={label}>
                <button type="button" onClick={() => setText(idea)} className="min-h-11 rounded-control border border-border-strong px-3.5 text-caption font-medium hover:bg-surface-muted">
                  {label}
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
      <form
        className="flex flex-col gap-2 border-t border-border pt-4"
        onSubmit={(event) => {
          event.preventDefault();
          if (!ready) return;
          sendToStudent(id, text.trim());
          setText("");
          setSent(true);
        }}
      >
        <label htmlFor="message" className="text-body-sm font-semibold">
          Your message
        </label>
        <textarea
          id="message"
          rows={5}
          maxLength={MAX_LENGTH}
          placeholder={`Write a message to ${firstName}`}
          value={text}
          onChange={(event) => setText(event.target.value)}
          className="w-full resize-none rounded-control border border-border-input bg-surface px-3.5 py-3 text-body placeholder:text-text-subtle focus-visible:-outline-offset-1 focus-visible:outline-[1.5px]"
        />
        <Button type="submit" disabled={!ready}>
          Send message
        </Button>
      </form>
    </>
  );
}
