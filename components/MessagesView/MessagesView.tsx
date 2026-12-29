"use client";

import { ArrowUp } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Avatar } from "@/components/Avatar/Avatar";
import { BackButton } from "@/components/BackButton/BackButton";
import { useStudent } from "@/components/StudentGate/StudentGate";
import accounts from "@/content/accounts.json";
import { dayAndTime, dayName } from "@/lib/dates";
import { demoNow } from "@/lib/demo-date";
import { markConversationRead, sendToInstructor, useConversation } from "@/lib/messages";

const { name: instructor, group } = accounts.instructor;
const firstName = instructor.split(" ")[0];
const MAX_LENGTH = 500;

export function MessagesView() {
  const { id } = useStudent();
  const { messages } = useConversation(id);
  const [text, setText] = useState("");
  const input = useRef<HTMLInputElement>(null);
  const end = useRef<HTMLDivElement>(null);
  const now = demoNow();
  const count = messages.length;
  const replied = messages.some(({ from }) => from === "student");
  const ready = text.trim() !== "";

  useEffect(() => {
    markConversationRead(id);
    end.current?.scrollIntoView({ block: "end" });
  }, [id, count]);

  function send() {
    if (!ready) return;
    sendToInstructor(id, text.trim());
    setText("");
    input.current?.focus();
  }

  return (
    <>
      <header className="sticky top-0 z-10 flex items-center gap-3 border-b border-border bg-page px-4 pt-[max(1.25rem,env(safe-area-inset-top))] pb-3.5">
        <BackButton href="/" label="Back to Home" />
        <Avatar name={instructor} tone="grey" />
        <div className="flex min-w-0 flex-col">
          <h1 className="text-body-lg leading-snug font-semibold">{instructor}</h1>
          <p className="text-caption text-text-subtle">Your instructor · {group}</p>
        </div>
      </header>
      <main className="flex flex-1 flex-col justify-end gap-3.5 p-4">
        {count > 0 && (
          <p className="self-center text-micro font-semibold text-text-subtle">{dayName(messages[0].at, now)}</p>
        )}
        <div role="log" aria-label={`Messages with ${instructor}`}>
          <ol className="flex flex-col gap-3.5">
            {messages.map((message, index) => {
              const mine = message.from === "student";
              return (
                <li key={index} className={`flex max-w-[300px] flex-col gap-1 ${mine ? "items-end self-end" : "self-start"}`}>
                  <p
                    className={`max-w-full rounded-[18px] px-3.5 py-3 text-body wrap-break-word ${mine ? "rounded-br-chip bg-text text-text-on-dark" : "rounded-bl-chip border border-border bg-surface"}`}
                  >
                    <span className="sr-only">{mine ? "You: " : `${firstName}: `}</span>
                    {message.text}
                  </p>
                  <p className="px-1 text-micro font-normal text-text-subtle">
                    {dayAndTime(message.at, now)}
                    {mine && " · Sent"}
                  </p>
                </li>
              );
            })}
          </ol>
        </div>
        {!replied && (
          <p className="mt-1 self-center text-center text-micro font-normal text-text-subtle">
            {count > 0 ? `Only ${firstName} sees your reply.` : `No messages yet. Only ${firstName} sees what you write.`}
          </p>
        )}
        <div ref={end} className="-mt-3.5 scroll-mb-28" />
      </main>
      <form
        className="sticky bottom-0 z-10 flex items-center gap-2 border-t border-border bg-surface px-3 pt-2.5 pb-[max(1.75rem,env(safe-area-inset-bottom))]"
        onSubmit={(event) => {
          event.preventDefault();
          send();
        }}
      >
        <input
          ref={input}
          type="text"
          aria-label={count > 0 ? `Reply to ${firstName}` : `Write to ${firstName}`}
          placeholder={count > 0 ? "Write a reply" : "Write a message"}
          autoComplete="off"
          maxLength={MAX_LENGTH}
          value={text}
          onChange={(event) => setText(event.target.value)}
          className="h-11 min-w-0 flex-1 rounded-sheet border border-border-strong bg-page px-4 text-body-lg placeholder:text-text-subtle focus-visible:-outline-offset-1 focus-visible:outline-[1.5px]"
        />
        <button
          type="submit"
          aria-label="Send"
          disabled={!ready}
          className="flex size-11 shrink-0 items-center justify-center rounded-full bg-text text-text-on-dark hover:bg-text-hover disabled:bg-border-input"
        >
          <ArrowUp aria-hidden size={20} strokeWidth={1.75} />
        </button>
      </form>
    </>
  );
}
