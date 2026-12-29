import { CircleAlert } from "lucide-react";
import { useId, type ComponentProps } from "react";

export function FieldError({ id, children }: { id: string; children: string }) {
  return (
    <p id={id} className="flex items-start gap-2 text-caption text-answer-wrong-text">
      <CircleAlert aria-hidden size={16} strokeWidth={1.5} className="mt-px shrink-0" />
      {children}
    </p>
  );
}

export function TextField({
  label,
  error,
  ...props
}: { label: string; error?: string | null } & Omit<ComponentProps<"input">, "id" | "className">) {
  const id = useId();
  const errorId = `${id}-error`;
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-body-sm font-medium">
        {label}
      </label>
      <input
        id={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errorId : undefined}
        className={`h-13 w-full rounded-control bg-surface px-3.5 text-body-lg focus-visible:outline-[1.5px] ${error ? "border-[1.5px] border-answer-wrong focus-visible:outline-offset-0" : "border border-border-input focus-visible:-outline-offset-1"}`}
        {...props}
      />
      {error && <FieldError id={errorId}>{error}</FieldError>}
    </div>
  );
}
