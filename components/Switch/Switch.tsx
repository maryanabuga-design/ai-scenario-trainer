/** On or off, saved at once. The whole row can be tapped. */
export function Switch({
  label,
  hint,
  checked,
  onChange,
}: {
  label: string;
  hint: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <label className="flex min-h-16 cursor-pointer items-center gap-3 py-3">
      <span className="flex flex-1 flex-col gap-0.5">
        <span className="text-body font-medium">{label}</span>
        <span className="text-caption text-text-subtle">{hint}</span>
      </span>
      <input
        type="checkbox"
        role="switch"
        aria-label={label}
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
        className="peer sr-only"
      />
      <span
        aria-hidden
        className="flex h-7 w-12 shrink-0 rounded-card bg-border-input p-[3px] outline-offset-2 outline-text transition-colors peer-checked:justify-end peer-checked:bg-text peer-focus-visible:outline-2"
      >
        <span className="size-5.5 rounded-full bg-surface" />
      </span>
    </label>
  );
}
