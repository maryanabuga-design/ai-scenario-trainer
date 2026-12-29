import { ChevronRight, Plus } from "lucide-react";
import { useRef, type ReactNode } from "react";

const textButton = "flex min-h-11 items-center px-1.5 text-body-sm font-medium underline underline-offset-4";

/** Sections of a lesson or steps of a scenario: one is open, the others are one line. */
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
  onChange: (rows: Row[]) => void;
  /** Returns the key of the new row. */
  onAdd: () => number;
  children: (row: Row, index: number) => ReactNode;
}) {
  const box = useRef<HTMLDivElement>(null);

  /** After a move or a delete the focus goes to a row that is there. */
  function open(key: number | null) {
    onOpen(key);
    requestAnimationFrame(() => box.current?.querySelector<HTMLElement>(`[data-row="${key ?? "add"}"]`)?.focus());
  }

  function move(position: number, step: number) {
    const next = [...rows];
    [next[position], next[position + step]] = [next[position + step], next[position]];
    onChange(next);
    open(rows[position].key);
  }

  return (
    <div ref={box} className="flex flex-col gap-2">
      <ol className="flex flex-col gap-2">
        {rows.map((row, position) => {
          const { key } = row;
          const label = `${name} ${position + 1}`;
          if (key !== openKey) {
            return (
              <li key={key}>
                <button
                  type="button"
                  aria-expanded={false}
                  onClick={() => open(key)}
                  className="flex min-h-14 w-full items-center gap-3 rounded-option border border-border px-4 py-2 text-left hover:bg-page"
                >
                  <span className="shrink-0 text-caption font-medium text-text-subtle">{label}</span>
                  <span className="line-clamp-1 min-w-0 flex-1 text-body font-medium wrap-anywhere">{titleOf(row)}</span>
                  <ChevronRight aria-hidden size={18} strokeWidth={1.75} className="shrink-0 text-text-subtle" />
                </button>
              </li>
            );
          }
          return (
            <li key={key} className="flex flex-col gap-3.5 rounded-option border border-text px-4 pt-1.5 pb-4">
              <div className="flex items-center gap-1">
                <h3 data-row={key} tabIndex={-1} className="mr-auto text-caption font-medium text-text-subtle">
                  {label}
                </h3>
                {position > 0 && (
                  <button type="button" onClick={() => move(position, -1)} className={textButton}>
                    Move up
                  </button>
                )}
                {position < rows.length - 1 && (
                  <button type="button" onClick={() => move(position, 1)} className={textButton}>
                    Move down
                  </button>
                )}
                {rows.length > 1 && (
                  <button
                    type="button"
                    onClick={() => {
                      onChange(rows.filter((other) => other.key !== key));
                      open((rows[position + 1] ?? rows[position - 1]).key);
                    }}
                    className={`${textButton} text-text-muted`}
                  >
                    Delete
                  </button>
                )}
              </div>
              {children(row, position)}
            </li>
          );
        })}
      </ol>
      <button
        type="button"
        data-row="add"
        onClick={() => open(onAdd())}
        className="-mb-2 flex min-h-11 items-center gap-2 self-start text-body-sm font-medium underline underline-offset-4"
      >
        <Plus aria-hidden size={16} strokeWidth={1.75} />
        {`Add a ${name.toLowerCase()}`}
      </button>
    </div>
  );
}
