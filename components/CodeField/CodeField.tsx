import type { Ref } from "react";
import { FieldError } from "@/components/TextField/TextField";

/** One real input over six drawn boxes, so pasting, autofill and screen readers work as usual. */
export function CodeField({
  length,
  value,
  onChange,
  error,
  ref,
}: {
  length: number;
  value: string;
  onChange: (value: string) => void;
  error?: string | null;
  ref?: Ref<HTMLInputElement>;
}) {
  const active = Math.min(value.length, length - 1);
  return (
    <div className="flex flex-col gap-2.5">
      <label htmlFor="code" className="text-body-sm font-medium">
        {length}-digit code
      </label>
      <div className="group relative">
        <input
          ref={ref}
          id="code"
          type="text"
          inputMode="numeric"
          autoComplete="one-time-code"
          autoFocus
          value={value}
          onChange={(event) => onChange(event.target.value.replace(/\D/g, "").slice(0, length))}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? "code-error" : undefined}
          className="absolute inset-0 size-full opacity-0"
        />
        <div
          aria-hidden
          className="grid grid-cols-6 gap-2"
        >
          {Array.from({ length }, (_, index) => (
            <span
              key={index}
              className={`flex h-14 items-center justify-center rounded-control bg-surface text-title-2 ${error ? "border-[1.5px] border-answer-wrong" : "border border-border-input"} ${index === active ? `outline-focus-ring group-has-focus-visible:outline-[1.5px] ${error ? "outline-offset-0" : "-outline-offset-1"}` : ""}`}
            >
              {value[index]}
            </span>
          ))}
        </div>
      </div>
      {error && <FieldError id="code-error">{error}</FieldError>}
    </div>
  );
}
