"use client";

import { Mail, Pencil, Plus, Trash2, Users } from "lucide-react";
import { ActionsMenu } from "@/components/ActionsMenu/ActionsMenu";
import { Avatar } from "@/components/Avatar/Avatar";
import { Button } from "@/components/Button/Button";
import { IconTile } from "@/components/IconTile/IconTile";
import { StatusChip } from "@/components/StatusChip/StatusChip";
import { nameFromEmail, type Invite } from "@/lib/group";
import { FadedList } from "./FadedList";

const ROWS_SHOWN = 6;

/** The students who were invited, or a note about what will be here. */
export function GroupCard({
  invites,
  onAdd,
  onChange,
  onSendAgain,
  onRemove,
}: {
  invites: Invite[];
  onAdd: () => void;
  onChange: (email: string) => void;
  onSendAgain: (email: string) => void;
  onRemove: (email: string) => void;
}) {
  const count = invites.length;
  return (
    <section aria-labelledby="group" className="flex flex-col gap-3 rounded-card-lg border border-border bg-surface px-7 py-6">
      <div className="flex items-center justify-between gap-3">
        <div className="flex flex-col gap-0.5">
          <h2 id="group" className="text-heading">
            Your group{count > 0 && ` · ${count} ${count === 1 ? "student" : "students"}`}
          </h2>
          <p className="text-caption text-text-muted">{count ? "Invited by you today" : "No students yet"}</p>
        </div>
        {count > 0 && (
          <Button variant="secondary" size="desktop" onClick={onAdd}>
            <Plus aria-hidden size={16} strokeWidth={1.75} />
            Add more
          </Button>
        )}
      </div>
      {count ? (
        <FadedList label="Invited students" long={count > ROWS_SHOWN} className="max-h-[432px]">
          {invites.map(({ email }) => (
            <li key={email} className="flex items-center gap-3.5 rounded-nav border-t border-border px-2 py-2 first:border-t-0 has-aria-expanded:bg-page">
              <Avatar name={nameFromEmail(email)} size={36} />
              <div className="flex min-w-0 flex-1 flex-col">
                <p className="truncate text-body font-semibold">{email}</p>
                <p className="text-caption text-text-muted">Hasn’t joined yet</p>
              </div>
              <StatusChip level="neutral" icon={Mail}>
                Invited
              </StatusChip>
              <ActionsMenu
                label={`More actions for ${email}`}
                actions={[
                  { icon: Pencil, label: "Change email", onSelect: () => onChange(email) },
                  { icon: Mail, label: "Send invite again", onSelect: () => onSendAgain(email) },
                  { icon: Trash2, label: "Remove from group", danger: true, onSelect: () => onRemove(email) },
                ]}
              />
            </li>
          ))}
        </FadedList>
      ) : (
        <div className="flex flex-col items-center gap-2 rounded-card bg-page px-6 py-10 text-center">
          <span className="mb-1">
            <IconTile icon={Users} size={48} tone="white" />
          </span>
          <p className="text-body-lg font-semibold">Students you add will show up here</p>
          <p className="max-w-[420px] text-body-sm text-text-muted">
            You’ll see who opened the invite, who joined and who hasn’t yet. You can add more students at any time.
          </p>
        </div>
      )}
    </section>
  );
}
