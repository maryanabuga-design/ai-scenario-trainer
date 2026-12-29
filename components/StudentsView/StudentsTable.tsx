import { ArrowDown, ArrowUp, Mail } from "lucide-react";
import type { ReactNode } from "react";
import { Avatar } from "@/components/Avatar/Avatar";
import { Checkbox } from "@/components/Checkbox/Checkbox";
import { examFact } from "@/components/GroupOverview/StudentPanel";
import { listLook } from "@/components/GroupOverview/looks";
import { ProgressBar } from "@/components/ProgressBar/ProgressBar";
import { StatusChip } from "@/components/StatusChip/StatusChip";
import { bestScore } from "@/lib/assessment";
import { topics, type Course } from "@/lib/content";
import { daysBetween, dayName, formatDay, timeAgo } from "@/lib/dates";
import { nameFromEmail } from "@/lib/group";
import type { GroupStudent } from "@/lib/group-students";
import { finalExamStatus } from "@/lib/progress";
import { readiness } from "@/lib/readiness";
import { percent } from "@/lib/scoring";
import { passedIn, type StudentStatus } from "@/lib/student-status";
import { PASS_MARK } from "@/lib/training-rules";

export type SortKey = "name" | "readiness" | "tests" | "active";
export type Sort = { key: SortKey; down: boolean };

const scopeOf = (course?: Course) => course?.topics ?? topics;

/** A student without a value is always last. */
export function sortStudents(list: StudentStatus[], { key, down }: Sort, now: number, course?: Course) {
  const value = ({ student: { progress, lastActiveAt } }: StudentStatus) =>
    key === "readiness" ? readiness(progress, now, scopeOf(course)).score : key === "tests" ? passedIn(progress, course) : (lastActiveAt ?? null);
  return list.toSorted((a, b) => {
    if (key === "name") return (down ? -1 : 1) * a.student.name.localeCompare(b.student.name);
    const [first, second] = [value(a), value(b)];
    if (first === null || second === null) return Number(first === null) - Number(second === null);
    return (down ? -1 : 1) * (first - second);
  });
}

function lastActive(time: number | undefined, now: number) {
  if (time === undefined) return "–";
  const days = daysBetween(time, now);
  return days > 1 ? `${days} days ago` : days === 1 ? dayName(time, now) : timeAgo(time, now);
}

function examText(student: GroupStudent, now: number) {
  const status = finalExamStatus(student.progress, now);
  if (student.joinedAt === undefined || status.state === "locked") return "Not open yet";
  if (status.state === "passed") return `Passed ${percent(status.score)}%`;
  if (status.state === "noAttempts") return "No attempts left";
  if (status.state === "revision") return "Extra attempt";
  const best = bestScore(student.progress.exam);
  if (status.state === "open") return `Open · ${status.attemptsLeft} ${status.attemptsLeft === 1 ? "attempt" : "attempts"}`;
  return best ? `Best ${percent(best)}%` : examFact(student, now).value;
}

const cell = "border-t border-border py-3 pr-4 text-body-sm";
const head = "h-13 pr-4 text-left text-micro font-semibold text-text-secondary";

export function PersonCell({ student, onOpen }: { student: GroupStudent; onOpen: () => void }) {
  const { name, email } = student;
  return (
    <span className="flex items-center gap-3">
      <Avatar name={nameFromEmail(name)} size={36} />
      <span className="flex min-w-0 flex-col items-start gap-px">
        {/* the row can be clicked too; the button is for the keyboard */}
        <button
          type="button"
          onClick={(event) => {
            event.stopPropagation();
            onOpen();
          }}
          className="max-w-full truncate text-left text-body-sm font-semibold group-hover:underline"
        >
          {name}
        </button>
        {name !== email && <span className="max-w-full truncate text-micro font-normal text-text-subtle">{email}</span>}
      </span>
    </span>
  );
}

/** The box around a table, with the lines at the bottom. */
export function TableCard({ children, footer }: { children: ReactNode; footer: ReactNode }) {
  return (
    <div className="overflow-hidden rounded-card-lg border border-border bg-surface">
      {children}
      {footer}
    </div>
  );
}

