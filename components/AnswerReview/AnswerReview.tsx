import { ArrowRight, CircleCheck, CircleX } from "lucide-react";
import Link from "next/link";
import { questionText } from "@/components/Question/Question";
import type { Question } from "@/lib/content";
import { isCorrect } from "@/lib/scoring";

export type ReviewItem = {
  question: Question;
  /** Above the title, for example "Step 2". */
  label?: string;
  /** Instead of the question text, for a scenario step. */
  title?: string;
  /** Where to read about it again. */
  read?: { href: string; label: string };
};

export function answerLines({ type, options }: Question, answer: string[]) {
  const texts = answer.map((id) => options.find((option) => option.id === id)?.text ?? "");
  if (texts.length === 0) return ["No answer"];
  if (type === "order") return texts.map((text, index) => `${index + 1}. ${text}`);
  // the order in which the student ticked the boxes says nothing
  return options.filter(({ id }) => answer.includes(id)).map(({ text }) => text);
}

function Answer({ label, look, lines }: { label: string; look: string; lines: string[] }) {
  return (
    <div className="flex flex-col gap-0.5">
      <p className="text-micro font-normal text-text-subtle">{label}</p>
      {lines.map((line) => (
        <p key={line} className={look}>
          {line}
        </p>
      ))}
    </div>
  );
}

function Item({ item, answer, right }: { item: ReviewItem; answer: string[]; right: boolean }) {
  const { question, label, title, read } = item;
  const Icon = right ? CircleCheck : CircleX;
  return (
    <details open={!right} className="rounded-card border border-border bg-surface px-4">
      <summary className="flex min-h-12 cursor-pointer list-none items-center gap-3 py-3.5 text-body [&::-webkit-details-marker]:hidden">
        <Icon aria-hidden size={20} strokeWidth={1.75} className={`shrink-0 ${right ? "text-answer-right" : "text-answer-wrong"}`} />
        <span className={`flex flex-col gap-0.5 ${right ? "" : "font-medium"}`}>
          {label && <span className="text-micro font-normal text-text-subtle">{label}</span>}
          {title ?? questionText(question)}
        </span>
      </summary>
      <div className="-mt-1 mb-4 ml-8 flex flex-col gap-2.5 text-body-sm">
        {!right && <Answer label="Your answer" look="text-answer-wrong-text" lines={answerLines(question, answer)} />}
        <Answer label="Correct answer" look="text-answer-right" lines={answerLines(question, question.correct)} />
        <p className="text-text-secondary">{question.why}</p>
        {!right && read && (
          <Link href={read.href} className="flex min-h-11 items-center gap-1 self-start font-medium hover:underline">
            {read.label}
            <ArrowRight aria-hidden size={16} strokeWidth={1.75} />
          </Link>
        )}
      </div>
    </details>
  );
}

/** Every question of a finished try: the wrong ones first and open. */
export function AnswerReview({ items, answers }: { items: ReviewItem[]; answers: Record<string, string[]> }) {
  const all = items.map((item) => {
    const answer = answers[item.question.id] ?? [];
    return { item, answer, right: isCorrect(item.question, answer) };
  });
  return [false, true].map((right) => {
    const group = all.filter((entry) => entry.right === right);
    if (group.length === 0) return null;
    return (
      <section key={String(right)} aria-label={right ? "Correct" : "To review"} className="mt-6 flex flex-col gap-2">
        <h2 className="mb-1 text-heading">{right ? "Correct" : "To review"}</h2>
        {group.map((entry) => (
          <Item key={entry.item.question.id} {...entry} />
        ))}
      </section>
    );
  });
}
