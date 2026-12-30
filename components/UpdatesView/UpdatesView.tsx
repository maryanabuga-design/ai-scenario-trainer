"use client";

import { Award, Check, CircleAlert, Megaphone, Users, X } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { Button, ButtonLink } from "@/components/Button/Button";
import { StudentPanelHost, usePanel } from "@/components/GroupOverview/StudentPanelHost";
import { IconTile } from "@/components/IconTile/IconTile";
import { useCourseChoice } from "@/components/InstructorGate/CourseChoice";
import { useInstructor } from "@/components/InstructorGate/InstructorGate";
import { MessageStudentsDialog } from "@/components/MessageStudents/MessageStudentsDialog";
import { useSendMessage } from "@/components/MessageStudents/useSendMessage";
import { PageHeader } from "@/components/PageHeader/PageHeader";
import { UnderlineTabs } from "@/components/TabLinks/UnderlineTabs";
import { RowEnd } from "@/components/TileRow/TileRow";
import { closeUpdate } from "@/lib/closed-updates";
import { dayAndTimeInText, dayName } from "@/lib/dates";
import { useGroupMessages } from "@/lib/group-messages";
import { contentHref, questionCheckHref, studentsHref, updatesHref } from "@/lib/instructor-routes";
import { someNames } from "@/lib/names";
import { statusOf } from "@/lib/student-status";
import type { Update, UpdateKind } from "@/lib/updates";
import { useUpdates } from "./useUpdates";

const tabs = [
  { id: "all", title: "All" },
  { id: "action", title: "Needs action" },
  { id: "content", title: "Content" },
  { id: "students", title: "Students" },
  { id: "sent", title: "Sent to group" },
] as const;

type Tab = (typeof tabs)[number]["id"];

const isIn = (tab: Tab, { action, area }: Update) => tab === "all" || (tab === "action" ? action === true : tab === area);

const looks: Record<UpdateKind, { icon: typeof Check; tone: "warning" | "blocking" | "neutral" | "done" }> = {
  check: { icon: CircleAlert, tone: "warning" },
  attempts: { icon: X, tone: "blocking" },
  invites: { icon: Users, tone: "neutral" },
  certificates: { icon: Award, tone: "done" },
  news: { icon: Megaphone, tone: "neutral" },
};

/** What needs the attention of the instructor, and what was sent to several students. */
export function UpdatesView() {
  const { updates, group, now } = useUpdates();
  const { id: instructorId } = useInstructor();
  const sent = useGroupMessages(instructorId).toReversed();
  const asked = useSearchParams().get("show");
  const tab: Tab = tabs.find(({ id }) => id === asked)?.id ?? "all";
  const [writing, setWriting] = useState(false);
  const panel = usePanel();
  const sendMessage = useSendMessage();
  const statuses = useMemo(() => group.map((student) => statusOf(student, now)), [group, now]);

  // Next.js keeps the page after leaving it: come back to it with nothing open
  useEffect(() => () => setWriting(false), []);

  const shown = updates.filter((update) => isIn(tab, update));
  const unread = shown.filter((update) => update.unread);
  const toDo = shown.filter(({ action }) => action);
  const days = Map.groupBy(
    shown.filter(({ action }) => !action),
    ({ at }) => dayName(at, now),
  );
  const actions = { openStudent: panel.setOpenId, giveAttempt: panel.setGivingId };

  return (
    <>
      <PageHeader
        title="Updates"
        description="What needs your attention in your group and your content."
        actions={
          group.length > 0 && (
            <Button size="desktop" onClick={() => setWriting(true)}>
              <Megaphone aria-hidden size={18} strokeWidth={1.75} />
              Message students
            </Button>
          )
        }
      />
      <UnderlineTabs label="Choose the updates" links={tabs.map(({ id, title }) => ({ id, title, href: id === "all" ? updatesHref : `${updatesHref}?show=${id}` }))} current={tab} />
      {tab === "sent" ? (
        sent.length === 0 ? (
          <Empty icon={Megaphone} title="Nothing sent yet">
            Messages to several students or the whole group will appear here.
          </Empty>
        ) : (
          <Section title="Sent to group">
            {sent.map(({ title, text, at, to, names }, index) => (
              <Row
                key={index}
                icon={<IconTile icon={Megaphone} />}
                label={names ? `To ${to} ${to === 1 ? "student" : "students"}` : `To all ${to} students`}
                title={title}
                text={`${names ? `${someNames(names, 3)} · ` : ""}${dayAndTimeInText(at, now)}`}
                detail={text}
              />
            ))}
          </Section>
        )
      ) : (
        <>
          {unread.length > 0 && (
            <div className="-my-3 flex items-center justify-between gap-3">
              <p className="text-body-sm text-text-muted">
                <strong className="font-semibold text-text">{unread.length} new</strong> since you last looked
              </p>
              <button type="button" onClick={() => closeUpdate(...unread.flatMap(({ keys }) => keys))} className="h-11 rounded-control px-3.5 text-body-sm font-medium hover:bg-surface-muted">
                Mark all as read
              </button>
            </div>
          )}
          {shown.length === 0 && (
            <Empty icon={Check} title="You’re all caught up" action={<ButtonLink href="/instructor" variant="secondary">Go to Overview</ButtonLink>}>
              Content checks, students’ results and group news will appear here.
            </Empty>
          )}
          {toDo.length > 0 && (
            <Section title="Needs action">
              {toDo.map((update) => (
                <UpdateRow key={update.keys[0]} update={update} now={now} {...actions} />
              ))}
            </Section>
          )}
          {[...days].map(([day, list]) => (
            <Section key={day} title={day} quiet>
              {list.map((update) => (
                <UpdateRow key={update.keys[0]} update={update} now={now} {...actions} />
              ))}
            </Section>
          ))}
        </>
      )}
      <MessageStudentsDialog
        open={writing}
        onClose={() => setWriting(false)}
        statuses={statuses}
        onSend={(...message) => {
          setWriting(false);
          panel.setToast(sendMessage(...message));
        }}
      />
      <StudentPanelHost panel={panel} list={[]} statuses={statuses} label="Updates" now={now} />
    </>
  );
}

