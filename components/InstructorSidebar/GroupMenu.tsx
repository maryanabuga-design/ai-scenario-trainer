import { Check, ChevronsUpDown } from "lucide-react";
import { useState } from "react";
import { useMenu } from "@/components/ActionsMenu/useMenu";
import { studentCount, type InstructorGroup } from "@/lib/instructor-groups";
import { ClosedGroupDialog } from "./ClosedGroupDialog";

/** The group button with all groups of the instructor. */
export function GroupMenu({ groups }: { groups: InstructorGroup[] }) {
  const [asked, setAsked] = useState<InstructorGroup | null>(null);
  const { buttonProps, menuProps, close } = useMenu((style, { bottom, left }) => {
    style.left = `${left}px`;
    style.top = `${bottom + 4}px`;
  });
  const current = groups.find(({ open }) => open);

  return (
    <>
      <button {...buttonProps} className="flex min-h-11 items-center justify-between gap-2 rounded-nav border border-border px-3 text-left text-body-sm font-medium hover:bg-surface-muted">
        <span>
          <span className="sr-only">Group: </span>
          {current?.name}
        </span>
        <ChevronsUpDown aria-hidden size={16} strokeWidth={1.5} className="shrink-0 text-text-subtle" />
      </button>
      <div {...menuProps} aria-label="Your groups" className="fixed inset-auto m-0 w-[300px] rounded-card border border-border bg-surface p-1.5 text-text shadow-menu">
        <p aria-hidden className="px-3 pt-2 pb-1 text-micro font-semibold text-text-muted">
          Your groups
        </p>
        {groups.map((group) => (
          <button
            key={group.id}
            type="button"
            role="menuitemradio"
            aria-checked={group.open}
            tabIndex={-1}
            onClick={() => {
              close();
              if (!group.open) setAsked(group);
            }}
            className={`flex min-h-14 w-full items-center gap-2.5 rounded-nav px-3 py-2 text-left hover:bg-surface-muted focus-visible:-outline-offset-2 ${group.open ? "bg-surface-muted" : ""}`}
          >
            <span className="flex min-w-0 flex-1 flex-col gap-px">
              <span className={`text-body ${group.open ? "font-semibold" : "font-medium"}`}>{group.name}</span>
              <span className="text-micro font-normal text-text-muted">{`${studentCount(group.students)} · ${group.training} · ${group.when}`}</span>
            </span>
            {group.open && <Check aria-hidden size={18} strokeWidth={2} className="shrink-0" />}
          </button>
        ))}
        <p className="mt-1.5 border-t border-border px-3 py-2.5 text-micro font-normal text-text-muted">Your admin adds you to groups.</p>
      </div>
      <ClosedGroupDialog group={asked} onClose={() => setAsked(null)} />
    </>
  );
}
