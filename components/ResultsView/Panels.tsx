import { CircleAlert, Lightbulb, Mail, X } from "lucide-react";
import type { ReactNode } from "react";
import { Avatar } from "@/components/Avatar/Avatar";
import { Button, ButtonLink } from "@/components/Button/Button";
import { IconTile } from "@/components/IconTile/IconTile";
import { StudentRow } from "@/components/InstructorTraining/parts";
import { PanelButton, SidePanel } from "@/components/SidePanel/SidePanel";
import { StatusChip } from "@/components/StatusChip/StatusChip";
import { recordOf, type Assessment } from "@/lib/assessment";
import { examTopicOf, topics } from "@/lib/content";
import { dayName, deadlineDay, formatDay, timeLeft } from "@/lib/dates";
import type { GroupStudent } from "@/lib/group-students";
import { contentPageHref } from "@/lib/instructor-routes";
import type { TestStatus } from "@/lib/progress";
import type { OptionResult, QuestionResult, Taken } from "@/lib/results";
import { topicResults } from "@/lib/revision-tasks";
import { percent } from "@/lib/scoring";
import { canGiveExtra } from "@/lib/student-status";
import type { Ready } from "./ExamCards";

function Head({ id, eyebrow, title, text, onClose }: { id: string; eyebrow: string; title: string; text?: string; onClose: () => void }) {
  return (
    <div className="flex items-start justify-between gap-4">
      <div className="flex flex-col gap-1">
        <p className="text-caption text-text-subtle">{eyebrow}</p>
        <h2 id={id} className="text-title-2">
          {title}
        </h2>
        {text && <p className="mt-1 text-body-sm text-text-muted">{text}</p>}
      </div>
      <PanelButton icon={X} label="Close" onClick={onClose} />
    </div>
  );
}

function Tip({ tone, title, children }: { tone: "on-track" | "permission" | "warning"; title: string; children: ReactNode }) {
  const looks = {
    "on-track": "border-status-on-track-card-border bg-status-on-track-card",
    permission: "border-status-permission-card-border bg-status-permission-card",
    warning: "border-status-warning-card-border bg-status-warning-card",
  };
  return (
    <div className={`flex items-start gap-3 rounded-card border p-4 ${looks[tone]}`}>
      <IconTile icon={tone === "on-track" ? Lightbulb : CircleAlert} tone={tone} />
      <div className="flex flex-col gap-0.5">
        <h3 className="text-body-sm font-semibold">{title}</h3>
        <p className="text-caption text-text-secondary">{children}</p>
      </div>
    </div>
  );
}

const Foot = ({ children }: { children: ReactNode }) => (
  <div className="sticky bottom-0 -mx-7 mt-auto -mb-7 flex justify-end gap-2 border-t border-border bg-surface px-7 py-4">{children}</div>
);

function Option({ option: { letter, text, correct, percent: share } }: { option: OptionResult }) {
  return (
    <li className="flex flex-col gap-2 border-t border-border py-2.5">
      <div className="flex items-start gap-2.5 text-body-sm">
        <span
          aria-hidden
          className={`flex size-6 shrink-0 items-center justify-center rounded-chip text-micro font-semibold ${correct ? "bg-answer-right text-text-on-dark" : "bg-surface-muted"}`}
        >
          {letter}
        </span>
        <span className="flex-1 pt-0.5">
          {text}
          {correct && <span className="ml-2 font-semibold text-answer-right">Correct</span>}
        </span>
        <span className="pt-0.5 font-semibold">{share}%</span>
      </div>
      <div aria-hidden className="h-1.5 rounded-chip bg-track">
        <div className={`h-full rounded-chip ${correct ? "bg-answer-right" : "bg-text-secondary"}`} style={{ width: `${share}%` }} />
      </div>
    </li>
  );
}