function UpdateRow({ update: { keys, kind, label, title, text, detail, at, studentId = "", href = contentHref, unread, action }, now, openStudent, giveAttempt }: { update: Update; now: number; openStudent: (id: string) => void; giveAttempt: (id: string) => void }) {
  const router = useRouter();
  const { setCourse, setStudentsFilter } = useCourseChoice();
  const read = () => closeUpdate(...keys);
  const buttons: Record<UpdateKind, ReactNode> = {
    check: (
      <>
        <ButtonLink href={questionCheckHref} size="desktop" onClick={read}>
          See what to fix
        </ButtonLink>
        <ButtonLink href={href} variant="secondary" size="desktop" onClick={read}>
          Open in Content
        </ButtonLink>
      </>
    ),
    attempts: (
      <>
        <Button
          size="desktop"
          onClick={() => {
            read();
            giveAttempt(studentId);
          }}
        >
          Give one more attempt
        </Button>
        <Button
          variant="secondary"
          size="desktop"
          onClick={() => {
            read();
            openStudent(studentId);
          }}
        >
          Open student
        </Button>
      </>
    ),
    invites: (
      <Button
        variant="secondary"
        size="desktop"
        onClick={() => {
          read();
          setCourse(undefined);
          setStudentsFilter("notJoined");
          router.push(studentsHref);
        }}
      >
        Open students
      </Button>
    ),
    certificates: null,
    news: (
      <ButtonLink href={contentHref} variant="secondary" size="desktop" onClick={read}>
        Open Content
      </ButtonLink>
    ),
  };
  return (
    <Row
      icon={<IconTile {...looks[kind]} />}
      label={label}
      title={title}
      text={action ? `${text} · ${dayAndTimeInText(at, now)}` : text}
      detail={detail}
      unread={unread}
      strong={action}
      below={action && buttons[kind]}
      aside={!action && buttons[kind]}
    />
  );
}

function Section({ title, quiet = false, children }: { title: string; quiet?: boolean; children: ReactNode }) {
  return (
    <section aria-label={title} className="rounded-card-lg border border-border bg-surface px-6 pt-6 pb-2">
      <h2 className={quiet ? "text-body font-semibold text-text-muted" : "text-heading"}>{title}</h2>
      <ul>{children}</ul>
    </section>
  );
}

function Row({
  icon,
  label,
  title,
  text,
  detail,
  unread = false,
  strong = false,
  below,
  aside,
}: {
  icon: ReactNode;
  label: string;
  title: string;
  text: string;
  detail?: string;
  unread?: boolean;
  strong?: boolean;
  /** The buttons under the text, or at the end of the row. */
  below?: ReactNode;
  aside?: ReactNode;
}) {
  return (
    <li className="flex items-start gap-3.5 border-t border-border py-4 first:border-t-0">
      {icon}
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <p className="text-micro font-semibold text-text-muted">{label}</p>
        <h3 className={`flex items-baseline gap-2 text-body ${strong || unread ? "font-semibold" : "font-normal"}`}>
          {unread && (
            <RowEnd>
              <span className="size-2 rounded-full bg-text">
                <span className="sr-only">New: </span>
              </span>
            </RowEnd>
          )}
          {title}
        </h3>
        <p className="text-caption text-text-muted">{text}</p>
        {detail && <p className="mt-1.5 rounded-option bg-page p-4 text-body-sm whitespace-pre-line text-text-secondary">{detail}</p>}
        {below && <div className="mt-2.5 flex flex-wrap gap-2">{below}</div>}
      </div>
      {aside && <div className="mt-2">{aside}</div>}
    </li>
  );
}

function Empty({ icon, title, children, action }: { icon: typeof Check; title: string; children: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-2 rounded-card-lg border border-border bg-surface px-6 py-14 text-center">
      <IconTile icon={icon} size={48} />
      <h2 className="mt-2 text-heading">{title}</h2>
      <p className="mb-3 max-w-[440px] text-body-sm text-text-muted">{children}</p>
      {action}
    </div>
  );
}
