"use client";

import { GripVertical } from "lucide-react";
import { useRef, useState, type PointerEvent } from "react";
import { firstLine } from "@/components/OptionCard/OptionCard";
import type { Question } from "@/lib/content";

/** How far a pointer moves before it is a drag and not a tap. */
const DRAG_FROM = 6;
/** Between two steps, `gap-2`. */
const GAP = 8;

/** While a step is dragged the list keeps its order: the steps only slide. A phone can lose the touch of an element that changes its place in the page. */
type Drag = { from: number; to: number; by: number; step: number };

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
  const [drag, setDrag] = useState<Drag | null>(null);
  /** Where the pointer went down, and the middle and the height of every step at that moment. */
  const press = useRef<{ from: number; y: number; middles: number[]; heights: number[]; moved: boolean } | null>(null);
  const textOf = (id: string) => question.options.find((option) => option.id === id)?.text ?? "";

  function move(id: string, place: number) {
    onChange(placed(order, id, place));
    setMessage(`${textOf(id)} is now step ${place + 1}`);
  }

  function tap(id: string, place: number, byPointer: boolean) {
    // the click that ends a drag is not a tap
    if (byPointer && press.current?.moved) return;
    if (picked && picked !== id) move(picked, place);
    setPicked(picked ? null : id);
  }

  function start(event: PointerEvent<HTMLOListElement>) {
    press.current = null;
    const target = event.target as Element;
    const row = target.closest("li");
    // a finger on the text scrolls the page: only the handle drags
    if (!row || !event.isPrimary || event.button !== 0 || (event.pointerType !== "mouse" && !target.closest("[data-handle]"))) return;
    const rows = [...event.currentTarget.children];
    const boxes = rows.map((item) => item.getBoundingClientRect());
    press.current = { from: rows.indexOf(row), y: event.pageY, middles: boxes.map(({ top, height }) => top + height / 2), heights: boxes.map(({ height }) => height), moved: false };
  }

  function follow(event: PointerEvent<HTMLOListElement>) {
    const { current } = press;
    if (!current || (event.pointerType === "mouse" && event.buttons === 0)) return;
    const { from, middles } = current;
    const by = event.pageY - current.y;
    if (!current.moved) {
      if (Math.abs(by) < DRAG_FROM) return;
      current.moved = true;
      event.currentTarget.setPointerCapture(event.pointerId);
      setPicked(null);
    }
    const middle = middles[from] + by;
    // the edge of the dragged step passes the middle of another one
    const half = current.heights[from] / 2;
    const to = middles.filter((other, index) => (index < from ? middle - half > other : index > from && middle + half > other)).length;
    setDrag({ from, to, by, step: current.heights[from] + GAP });
  }

  function drop() {
    if (drag && drag.to !== drag.from) move(order[drag.from], drag.to);
    setDrag(null);
  }

  /** How many places a step gives way while another one is dragged. */
  function givesWay(index: number) {
    if (!drag) return 0;
    if (index > drag.from && index <= drag.to) return -1;
    return index < drag.from && index >= drag.to ? 1 : 0;
  }

  return (
    <>
      <ol
        aria-labelledby={labelledBy}
        aria-describedby={describedBy}
        onPointerDown={start}
        onPointerMove={follow}
        onPointerUp={drop}
        onPointerCancel={() => setDrag(null)}
        className="flex flex-col gap-2 select-none"
      >
        {order.map((id, index) => {
          const dragged = drag?.from === index;
          const active = dragged || picked === id;
          const shift = givesWay(index);
          const slide = dragged ? drag.by : shift * (drag?.step ?? 0);
          return (
            <li
              key={id}
              data-step={id}
              style={slide ? { transform: `translateY(${slide}px)` } : undefined}
              className={dragged ? "relative z-10" : drag ? "transition-transform duration-150 motion-reduce:transition-none" : ""}
            >
              <button
                type="button"
                aria-pressed={picked === id}
                onClick={({ detail }) => tap(id, index, detail > 0)}
                className={`flex min-h-14 w-full items-start gap-2.5 rounded-option bg-surface py-3.25 pr-4 pl-3 text-left text-body ${active ? "border-[1.5px] border-text shadow-toast" : "border border-border"}`}
              >
                <span aria-hidden data-handle className="-my-3.25 -mr-2 -ml-3 flex w-12 shrink-0 cursor-grab touch-none items-center justify-center self-stretch text-text-subtle">
                  <GripVertical size={18} strokeWidth={1.75} />
                </span>
                <span className="flex size-7 shrink-0 items-center justify-center rounded-tile bg-surface-muted text-caption font-semibold">
                  {(dragged ? drag.to : index + shift) + 1}
                </span>
                <span className={`flex-1 ${firstLine}`}>{textOf(id)}</span>
                {picked === id && <span className="flex min-h-7 shrink-0 items-center text-micro text-text-secondary">Tap its new place</span>}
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
