import { ArrowUp, MessageCircle } from "lucide-react";
import { useEffect, useRef, type ReactNode, type RefObject } from "react";
import { Avatar } from "@/components/Avatar/Avatar";
import { problemLook } from "@/components/GroupOverview/looks";
import { IconTile } from "@/components/IconTile/IconTile";
import { MessageBubble } from "@/components/MessagesView/MessageBubble";
import { ButtonLink } from "@/components/Button/Button";
import { topics } from "@/lib/content";
import { dayName, messageTime } from "@/lib/dates";
import type { GroupMessage } from "@/lib/group-messages";
import { studentHref, studentsHref } from "@/lib/instructor-routes";
import { messageIdeas } from "@/lib/message-ideas";
import { markSeenByInstructor, sendToStudent, type Message } from "@/lib/messages";
import { passedIn, type StudentStatus } from "@/lib/student-status";

const MAX_LENGTH = 500;

type Writing = {
  text: string;
  onText: (text: string) => void;
};

export function StudentConversation({ status, messages, now, text, onText }: Writing & { status: StudentStatus; messages: Message[]; now: number }) {
  const { id, name, firstName, progress } = status.student;
  const input = useRef<HTMLTextAreaElement>(null);
  const count = messages.length;

  useEffect(() => markSeenByInstructor(id), [id, count]);

  return (
    <Frame
      name={name}
      line={`${problemLook(status).label} · ${passedIn(progress)} of ${topics.length} topic tests passed`}
      avatar={<Avatar name={name} />}
      link={<ButtonLink href={studentHref(id)} variant="secondary" size="desktop">View progress</ButtonLink>}
      messages={messages.map(({ from, text: message, at }) => ({ text: message, at, mine: from === "instructor" }))}
      from={firstName}
      now={now}
      composer={<Composer key={id} input={input} label={`Message to ${firstName}`} placeholder={`Write a message to ${firstName}`} text={text} onText={onText} onSend={(message) => sendToStudent(id, message)} />}
    >
      <div className="m-auto flex flex-col items-center gap-2.5 text-center">
        <IconTile icon={MessageCircle} size={48} />
        <h3 className="text-body-lg font-semibold">Start a conversation with {firstName}</h3>
        <p className="max-w-[360px] text-body-sm text-text-subtle">{`Only you and ${firstName} see this conversation. ${firstName} gets it in Messages in the app.`}</p>
        <ul aria-label="Ideas for a message" className="mt-1.5 flex flex-wrap justify-center gap-2">
          {Object.entries(messageIdeas(status.student, now)).map(([label, idea]) => (
            <li key={label}>
              <button
                type="button"
                onClick={() => {
                  onText(idea);
                  input.current?.focus();
                }}
                className="min-h-11 rounded-sheet border border-border-strong px-3.5 text-caption font-medium hover:bg-surface-muted"
              >
                {label}
              </button>
            </li>
          ))}
        </ul>
      </div>
    </Frame>
  );
}

export function GroupConversation({ name, count, messages, now, text, onText, onSend }: Writing & { name: string; count: number; messages: GroupMessage[]; now: number; onSend: (text: string) => void }) {
  const input = useRef<HTMLTextAreaElement>(null);
  return (
    <Frame
      name={`${name} · ${count} students`}
      line="Everyone gets a notification and an email."
      avatar={<Avatar name={name.split(" ").slice(0, 2).join(" ")} tone="dark" />}
      link={<ButtonLink href={studentsHref} variant="secondary" size="desktop">Open Students</ButtonLink>}
      messages={messages.map((message) => ({ ...message, mine: true }))}
      from={name}
      now={now}
      composer={<Composer input={input} label={`Message to ${name}`} placeholder={`Write a message to all ${count} students`} text={text} onText={onText} onSend={onSend} />}
    >
      <p className="m-auto text-body-sm text-text-subtle">Nothing sent to the whole group yet.</p>
    </Frame>
  );
}

/** Who it is, the messages by day and the field to write. `children` is shown until there is a message. */
function Frame({
  name,
  line,
  avatar,
  link,
  messages,
  from,
  now,
  composer,
  children,
}: {
  name: string;
  line: string;
  avatar: ReactNode;
  link: ReactNode;
  messages: { title?: string; text: string; at: number; mine: boolean }[];
  from: string;
  now: number;
  composer: ReactNode;
  children: ReactNode;
}) {
  const log = useRef<HTMLDivElement>(null);
  const count = messages.length;

  useEffect(() => {
    if (log.current) log.current.scrollTop = log.current.scrollHeight;
  }, [name, count]);

  return (
    <section aria-label={name} className="flex min-h-0 flex-col">
      <header className="flex items-center gap-3 border-b border-border px-6 py-3.5">
        {avatar}
        <div className="flex min-w-0 flex-1 flex-col gap-px">
          <h2 className="truncate text-body-lg font-semibold">{name}</h2>
          <p className="text-caption text-text-subtle">{line}</p>
        </div>
        {link}
      </header>
      <div ref={log} role="log" tabIndex={0} aria-label={`Messages with ${name}`} className="flex min-h-0 flex-1 flex-col overflow-y-auto p-6 focus-visible:-outline-offset-4">
        {count === 0 ? (
          children
        ) : (
          <ol className="mt-auto flex flex-col gap-3.5">
            {messages.flatMap(({ title, text, at, mine }, index) => {
              const day = dayName(at, now);
              const bubble = <MessageBubble key={index} wide title={title} text={text} time={messageTime(at, now)} from={from} mine={mine} />;
              if (index > 0 && dayName(messages[index - 1].at, now) === day) return [bubble];
              return [
                <li key={`day-${index}`} className="self-center text-micro font-semibold text-text-subtle">
                  {day}
                </li>,
                bubble,
              ];
            })}
          </ol>
        )}
      </div>
      {composer}
    </section>
  );
}

/** Enter sends, Shift and Enter starts a new line. */
function Composer({ input, label, placeholder, text, onText, onSend }: Writing & { input: RefObject<HTMLTextAreaElement | null>; label: string; placeholder: string; onSend: (text: string) => void }) {
  const ready = text.trim() !== "";

  function send() {
    if (!ready) return;
    onSend(text.trim());
    onText("");
    input.current?.focus();
  }

  return (
    <form
      className="flex items-end gap-2.5 border-t border-border px-6 py-4"
      onSubmit={(event) => {
        event.preventDefault();
        send();
      }}
    >
      <textarea
        ref={input}
        rows={1}
        aria-label={label}
        placeholder={placeholder}
        maxLength={MAX_LENGTH}
        value={text}
        onChange={(event) => onText(event.target.value)}
        onKeyDown={(event) => {
          if (event.key !== "Enter" || event.shiftKey || event.nativeEvent.isComposing) return;
          event.preventDefault();
          send();
        }}
        className="field-sizing-content max-h-36 min-h-12 min-w-0 flex-1 resize-none rounded-sheet border border-border-strong bg-page px-4.5 py-3 text-body placeholder:text-text-subtle focus-visible:-outline-offset-1 focus-visible:outline-[1.5px]"
      />
      <button type="submit" aria-label="Send" disabled={!ready} className="flex size-12 shrink-0 items-center justify-center rounded-full bg-text text-text-on-dark hover:bg-text-hover disabled:bg-border-input">
        <ArrowUp aria-hidden size={20} strokeWidth={1.75} />
      </button>
    </form>
  );
}
