"use client";

import { Megaphone, MessageCircle, Search } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Avatar } from "@/components/Avatar/Avatar";
import { Button, ButtonLink } from "@/components/Button/Button";
import { EmptyState } from "@/components/EmptyState/EmptyState";
import { useGroupStudents } from "@/components/GroupOverview/useGroupStudents";
import { useInstructor } from "@/components/InstructorGate/InstructorGate";
import { MessageStudentsDialog } from "@/components/MessageStudents/MessageStudentsDialog";
import { useSendMessage } from "@/components/MessageStudents/useSendMessage";
import { PageHeader } from "@/components/PageHeader/PageHeader";
import { RowEnd, RowTop } from "@/components/TileRow/TileRow";
import { Toast, type ToastMessage } from "@/components/Toast/Toast";
import groups from "@/content/groups.json";
import { messageDay } from "@/lib/dates";
import { useGroupMessages } from "@/lib/group-messages";
import { conversationHref, studentsHref } from "@/lib/instructor-routes";
import { useConversations } from "@/lib/messages";
import { statusOf } from "@/lib/student-status";
import { GroupConversation, StudentConversation } from "./Conversation";

const GROUP = "group";
const { name: groupName } = groups.current;

type Row = { id: string; name: string; last?: { text: string; at: number; mine: boolean }; unread: number };

/** Conversations with single students, and what was sent to the whole group. The open one is in the address. */
export function InboxView() {
  const { id: instructorId } = useInstructor();
  const { group, now } = useGroupStudents();
  const joined = useMemo(() => group.filter(({ joinedAt }) => joinedAt !== undefined), [group]);
  const conversations = useConversations(joined.map(({ id }) => id));
  const toGroup = useGroupMessages(instructorId).filter(({ names }) => !names);
  const router = useRouter();
  const asked = useSearchParams().get("with");
  const [search, setSearch] = useState("");
  /** What is written and not sent yet, by conversation. */
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [writing, setWriting] = useState(false);
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const hideToast = useCallback(() => setToast(null), [setToast]);
  const sendMessage = useSendMessage();
  const statuses = useMemo(() => group.map((student) => statusOf(student, now)), [group, now]);

  // Next.js keeps the page after leaving it: come back to it with nothing open
  useEffect(
    () => () => {
      setWriting(false);
      setSearch("");
      setToast(null);
    },
    [],
  );

  const lastToGroup = toGroup.at(-1);
  const rows: Row[] = [
    { id: GROUP, name: groupName, unread: 0, last: lastToGroup && { text: lastToGroup.title, at: lastToGroup.at, mine: true } },
    ...conversations.map(({ studentId, messages, unread }, index): Row => {
      const last = messages.at(-1);
      return { id: studentId, name: joined[index].name, unread, last: last && { text: last.text, at: last.at, mine: last.from === "instructor" } };
    }),
  ];
  // new conversations are first, then the latest message
  const inOrder = (list: Row[]) => list.toSorted((a, b) => (b.last?.at ?? Infinity) - (a.last?.at ?? Infinity) || a.name.localeCompare(b.name));
  const started = inOrder(rows.filter(({ id, last }) => last || id === asked || drafts[id]?.trim()));
  const open = rows.find(({ id }) => id === asked) ?? started[0];

  // from now on it stays open, also when a newer message comes from someone else
  const firstId = !asked && conversations.length === joined.length ? open?.id : undefined;
  useEffect(() => {
    if (firstId) router.replace(conversationHref(firstId), { scroll: false });
  }, [firstId, router]);

  const words = search.trim().toLowerCase();
  const matches = ({ name }: Row) => name.toLowerCase().includes(words);
  const shown = started.filter(matches);
  const others = words ? rows.filter((row) => !started.includes(row) && matches(row)).toSorted((a, b) => a.name.localeCompare(b.name)) : [];
  const status = statuses.find(({ student }) => student.id === open?.id);

  const draftOf = (id: string) => ({ text: drafts[id] ?? "", onText: (text: string) => setDrafts((all) => ({ ...all, [id]: text })) });
  const list = (items: Row[], label: string) => (
    <ul aria-label={label} className="flex flex-col gap-0.5">
      {items.map((row) => (
        <ConversationRow key={row.id} row={row} draft={Boolean(drafts[row.id]?.trim())} chosen={row.id === open?.id} count={group.length} now={now} />
      ))}
    </ul>
  );

  return (
    <>
      <PageHeader
        title="Messages"
        description="Conversations with your students. Only you and the student see a private conversation."
        actions={
          group.length > 0 && (
            <Button size="desktop" onClick={() => setWriting(true)}>
              <Megaphone aria-hidden size={18} strokeWidth={1.75} />
              New message
            </Button>
          )
        }
      />
      {joined.length === 0 ? (
        <EmptyState icon={MessageCircle} action={<ButtonLink href={studentsHref} variant="secondary">Open Students</ButtonLink>}>
          When your first student joins, you can write to them here.
        </EmptyState>
      ) : (
        <div className="grid h-[680px] grid-cols-[340px_minmax(0,1fr)] overflow-hidden rounded-card-lg border border-border bg-surface">
          <section aria-label="Conversations" className="flex min-h-0 flex-col border-r border-border">
            <div className="relative p-4">
              <Search aria-hidden size={18} strokeWidth={1.5} className="pointer-events-none absolute top-1/2 left-7 -translate-y-1/2 text-text-subtle" />
              <input
                type="search"
                aria-label="Search students"
                placeholder="Search students"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                className="h-11 w-full rounded-nav border border-border-input bg-surface pr-3 pl-9 text-body-sm placeholder:text-text-subtle focus-visible:-outline-offset-1 focus-visible:outline-[1.5px]"
              />
            </div>
            <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto px-2 pb-2">
              {shown.length > 0 && list(shown, "Your conversations")}
              {others.length > 0 && (
                <div className="flex flex-col gap-1">
                  <h2 className="px-3 pt-1 text-micro font-semibold text-text-subtle">Start a conversation</h2>
                  {list(others, "Start a conversation")}
                </div>
              )}
              {words && shown.length + others.length === 0 && (
                <p className="px-3 py-2 text-body-sm text-text-muted">{`Nobody who joined is called “${search.trim()}”.`}</p>
              )}
              {started.length === 0 && !words && <p className="px-3 py-2 text-body-sm text-text-muted">No conversations yet. Search for a student to write to them.</p>}
            </div>
          </section>
          {open?.id === GROUP ? (
            <GroupConversation name={groupName} count={group.length} messages={toGroup} now={now} {...draftOf(GROUP)} onSend={(text) => setToast(sendMessage(group, `Message to ${groupName}`, text, true))} />
          ) : status ? (
            <StudentConversation key={status.student.id} status={status} messages={conversations.find(({ studentId }) => studentId === status.student.id)?.messages ?? []} now={now} {...draftOf(status.student.id)} />
          ) : (
            <div className="flex items-center justify-center p-6 text-body-sm text-text-muted">Choose a student on the left.</div>
          )}
        </div>
      )}
      <MessageStudentsDialog
        open={writing}
        onClose={() => setWriting(false)}
        statuses={statuses}
        onSend={(...message) => {
          setWriting(false);
          setToast(sendMessage(...message));
        }}
      />
      <Toast side="instructor" message={toast} onClose={hideToast} />
    </>
  );
}

