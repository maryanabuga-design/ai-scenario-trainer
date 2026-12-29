/** One message with its time. Your own messages are black, on the right. */
export function MessageBubble({ text, time, from, mine }: { text: string; time: string; from: string; mine: boolean }) {
  return (
    <li className={`flex max-w-[300px] flex-col gap-1 ${mine ? "items-end self-end" : "self-start"}`}>
      <p
        className={`max-w-full rounded-[18px] px-3.5 py-3 text-body wrap-break-word whitespace-pre-line ${mine ? "rounded-br-chip bg-text text-text-on-dark" : "rounded-bl-chip border border-border bg-surface"}`}
      >
        <span className="sr-only">{mine ? "You: " : `${from}: `}</span>
        {text}
      </p>
      <p className="px-1 text-micro font-normal text-text-subtle">
        {time}
        {mine && " · Sent"}
      </p>
    </li>
  );
}
