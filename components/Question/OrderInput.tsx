"use client";

import { GripVertical } from "lucide-react";
import { useRef, useState, type PointerEvent } from "react";
import type { Question } from "@/lib/content";

/** How far a pointer moves before it is a drag and not a tap. */
const DRAG_FROM = 6;

const placed = (order: string[], id: string, place: number) => {
  const rest = order.filter((item) => item !== id);
  return [...rest.slice(0, place), id, ...rest.slice(place)];
};

/** "Put in order": drag a step by its handle, or tap a step and then its new place. */
export function OrderInput({
  question,
  order,
  onChange,
  labelledBy,
  describedBy,
}: {
  question: Question;
  order: string[];
  onChange: (order: string[]) => void;
  labelledBy: string;
  describedBy: string;
}) {
  const [picked, setPicked] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  const drag = useRef<{ id: string; y: number; moving: boolean } | null>(null);
  const textOf = (id: string) => question.options.find((option) => option.id === id)?.text ?? "";

  function move(id: string, place: number) {
    onChange(placed(order, id, place));
    setMessage(`${textOf(id)} is now step ${place + 1}`);
  }

  function tap(id: string, place: number) {
    // the click that ends a drag is not a tap
    if (drag.current?.moving) return;
    if (picked && picked !== id) move(picked, place);
    setPicked(picked ? null : id);
  }

  function start(event: PointerEvent<HTMLOListElement>) {
    drag.current = null;
    const target = event.target as Element;
    const id = target.closest<HTMLElement>("[data-step]")?.dataset.step;
    // a finger on the text scrolls the page: only the handle drags
    if (!id || event.button !== 0 || (event.pointerType === "touch" && !target.closest("[data-handle]"))) return;
    drag.current = { id, y: event.clientY, moving: false };
  }

  function follow(event: PointerEvent<HTMLOListElement>) {
    const current = drag.current;
    if (!current || event.buttons === 0) return;
    if (!current.moving) {
      if (Math.abs(event.clientY - current.y) < DRAG_FROM) return;
      current.moving = true;
      event.currentTarget.setPointerCapture(event.pointerId);
      setPicked(current.id);
    }
    const place = [...event.currentTarget.children].findIndex((row) => {
      const { top, bottom } = row.getBoundingClientRect();
      return event.clientY >= top && event.clientY <= bottom;
    });
    if (place >= 0 && order[place] !== current.id) move(current.id, place);
  }

  function drop() {
    if (drag.current?.moving) setPicked(null);
  }

  return (
    <>
      <ol
        aria-labelledby={labelledBy}
        aria-describedby={describedBy}
        onPointerDown={start}
        onPointerMove={follow}
        onPointerUp={drop}
        onPointerCancel={drop}
        className="flex flex-col gap-2 select-none"
      >
        {order.map((id, index) => {
          const active = picked === id;
          return (
            <li key={id} data-step={id}>
              <button
                type="button"
                aria-pressed={active}
                onClick={() => tap(id, index)}
                className={`flex min-h-14 w-full items-center gap-2.5 rounded-option bg-surface py-3 pr-4 pl-3 text-left text-body ${active ? "border-[1.5px] border-text shadow-toast" : "border border-border"}`}
              >
                <span aria-hidden data-handle className="-my-3 -ml-3 flex cursor-grab touch-none py-4 pl-3 text-text-subtle">
                  <GripVertical size={18} strokeWidth={1.75} />
                </span>
                <span className="flex size-7 shrink-0 items-center justify-center rounded-tile bg-surface-muted text-caption font-semibold">
                  {index + 1}
                </span>
                <span className="flex-1">{textOf(id)}</span>
                {active && <span className="shrink-0 text-micro text-text-secondary">Tap its new place</span>}
              </button>
            </li>
          );
        })}
      </ol>
      <p role="status" className="sr-only">
        {message}
      </p>
    </>
  );
}
