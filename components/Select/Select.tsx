"use client";

import { Check, ChevronDown } from "lucide-react";
import { useEffect, useId, useState, type KeyboardEvent, type Ref } from "react";

export type SelectOption<Value extends string> = { value: Value; label: string; text?: string; count?: number };

/** A list to choose from with a line of explanation and a number per option. The focus stays on the button. */
export function Select<Value extends string>({
  ref,
  label,
  placeholder,
  value,
  options,
  inline = false,
  onChoose,
}: {
  ref?: Ref<HTMLButtonElement>;
  label: string;
  placeholder: string;
  value: Value | null;
  options: SelectOption<Value>[];
  /** The label on the left, and the line of explanation inside the button. */
  inline?: boolean;
  onChoose: (value: Value) => void;
}) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const chosen = options.findIndex((option) => option.value === value);
  const shown = options[chosen];

  // a long list scrolls with the keyboard
  useEffect(() => {
    if (open) document.getElementById(`${id}-${active}`)?.scrollIntoView({ block: "nearest" });
  }, [id, open, active]);

  function show() {
    setActive(Math.max(0, chosen));
    setOpen(true);
  }

  function choose(index: number) {
    setOpen(false);
    onChoose(options[index].value);
  }

  function onKeyDown(event: KeyboardEvent) {
    const { key } = event;
    if (!open) {
      if (key !== "ArrowDown" && key !== "ArrowUp") return;
      event.preventDefault();
      show();
      return;
    }
    const last = options.length - 1;
    const next = { ArrowDown: Math.min(active + 1, last), ArrowUp: Math.max(active - 1, 0), Home: 0, End: last }[key];
    if (next !== undefined) setActive(next);
    else if (key === "Enter" || key === " ") choose(active);
    // only the list closes, not the dialog around it
    else if (key === "Escape") setOpen(false);
    else return;
    event.preventDefault();
  }

  return (
    <div className={inline ? "flex items-center gap-3" : "flex flex-col gap-1.5"}>
      <span id={`${id}-label`} className="text-body-sm font-semibold">
        {label}
      </span>
      <div className={`relative flex flex-col ${inline ? "w-[320px]" : ""}`}>
        <button
          ref={ref}
          type="button"
          role="combobox"
          aria-haspopup="listbox"
          aria-expanded={open}
          aria-controls={`${id}-list`}
          aria-activedescendant={open ? `${id}-${active}` : undefined}
          aria-labelledby={`${id}-label ${id}-value`}
          onClick={() => (open ? setOpen(false) : show())}
          onBlur={() => setOpen(false)}
          onKeyDown={onKeyDown}
          className={`flex h-12 items-center justify-between gap-3 rounded-control bg-surface px-3.5 text-left text-body focus-visible:-outline-offset-1 focus-visible:outline-[1.5px] ${open ? "border-[1.5px] border-text" : "border border-border-input"}`}
        >
          <span id={`${id}-value`} className={`line-clamp-1 ${shown ? "" : "text-text-subtle"}`}>
            {shown ? [shown.label, shown.count].filter((part) => part !== undefined).join(" · ") : placeholder}
          </span>
          {inline && shown && <span className="ml-auto text-caption text-text-muted">{shown.text}</span>}
          <ChevronDown aria-hidden size={18} strokeWidth={1.75} className={open ? "rotate-180" : ""} />
        </button>
        <ul
          id={`${id}-list`}
          role="listbox"
          aria-labelledby={`${id}-label`}
          className={`absolute inset-x-0 top-full z-10 mt-2 max-h-72 flex-col gap-0.5 overflow-y-auto rounded-option border border-border bg-surface p-1.5 shadow-dialog ${open ? "flex" : "hidden"}`}
        >
          {options.map((option, index) => (
            <li
              key={option.value}
              id={`${id}-${index}`}
              role="option"
              aria-selected={index === chosen}
              // the button keeps the focus
              onMouseDown={(event) => event.preventDefault()}
              onMouseMove={() => setActive(index)}
              onClick={() => choose(index)}
              className={`flex min-h-13 cursor-pointer items-center gap-3 rounded-nav px-3 py-2 ${index === active ? "bg-surface-muted" : ""}`}
            >
              <span className="flex flex-1 flex-col gap-px">
                <span className={`text-body ${index === chosen ? "font-semibold" : "font-medium"}`}>{option.label}</span>
                {option.text && <span className="text-micro font-normal text-text-muted">{option.text}</span>}
              </span>
              {option.count !== undefined && <span className="text-caption text-text-secondary">{option.count}</span>}
              <span className="w-[18px]">{index === chosen && <Check aria-hidden size={18} strokeWidth={1.75} />}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
