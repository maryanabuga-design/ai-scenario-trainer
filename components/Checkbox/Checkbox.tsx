import { Check, Minus } from "lucide-react";
import { useEffect, useRef } from "react";

/** A 24px box with a touch area of 44px. `mixed`: some, but not all, of the things it stands for are ticked. */
export function Checkbox({
  label,
  checked,
  mixed = false,
  disabled = false,
  onChange,
}: {
  label: string;
  checked: boolean;
  mixed?: boolean;
  disabled?: boolean;
  onChange: () => void;
}) {
  const input = useRef<HTMLInputElement>(null);

  // there is no attribute for it
  useEffect(() => {
    if (input.current) input.current.indeterminate = mixed;
  }, [mixed]);

  const Icon = mixed ? Minus : Check;
  return (
    <span className="relative flex size-11 shrink-0 items-center justify-center">
      <input
        ref={input}
        type="checkbox"
        aria-label={label}
        checked={checked}
        disabled={disabled}
        onChange={onChange}
        className={`size-6 cursor-pointer appearance-none rounded-tile border-[1.5px] after:absolute after:inset-0 disabled:cursor-not-allowed disabled:border-border-input disabled:bg-surface-muted ${checked || mixed ? "border-text bg-text" : "border-border-control bg-surface"}`}
      />
      {(checked || mixed) && <Icon aria-hidden size={14} strokeWidth={2.5} className={`pointer-events-none absolute ${disabled ? "text-text-subtle" : "text-text-on-dark"}`} />}
    </span>
  );
}
