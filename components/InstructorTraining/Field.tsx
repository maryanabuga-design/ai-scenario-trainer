import { useId } from "react";
import { FieldError } from "@/components/TextField/TextField";

export const fieldLook = "w-full rounded-control border bg-surface px-3.5 text-body focus-visible:-outline-offset-1 focus-visible:outline-[1.5px]";

/** A labelled field of the instructor's forms. With `rows` it is a text area. */
export function Field({
  label,
  value,
  onChange,
  rows,
  hint,
  error,
  ...props
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  rows?: number;
  hint?: string;
  error?: string | false;
  type?: "date";
  min?: string;
  max?: string;
  maxLength?: number;
  placeholder?: string;
}) {
  const id = useId();
  const shared = {
    ...props,
    id,
    value,
    "aria-invalid": error ? true : undefined,
    "aria-describedby": [error && `${id}-error`, hint && `${id}-hint`].filter(Boolean).join(" ") || undefined,
  };
  const look = `${fieldLook} ${error ? "border-answer-wrong" : "border-border-input"}`;
  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      <label htmlFor={id} className="text-body-sm font-semibold">
        {label}
      </label>
      {rows ? (
        <textarea {...shared} rows={rows} onChange={(event) => onChange(event.target.value)} className={`resize-y py-3 ${look}`} />
      ) : (
        <input autoComplete="off" {...shared} onChange={(event) => onChange(event.target.value)} className={`h-12 ${look}`} />
      )}
      {error && <FieldError id={`${id}-error`}>{error}</FieldError>}
      {hint && (
        <p id={`${id}-hint`} className="text-caption text-text-muted">
          {hint}
        </p>
      )}
    </div>
  );
}
