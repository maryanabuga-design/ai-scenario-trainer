import { ChevronDown, ChevronUp, GripVertical, Plus, Trash2 } from "lucide-react";
import { useCallback, useId, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";
import { Button } from "@/components/Button/Button";
import { DesktopDialog } from "@/components/Dialog/DesktopDialog";
import { Toast, type ToastMessage } from "@/components/Toast/Toast";

const withRow = <Row,>(rows: Row[], row: Row, place: number) => [...rows.slice(0, place), row, ...rows.slice(place)];

/**
 * Sections of a lesson or steps of a scenario: one is open, the others are one line. The handle of a row
 * changes the order: drag it, or pick the row up with Space and move it with the arrow keys.
 */
export function RowsEditor<Row extends { key: number }>({
  name,
  rows,
  titleOf,
  deleteText,
  openKey,
  onOpen,
  onChange,
  onAdd,
  children,
}: {
  /** "Section" */
  name: string;
  rows: Row[];
  titleOf: (row: Row) => string;
  /** What is lost, in the question before a delete. */
  deleteText: (row: Row) => string;
  openKey: number | null;
  onOpen: (key: number | null) => void;
  onChange: (change: (rows: Row[]) => Row[]) => void;
  /** Returns the key of the new row. */
  onAdd: () => number;
  children: (row: Row, index: number) => ReactNode;
}) {
  const id = useId();
  /** The row that is dragged or picked up, and where it was. */
  const [lifted, setLifted] = useState<{ key: number; from: number } | null>(null);
  const [deleting, setDeleting] = useState<number | null>(null);
  const [news, setNews] = useState("");
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const hideToast = useCallback(() => setToast(null), []);

  const lowName = name.toLowerCase();
  const place = rows.findIndex(({ key }) => key === lifted?.key);
  const deletePlace = rows.findIndex(({ key }) => key === deleting);

  /** After a change the focus goes to the line of a row that is there. */
  function focusRow(key: number) {
    requestAnimationFrame(() => document.getElementById(id)?.querySelector<HTMLElement>(`[data-row="${key}"] [aria-expanded]`)?.focus());
  }

  function moveTo(next: number) {
    const row = rows[place];
    onChange((now) => withRow(now.filter(({ key }) => key !== row.key), row, next));
  }

  function drop() {
    if (!lifted) return;
    setLifted(null);
    setNews(`Dropped. It is now ${lowName} ${place + 1} of ${rows.length}.`);
  }

  function pickUpOrDrop(row: Row, position: number) {
    if (lifted) return drop();
    setLifted({ key: row.key, from: position });
    setNews(`${name} ${position + 1} of ${rows.length} picked up. Move it with the up and down arrow keys, drop it with Space, or press Escape to cancel.`);
  }

  function onHandleKey(event: KeyboardEvent<HTMLButtonElement>) {
    const next = { ArrowUp: place - 1, ArrowDown: place + 1, Escape: lifted?.from }[event.key];
    if (!lifted || next === undefined) return;
    event.preventDefault();
    if (event.key === "Escape") {
      moveTo(next);
      setLifted(null);
      setNews(`Cancelled. It is ${lowName} ${next + 1} again.`);
    } else if (next >= 0 && next < rows.length) {
      const handle = event.currentTarget;
      moveTo(next);
      setNews(`Place ${next + 1} of ${rows.length}.`);
      requestAnimationFrame(() => handle.scrollIntoView({ block: "nearest" }));
    }
  }

  function follow({ clientY, buttons, currentTarget }: PointerEvent<HTMLOListElement>) {
    if (!lifted || buttons === 0) return;
    // past the middle of another row, so a tall open row does not jump back and forth
    const next = [...currentTarget.children].filter((row, index) => {
      const { top, height } = row.getBoundingClientRect();
      return index !== place && clientY > top + height / 2;
    }).length;
    if (next !== place) moveTo(next);
  }

  function remove() {
    const { key } = rows[deletePlace];
    onChange((now) => now.filter((row) => row.key !== key));
    onOpen(null);
    setDeleting(null);
    focusRow((rows[deletePlace + 1] ?? rows[deletePlace - 1]).key);
    setToast({ title: `${name} deleted` });
  }

  return (
    <div id={id} className="flex flex-col gap-2">
      <p id={`${id}-help`} hidden>
        Press Space to pick it up, the up and down arrow keys to move it, and Space to drop it.
      </p>
      <ol onPointerMove={follow} onLostPointerCapture={drop} className="flex flex-col gap-2">
        {rows.map((row, position) => {
          const { key } = row;
          const open = key === openKey;
          const up = key === lifted?.key;
          const Chevron = open ? ChevronUp : ChevronDown;
          return (
            <li key={key} data-row={key} className={`rounded-option border bg-surface ${open || up ? "border-text" : "border-border"} ${up ? "shadow-toast" : ""}`}>
              <div className="flex items-center">
                <button
                  type="button"
                  aria-label={`Reorder ${lowName} ${position + 1}`}
                  aria-describedby={`${id}-help`}
                  aria-pressed={up}
                  onPointerDown={({ button, pointerId, currentTarget }) => {
                    if (button !== 0) return;
                    // the list keeps the pointer while its rows change places
                    currentTarget.closest("ol")?.setPointerCapture(pointerId);
                    setLifted({ key, from: position });
                  }}
                  // a click without a pointer: Space, Enter or a screen reader
                  onClick={({ detail }) => detail === 0 && pickUpOrDrop(row, position)}
                  onKeyDown={onHandleKey}
                  onBlur={drop}
                  className="flex h-14 shrink-0 cursor-grab touch-none items-center rounded-option pr-2.5 pl-4 text-text-subtle select-none focus-visible:-outline-offset-4 active:cursor-grabbing"
                >
                  <GripVertical aria-hidden size={18} strokeWidth={1.75} />
                </button>
                <h3 className="min-w-0 flex-1">
                  <button type="button" aria-expanded={open} onClick={() => onOpen(open ? null : key)} className="flex min-h-14 w-full items-center gap-3 rounded-option pr-4 text-left focus-visible:-outline-offset-4">
                    <span className="shrink-0 text-caption font-medium text-text-subtle">{`${name} ${position + 1}`}</span>
                    <span className="line-clamp-1 min-w-0 flex-1 text-body font-medium wrap-anywhere">{!open && titleOf(row)}</span>
                    <Chevron aria-hidden size={18} strokeWidth={1.75} className={`shrink-0 ${open ? "" : "text-text-subtle"}`} />
                  </button>
                </h3>
              </div>
              {open && (
                <div className="flex flex-col gap-3.5 px-4 pb-4">
                  {children(row, position)}
                  {/* the last one stays */}
                  {rows.length > 1 && (
                    <button type="button" onClick={() => setDeleting(key)} className="-mr-2 -mb-2 flex min-h-11 items-center gap-2 self-end rounded-control px-2 text-body-sm font-medium text-text-muted hover:text-answer-wrong-text">
                      <Trash2 aria-hidden size={16} strokeWidth={1.75} />
                      {`Delete ${lowName}`}
                    </button>
                  )}
                </div>
              )}
            </li>
          );
        })}
      </ol>
      <button
        type="button"
        onClick={() => {
          const key = onAdd();
          onOpen(key);
          focusRow(key);
        }}
        className="-mb-2 flex min-h-11 items-center gap-2 self-start text-body-sm font-medium underline underline-offset-4"
      >
        <Plus aria-hidden size={16} strokeWidth={1.75} />
        {`Add a ${lowName}`}
      </button>
      <p aria-live="assertive" className="sr-only">
        {news}
      </p>
      <DesktopDialog
        open={deletePlace >= 0}
        onClose={() => setDeleting(null)}
        title={`Delete ${lowName} ${deletePlace + 1}?`}
        text={deletePlace >= 0 && deleteText(rows[deletePlace])}
        actions={
          <>
            {/* the first button gets the focus */}
            <Button variant="secondary" size="desktop" onClick={() => setDeleting(null)}>
              Cancel
            </Button>
            <Button size="desktop" onClick={remove}>
              {`Delete ${lowName}`}
            </Button>
          </>
        }
      />
      <Toast side="instructor" message={toast} onClose={hideToast} />
    </div>
  );
}