/** One question: what the group answered and who got it wrong. */
export function QuestionPanel({
  test,
  result,
  onClose,
  onStudent,
  onRemind,
}: {
  test: Assessment;
  result?: QuestionResult;
  onClose: () => void;
  onStudent: (studentId: string) => void;
  onRemind: (topicTitle: string) => void;
}) {
  const topicTitle = (test.topic ?? (result && examTopicOf(result.question.id)))?.title ?? "";
  const usual = result?.wrong.length ? result.options.filter(({ correct }) => !correct).sort((a, b) => b.percent - a.percent)[0] : undefined;
  return (
    <SidePanel open={result !== undefined} onClose={onClose} labelledBy="question-panel">
      {result && (
        <>
          <Head id="question-panel" eyebrow={test.topic ? `${topicTitle} test` : `Final exam · ${topicTitle}`} title={result.question.text} onClose={onClose} />
          <section aria-labelledby="answers">
            <h3 id="answers" className="pb-2 text-body font-semibold">
              How the group answered
            </h3>
            <ol>
              {result.options.map((option) => (
                <Option key={option.id} option={option} />
              ))}
            </ol>
            {result.question.type === "multiple" && <p className="text-caption text-text-muted">More than one answer can be chosen. {result.percent}% chose all the right ones and no others.</p>}
          </section>
          {result.hint === "wording" && (
            <Tip tone="warning" title="Check the wording">
              Most mistakes are the same answer, {usual?.letter}. Students may read the question in another way than you mean it.
            </Tip>
          )}
          {result.hint === "spread" && (
            <Tip tone="permission" title="A knowledge gap, not the wording">
              The mistakes are spread out: worth repeating in class.
            </Tip>
          )}
          {result.hint === "gap" && (
            <Tip tone="permission" title="A knowledge gap">
              Worth repeating in class, together with the lessons of {topicTitle}.
            </Tip>
          )}
          <section aria-labelledby="wrong">
            <h3 id="wrong" className="pb-1 text-body font-semibold">
              {result.wrong.length ? `Who got it wrong · ${result.wrong.length}` : "Nobody got it wrong"}
            </h3>
            <ul>
              {result.wrong.map(({ student, chose }) => (
                <StudentRow key={student.id} student={student} text={chose} onOpen={() => onStudent(student.id)} />
              ))}
            </ul>
          </section>
          <Foot>
            <ButtonLink href={contentPageHref({ question: result.question.id })} variant="secondary" size="desktop">
              Open in Content
            </ButtonLink>
            {result.wrong.length > 0 && (
              <Button size="desktop" wide onClick={() => onRemind(topicTitle)}>
                <Mail aria-hidden size={16} strokeWidth={1.75} />
                {result.wrong.length === 1 ? `Remind ${result.wrong[0].student.firstName}` : `Remind these ${result.wrong.length}`}
              </Button>
            )}
          </Foot>
        </>
      )}
    </SidePanel>
  );
}

function StateChip({ status, now }: { status: TestStatus; now: number }) {
  if (status.state === "noAttempts") return <StatusChip level="blocking">No attempts left</StatusChip>;
  if (status.state === "waiting") return <StatusChip level="neutral">{`Can retake from ${dayName(status.opensAt, now).replace(/^T/, "t")}`}</StatusChip>;
  if (status.state === "revision") return <StatusChip level="neutral">Has revision tasks</StatusChip>;
  if (status.state === "inProgress") return <StatusChip level="neutral">Taking it now</StatusChip>;
  return <StatusChip level="on-track">Can retake now</StatusChip>;
}