export function StudentsTable({
  label,
  rows,
  course,
  now,
  sort,
  onSort,
  ticked,
  onTick,
  onOpen,
}: {
  label: string;
  rows: StudentStatus[];
  course?: Course;
  now: number;
  sort: Sort | null;
  onSort: (key: SortKey) => void;
  ticked: string[];
  onTick: (ids: string[]) => void;
  onOpen: (studentId: string) => void;
}) {
  const ids = rows.map(({ student }) => student.id);
  const here = ids.filter((id) => ticked.includes(id)).length;
  const all = here === ids.length;

  const heading = (key: SortKey, text: string) => {
    const active = sort?.key === key;
    const Arrow = sort?.down ? ArrowDown : ArrowUp;
    return (
      <th scope="col" aria-sort={active ? (sort.down ? "descending" : "ascending") : undefined} className={head}>
        <button type="button" onClick={() => onSort(key)} className="flex min-h-11 items-center gap-1 hover:underline">
          {text}
          {active && <Arrow aria-hidden size={12} strokeWidth={2} />}
        </button>
      </th>
    );
  };

  return (
    <table className="w-full table-fixed border-collapse">
      <caption className="sr-only">{label}</caption>
      <colgroup>
        {["w-17", "w-[22%]", "w-[21%]", "w-[15%]", "w-[9%]", "", "w-[11%]"].map((width, index) => (
          <col key={index} className={width} />
        ))}
      </colgroup>
      <thead>
        <tr>
          <th scope="col" className="pl-3 text-left">
            <Checkbox
              label="Select all on this page"
              checked={all}
              mixed={here > 0 && !all}
              onChange={() => onTick(all ? ticked.filter((id) => !ids.includes(id)) : [...new Set([...ticked, ...ids])])}
            />
          </th>
          {heading("name", "Student")}
          <th scope="col" className={head}>
            Status
          </th>
          {heading("readiness", "Readiness")}
          {heading("tests", "Topic tests")}
          <th scope="col" className={head}>
            Final exam
          </th>
          {heading("active", "Last active")}
        </tr>
      </thead>
      <tbody>
        {rows.map((status) => {
          const { student } = status;
          const { id, name, progress } = student;
          const { level, label: chip, icon } = listLook(status);
          const { score } = readiness(progress, now, scopeOf(course));
          const checked = ticked.includes(id);
          return (
            <tr key={id} onClick={() => onOpen(id)} className="group cursor-pointer hover:bg-page">
              <td className="cursor-default border-t border-border pl-3" onClick={(event) => event.stopPropagation()}>
                <Checkbox label={`Select ${name}`} checked={checked} onChange={() => onTick(checked ? ticked.filter((other) => other !== id) : [...ticked, id])} />
              </td>
              <td className={cell}>
                <PersonCell student={student} onOpen={() => onOpen(id)} />
              </td>
              <td className={cell}>
                <StatusChip level={level} icon={icon}>
                  {chip}
                </StatusChip>
              </td>
              <td className={cell}>
                {score === null ? (
                  <span className="text-caption text-text-subtle">No score yet</span>
                ) : (
                  <span className="flex items-center gap-2.5">
                    <ProgressBar label={`${name}, readiness`} percent={score} passMark={PASS_MARK} />
                    <span className="w-10 shrink-0 font-semibold">{score}%</span>
                  </span>
                )}
              </td>
              <td className={cell}>{`${passedIn(progress, course)} of ${scopeOf(course).length}`}</td>
              <td className={cell}>{examText(student, now)}</td>
              <td className={`${cell} text-text-muted`}>{lastActive(student.lastActiveAt, now)}</td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}

/** Students who have not joined: when the invite was sent. An invite of today cannot be sent again. */
export function InvitesTable({
  rows,
  now,
  ticked,
  onTick,
  onOpen,
}: {
  rows: StudentStatus[];
  now: number;
  ticked: string[];
  onTick: (ids: string[]) => void;
  onOpen: (studentId: string) => void;
}) {
  const canSend = rows.filter(({ student }) => !sentToday(student, now)).map(({ student }) => student.id);
  const here = canSend.filter((id) => ticked.includes(id)).length;
  const all = canSend.length > 0 && here === canSend.length;
  return (
    <table className="w-full table-fixed border-collapse">
      <caption className="sr-only">Students who haven’t joined yet</caption>
      <colgroup>
        {["w-17", "", "w-[22%]", "w-[22%]"].map((width, index) => (
          <col key={index} className={width} />
        ))}
      </colgroup>
      <thead>
        <tr>
          <th scope="col" className="pl-3 text-left">
            <Checkbox
              label="Select all on this page"
              checked={all}
              mixed={here > 0 && !all}
              disabled={canSend.length === 0}
              onChange={() => onTick(all ? ticked.filter((id) => !canSend.includes(id)) : [...new Set([...ticked, ...canSend])])}
            />
          </th>
          {["Student", "Invite", "Last sent"].map((text) => (
            <th key={text} scope="col" className={head}>
              {text}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map(({ student }) => {
          const { id, name, invitedAt = now } = student;
          const checked = ticked.includes(id) && canSend.includes(id);
          return (
            <tr key={id} onClick={() => onOpen(id)} className="group cursor-pointer hover:bg-page">
              <td className="cursor-default border-t border-border pl-3" onClick={(event) => event.stopPropagation()}>
                <Checkbox
                  label={`Select ${name}`}
                  checked={checked}
                  disabled={!canSend.includes(id)}
                  onChange={() => onTick(checked ? ticked.filter((other) => other !== id) : [...ticked, id])}
                />
              </td>
              <td className={cell}>
                <PersonCell student={student} onOpen={() => onOpen(id)} />
              </td>
              <td className={cell}>
                <StatusChip level="neutral" icon={Mail}>
                  Invited
                </StatusChip>
              </td>
              <td className={`${cell} text-text-muted`}>{sentToday(student, now) ? "Sent today" : `Sent ${formatDay(invitedAt)}`}</td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}

export const sentToday = ({ invitedAt = 0 }: GroupStudent, now: number) => daysBetween(invitedAt, now) <= 0;
