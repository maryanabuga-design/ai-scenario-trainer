import { ArrowDown, ArrowUp, ChevronDown, ChevronRight, GripVertical, Plus, Trash2 } from "lucide-react";
import { useCallback, useId, useState, type PointerEvent, type ReactNode } from "react";
import { ActionsMenu } from "@/components/ActionsMenu/ActionsMenu";
import { Toast, type ToastMessage } from "@/components/Toast/Toast";

const withRow = <Row,>(rows: Row[], row: Row, place: number) => [...rows.slice(0, place), row, ...rows.slice(place)];

/**
 * Sections of a lesson or steps of a scenario: one is open, the others are one line. The order changes by
 * dragging a row by its handle, or with the menu of the row, which also works from the keyboard.
 */
export function RowsEditor<Row extends { key: number }>({
  name,
  rows,
  titleOf,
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
  openKey: number | null;
  onOpen: (key: number | null) => void;
  onChange: (change: (rows: Row[]) => Row[]) => void;
  /** Returns the key of the new row. */
  onAdd: () => number;
  children: (row: Row, index: number) => ReactNode;
}) {
  const id = useId();
  const [dragged, setDragged] = useState<number | null>(null);
  const [moved, setMoved] = useState("");
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const hideToast = useCallback(() => setToast(null), []);

  /** After a change the focus goes to a control of a row that is there. */
  function focus(key: number, control: "[aria-expanded]" | "[aria-haspopup]") {
    requestAnimationFrame(() => document.getElementById(id)?.querySelector<HTMLElement>(`[data-row="${key}"] ${control}`)?.focus());
  }

  function move(row: Row, place: number) {
    onChange((now) => withRow(now.filter(({ key }) => key !== row.key), row, place));
    setMoved(`${name} ${rows.indexOf(row) + 1} is now ${name.toLowerCase()} ${place + 1}`);
  }

  function remove(row: Row, place: number) {
    onChange((now) => now.filter(({ key }) => key !== row.key));
    const wasOpen = row.key === openKey;
    if (wasOpen) onOpen(null);
    focus((rows[place + 1] ?? rows[place - 1]).key, "[aria-haspopup]");
    setToast({
      title: `${name} deleted`,
      action: {
        label: "Undo",
        onSelect() {
          onChange((now) => withRow(now, row, place));
          if (wasOpen) onOpen(row.key);
          focus(row.key, "[aria-haspopup]");
        },
      },
    });
  }

  function follow({ clientY, buttons, currentTarget }: PointerEvent<HTMLOListElement>) {
    const from = rows.findIndex(({ key }) => key === dragged);
    if (from < 0 || buttons === 0) return;
    // past the middle of another row, so a tall open row does not jump back and forth
    const place = [...currentTarget.children].filter((row, index) => {
      const { top, height } = row.getBoundingClientRect();
      return index !== from && clientY > top + height / 2;
    }).length;
    if (place !== from) move(rows[from], place);
  }

  return (
    <div id={id} className="flex flex-col gap-2">
      <ol onPointerMove={follow} onLostPointerCapture={() => setDragged(null)} className="flex flex-col gap-2">
        {rows.map((row, position) => {
          const { key } = row;
          const open = key === openKey;
          const label = `${name} ${position + 1}`;
          const Chevron = open ? ChevronDown : ChevronRight;
          return (
            <li key={key} data-row={key} className={`rounded-option border bg-surface ${open || key === dragged ? "border-text" : "border-border"} ${key === dragged ? "shadow-toast" : ""}`}>
              <div className="flex items-center pr-1.5">
                <span
                  aria-hidden
                  title="Drag to reorder"
                  onPointerDown={({ button, pointerId, currentTarget }) => {
                    if (button !== 0) return;
                    // the list keeps the pointer while its rows change places
                    currentTarget.closest("ol")?.setPointerCapture(pointerId);
                    setDragged(key);
                  }}
                  className="flex h-14 shrink-0 cursor-grab touch-none items-center pr-2.5 pl-4 text-text-subtle select-none active:cursor-grabbing"
                >
                  <GripVertical size={18} strokeWidth={1.75} />
                </span>
                <h3 className="min-w-0 flex-1">
                  <button type="button" aria-expanded={open} onClick={() => onOpen(open ? null : key)} className="flex min-h-14 w-full items-center gap-3 rounded-control pr-2 text-left">
                    <span className="shrink-0 text-caption font-medium text-text-subtle">{label}</span>
                    <span className="line-clamp-1 min-w-0 flex-1 text-body font-medium wrap-anywhere">{!open && titleOf(row)}</span>
                    <Chevron aria-hidden size={18} strokeWidth={1.75} className={`shrink-0 ${open ? "" : "text-text-subtle"}`} />
                  </button>
                </h3>
                <ActionsMenu
                  across
                  label={`Actions for ${label.toLowerCase()}`}
                  actions={[
                    ...[
                      { icon: ArrowUp, label: "Move up", place: position - 1 },
                      { icon: ArrowDown, label: "Move down", place: position + 1 },
                    ]
                      .filter(({ place }) => place >= 0 && place < rows.length)
                      .map(({ place, ...action }) => ({
                        ...action,
                        onSelect() {
                          move(row, place);
                          focus(key, "[aria-haspopup]");
                        },
                      })),
                    // the last one stays
                    ...(rows.length > 1 ? [{ icon: Trash2, label: "Delete", danger: true, onSelect: () => remove(row, position) }] : []),
                  ]}
                />
              </div>
              {open && <div className="flex flex-col gap-3.5 px-4 pb-4">{children(row, position)}</div>}
            </li>
          );
        })}
      </ol>
      <button
        type="button"
        onClick={() => {
          const key = onAdd();
          onOpen(key);
          focus(key, "[aria-expanded]");
        }}
        className="-mb-2 flex min-h-11 items-center gap-2 self-start text-body-sm font-medium underline underline-offset-4"
      >
        <Plus aria-hidden size={16} strokeWidth={1.75} />
        {`Add a ${name.toLowerCase()}`}
      </button>
      <p role="status" className="sr-only">
        {moved}
      </p>
      <Toast side="instructor" message={toast} onClose={hideToast} />
    </div>
  );
}