function ConversationRow({ row: { id, name, last, unread }, draft, chosen, count, now }: { row: Row; draft: boolean; chosen: boolean; count: number; now: number }) {
  const isGroup = id === GROUP;
  const isNew = unread > 0 && !chosen;
  return (
    <li>
      <Link
        href={conversationHref(id)}
        replace
        scroll={false}
        aria-current={chosen ? "true" : undefined}
        className={`flex items-start gap-3 rounded-control p-3 focus-visible:-outline-offset-2 ${chosen ? "bg-surface-muted" : "hover:bg-surface-muted"}`}
      >
        <RowTop height={42}>
          <Avatar name={isGroup ? name.split(" ").slice(0, 2).join(" ") : name} tone={isGroup ? "dark" : "tint"} />
        </RowTop>
        <span className="flex min-w-0 flex-1 flex-col gap-0.5">
          <span className="flex items-baseline justify-between gap-2">
            <span className={`truncate text-body ${isNew ? "font-semibold" : "font-medium"}`}>{isGroup ? `${name} · ${count} students` : name}</span>
            <span className="shrink-0 text-micro font-normal text-text-subtle">{draft && !(chosen && last) ? "Draft" : last ? messageDay(last.at, now) : ""}</span>
          </span>
          <span className={`truncate text-caption ${isNew ? "text-text" : "text-text-subtle"}`}>{last ? `${last.mine ? "You: " : ""}${last.text}` : "New conversation"}</span>
        </span>
        {isNew && (
          <RowEnd>
            <span className="size-2 rounded-full bg-text">
              <span className="sr-only">New</span>
            </span>
          </RowEnd>
        )}
      </Link>
    </li>
  );
}
