import { Check, Search } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Avatar } from "@/components/Avatar/Avatar";
import { listLook } from "@/components/GroupOverview/looks";
import { StatusChip } from "@/components/StatusChip/StatusChip";
import groups from "@/content/groups.json";
import { nameFromEmail } from "@/lib/group";
import type { StudentStatus } from "@/lib/student-status";

/** The list of the group with a checkbox for everyone. */
export function ChooseStudents({
  students,
  ticked,
  onChange,
}: {
  students: StudentStatus[];
  ticked: string[];
  onChange: (ids: string[]) => void;
}) {
  const [search, setSearch] = useState("");
  const input = useRef<HTMLInputElement>(null);
  const words = search.trim().toLowerCase();
  const shown = students.filter(({ student }) => `${student.name} ${student.email}`.toLowerCase().includes(words));

  useEffect(() => input.current?.focus(), []);

  return (
    <>
      <div className="relative">
        <Search aria-hidden size={18} strokeWidth={1.5} className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-text-subtle" />
        <input
          ref={input}
          type="search"
          aria-label="Search students"
          placeholder="Search by name or email"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          className="h-12 w-full rounded-control border border-border-input bg-surface pr-3.5 pl-10 text-body placeholder:text-text-subtle focus-visible:-outline-offset-1 focus-visible:outline-[1.5px]"
        />
      </div>
      <div className="flex flex-col gap-1">
        <div className="flex min-h-11 items-center justify-between">
          <p aria-live="polite" className="text-body-sm text-text-muted">
            <span className="font-semibold text-text">{ticked.length} selected</span> of {students.length}
          </p>
          {ticked.length > 0 && (
            <button
              type="button"
              onClick={() => {
                onChange([]);
                input.current?.focus();
              }}
              className="h-11 rounded-control px-3 text-body-sm font-medium hover:bg-surface-muted"
            >
              Clear
            </button>
          )}
        </div>
        <ul aria-label={`Students in ${groups.current.name}`} className="h-[min(432px,40dvh)] overflow-y-auto rounded-card border border-border px-3">
          {shown.map((status) => {
            const { id, name, email } = status.student;
            const { level, label, icon } = listLook(status);
            const checked = ticked.includes(id);
            return (
              <li key={id} className="border-t border-border first:border-t-0">
                <label className="flex min-h-15 cursor-pointer items-center gap-3 px-1 py-2">
                  <span className="relative flex size-11 shrink-0 items-center justify-center">
                    <input
                      type="checkbox"
                      aria-label={name}
                      checked={checked}
                      onChange={() => onChange(checked ? ticked.filter((other) => other !== id) : [...ticked, id])}
                      className="peer size-6 appearance-none rounded-tile border-[1.5px] border-border-control bg-surface checked:border-text checked:bg-text"
                    />
                    <Check aria-hidden size={14} strokeWidth={2.5} className="pointer-events-none absolute hidden text-text-on-dark peer-checked:block" />
                  </span>
                  <Avatar name={nameFromEmail(name)} size={36} />
                  <span className="flex min-w-0 flex-1 flex-col gap-px">
                    <span className="truncate text-body font-semibold">{name}</span>
                    {name !== email && <span className="truncate text-micro font-normal text-text-subtle">{email}</span>}
                  </span>
                  <StatusChip level={level} icon={icon}>
                    {label}
                  </StatusChip>
                </label>
              </li>
            );
          })}
          {shown.length === 0 && (
            <li role="status" className="py-8 text-center text-body text-text-secondary">
              No student with this name or email.
            </li>
          )}
        </ul>
      </div>
    </>
  );
}