/** Who was a few points under the pass mark. */
export function ClosePanel({
  test,
  list,
  now,
  onClose,
  onStudent,
  onGive,
  onMessage,
}: {
  test: Assessment;
  /** Null when it is closed. */
  list: Taken[] | null;
  now: number;
  onClose: () => void;
  onStudent: (studentId: string) => void;
  onGive: (student: GroupStudent) => void;
  onMessage: () => void;
}) {
  const rows = (list ?? []).map((item) => ({ ...item, record: recordOf(item.student.progress, test.id), weakest: test.topic ? undefined : topicResults(item.student.id, item.student.progress, test)[0] }));
  const first = rows[0]?.weakest?.topic;
  const same = first && rows.length > 1 && rows.every(({ weakest }) => weakest?.topic === first) ? first : undefined;
  const waiting = rows.filter(({ status, record }) => status.state === "noAttempts" && canGiveExtra({ id: test.id, record }));
  const names = waiting.map(({ student }) => student.firstName);
  const revise = test.topic ?? same;
  return (
    <SidePanel open={list !== null} onClose={onClose} labelledBy="close-panel">
      <Head
        id="close-panel"
        eyebrow={test.topic ? `${test.title} test` : "Final exam"}
        title={`Close to passing · ${rows.length}`}
        text={`They scored ${test.passMark - 10}–${test.passMark - 1}% in the ${test.topic ? "test" : "final exam"}.${same ? ` ${rows.length === 2 ? "Both" : "All"} lost most points on ${same.title}.` : ""}`}
        onClose={onClose}
      />
      <ul>
        {rows.map(({ student, score, status, record, weakest }) => (
          <li key={student.id} className="flex items-start gap-3 border-t border-border py-3.5 first:border-t-0">
            <Avatar name={student.name} size={40} />
            <div className="flex min-w-0 flex-1 flex-col items-start gap-px">
              <button type="button" onClick={() => onStudent(student.id)} className="relative text-body-sm font-semibold after:absolute after:-inset-3 hover:underline">
                {student.name}
              </button>
              <p className="text-caption text-text-muted">{`Best ${score}% · ${Math.min(record.attempts.length, test.attempts)} of ${test.attempts} attempts used`}</p>
              {weakest && <p className="text-caption text-text-muted">{`Weakest: ${weakest.topic.title} ${percent(weakest.score)}%`}</p>}
              {status.state === "noAttempts" && canGiveExtra({ id: test.id, record }) && (
                <span className="mt-2">
                  <Button variant="secondary" size="desktop" onClick={() => onGive(student)}>
                    Give one more attempt
                  </Button>
                </span>
              )}
            </div>
            <StateChip status={status} now={now} />
          </li>
        ))}
      </ul>
      <Tip tone="on-track" title="What to do">
        {revise ? `Ask them to redo the ${revise.title} lesson quizzes before the next attempt.` : "Ask them to redo the lesson quizzes of their weakest topic before the next attempt."}
        {names.length > 0 && ` ${names.join(" and ")} ${names.length === 1 ? "has" : "have"} no attempts left and ${names.length === 1 ? "needs" : "need"} your decision first.`}
      </Tip>
      <Foot>
        <Button variant="secondary" size="desktop" onClick={onClose}>
          Close
        </Button>
        <Button size="desktop" onClick={onMessage}>
          <Mail aria-hidden size={16} strokeWidth={1.75} />
          {rows.length === 1 ? `Message ${rows[0].student.firstName}` : `Message ${rows.length} students`}
        </Button>
      </Foot>
    </SidePanel>
  );
}

/** Who can take the final exam and has not started. */
export function ReadyPanel({ list, now, onClose, onStudent, onRemind }: { list: Ready | null; now: number; onClose: () => void; onStudent: (studentId: string) => void; onRemind: () => void }) {
  const rows = list ?? [];
  return (
    <SidePanel open={list !== null} onClose={onClose} labelledBy="ready-panel">
      <Head
        id="ready-panel"
        eyebrow="Final exam"
        title={`Ready, not started · ${rows.length}`}
        text={`They passed all ${topics.length} topic tests but haven’t started the final exam. The deadline is ${deadlineDay()}: ${timeLeft(now).toLowerCase()}.`}
        onClose={onClose}
      />
      <ul>
        {rows.map(({ student, since }) => (
          <StudentRow
            key={student.id}
            student={student}
            text={`Ready since ${formatDay(since)} · ${topics.length} of ${topics.length} tests passed`}
            onOpen={() => onStudent(student.id)}
          />
        ))}
      </ul>
      <Tip tone="on-track" title="What to do">
        Send them a reminder with the deadline. It goes to the app and by email. Open a student to see their scores before the exam.
      </Tip>
      <Foot>
        <Button variant="secondary" size="desktop" onClick={onClose}>
          Close
        </Button>
        <Button size="desktop" onClick={onRemind}>
          <Mail aria-hidden size={16} strokeWidth={1.75} />
          Send reminder to {rows.length === 1 ? rows[0].student.firstName : rows.length}
        </Button>
      </Foot>
    </SidePanel>
  );
}
